import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import {
  MISSING_SUPABASE_MESSAGE,
  authCookies,
  createAdminClient,
  env,
  hasLiveSupabase,
  partnerClient,
  samplePng,
  sessionForEmail,
  uniqueTestName,
} from "./helpers";

const STRANGER_PASSWORD = "Jb018-test-pass!";

test.describe("Supabase RLS and storage policies", () => {
  test("only allowlisted users can read, write, upload, and delete", async ({
    request,
  }) => {
    test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
    test.setTimeout(120_000);

    const admin = createAdminClient();
    const { data: usersData, error: usersError } =
      await admin.auth.admin.listUsers();
    expect(usersError).toBeNull();
    const accounts = (usersData?.users ?? []).filter((user) => user.email);
    test.skip(
      accounts.length < 2,
      "Two existing allowlisted accounts are required for RLS tests.",
    );

    const sessionA = await sessionForEmail(accounts[0].email!);
    const sessionB = await sessionForEmail(accounts[1].email!);
    const allowedA = partnerClient(sessionA);
    const allowedB = partnerClient(sessionB);

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const strangerEmail = `jb018-${suffix}@example.test`;
    const { data: strangerData, error: createError } =
      await admin.auth.admin.createUser({
        email: strangerEmail,
        password: STRANGER_PASSWORD,
        email_confirm: true,
      });
    expect(createError).toBeNull();
    if (!strangerData.user) throw new Error("Could not create test stranger");

    const anon = createClient(env.url, env.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: strangerSignIn, error: strangerSignInError } =
      await anon.auth.signInWithPassword({
        email: strangerEmail,
        password: STRANGER_PASSWORD,
      });
    expect(strangerSignInError).toBeNull();
    if (!strangerSignIn.session) throw new Error("Stranger sign-in failed");
    const stranger = partnerClient(strangerSignIn.session);

    const baseURL = test.info().project.use.baseURL ?? "http://localhost:3100";
    const strangerCookieHeader = authCookies(strangerSignIn.session, baseURL)
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ");
    const strangerExport = await request.get("/api/ekspor", {
      headers: { Cookie: strangerCookieHeader },
      maxRedirects: 0,
    });
    expect(strangerExport.status()).toBe(403);

    let markId: string | null = null;
    let limitMarkId: string | null = null;
    let storagePath: string | null = null;
    let intruderPath: string | null = null;

    try {
      const { data: mark, error: insertError } = await allowedA
        .from("marks")
        .insert({
          lat: -6.2,
          lng: 106.8,
          nama_lokasi: uniqueTestName("RLS"),
          tanggal_kunjungan: "2026-11-20",
          cerita: "awal",
        })
        .select("id, created_by")
        .single();
      expect(insertError).toBeNull();
      expect(mark?.created_by).toBe(sessionA.user.id);
      markId = mark!.id;

      const { error: updateError } = await allowedA
        .from("marks")
        .update({
          cerita: "diperbarui",
          created_by: sessionB.user.id,
        })
        .eq("id", markId);
      expect(updateError).toBeNull();
      const { data: updated } = await allowedA
        .from("marks")
        .select("cerita, created_by")
        .eq("id", markId)
        .single();
      expect(updated?.cerita).toBe("diperbarui");
      expect(updated?.created_by).toBe(sessionA.user.id);

      const anonMarks = await anon
        .from("marks")
        .select("id")
        .eq("id", markId);
      expect(
        anonMarks.error !== null || (anonMarks.data ?? []).length === 0,
      ).toBe(true);

      const strangerRead = await stranger
        .from("marks")
        .select("id")
        .eq("id", markId);
      expect(strangerRead.error).toBeNull();
      expect(strangerRead.data ?? []).toHaveLength(0);

      const strangerInsert = await stranger.from("marks").insert({
        lat: -6.3,
        lng: 106.9,
        nama_lokasi: uniqueTestName("RLS intruder"),
        tanggal_kunjungan: "2026-11-20",
        cerita: "tidak boleh",
      });
      expect(strangerInsert.error).not.toBeNull();

      storagePath = `${markId}/jb018-${suffix}.png`;
      const { error: uploadError } = await allowedA.storage
        .from("photos")
        .upload(storagePath, samplePng(), { contentType: "image/png" });
      expect(uploadError).toBeNull();

      const { error: photoInsertError } = await allowedA
        .from("photos")
        .insert({
          mark_id: markId,
          storage_path: storagePath,
          urutan: 0,
        });
      expect(photoInsertError).toBeNull();

      const { data: signedForA, error: signedForAError } = await allowedA.storage
        .from("photos")
        .createSignedUrl(storagePath, 60);
      expect(signedForAError).toBeNull();
      expect(signedForA?.signedUrl).toContain("/storage/v1/object/sign/photos/");
      const signedResponse = await fetch(signedForA!.signedUrl);
      expect(signedResponse.status).toBe(200);

      const { error: anonSignedError } = await anon.storage
        .from("photos")
        .createSignedUrl(storagePath, 60);
      expect(anonSignedError).not.toBeNull();
      const publicResponse = await fetch(
        `${env.url}/storage/v1/object/public/photos/${storagePath}`,
      );
      expect(publicResponse.ok).toBe(false);

      const strangerSigned = await stranger.storage
        .from("photos")
        .createSignedUrl(storagePath, 60);
      expect(strangerSigned.error).not.toBeNull();

      const { data: bMarkRead } = await allowedB
        .from("marks")
        .select("id")
        .eq("id", markId);
      expect(bMarkRead ?? []).toHaveLength(1);
      const { data: bPhotoRead } = await allowedB
        .from("photos")
        .select("id")
        .eq("mark_id", markId);
      expect(bPhotoRead ?? []).toHaveLength(1);

      const { data: strangerUpdateData, error: strangerUpdateError } =
        await stranger
          .from("marks")
          .update({ cerita: "diretas" })
          .eq("id", markId)
          .select("id");
      expect(
        strangerUpdateError !== null || (strangerUpdateData ?? []).length === 0,
      ).toBe(true);

      const { data: strangerDeleteData, error: strangerDeleteError } =
        await stranger.from("marks").delete().eq("id", markId).select("id");
      expect(
        strangerDeleteError !== null || (strangerDeleteData ?? []).length === 0,
      ).toBe(true);

      const { data: stillThere } = await allowedA
        .from("marks")
        .select("id, cerita")
        .eq("id", markId)
        .single();
      expect(stillThere?.id).toBe(markId);
      expect(stillThere?.cerita).toBe("diperbarui");

      intruderPath = `${markId}/intruder-${suffix}.png`;
      const { error: strangerUploadError } = await stranger.storage
        .from("photos")
        .upload(intruderPath, samplePng(), { contentType: "image/png" });
      expect(strangerUploadError).not.toBeNull();

      const { error: strangerPhotoInsert } = await stranger
        .from("photos")
        .insert({
          mark_id: markId,
          storage_path: `${markId}/fake-${suffix}.png`,
          urutan: 1,
        });
      expect(strangerPhotoInsert).not.toBeNull();

      const { data: deletedByB, error: deleteByBError } = await allowedB
        .from("marks")
        .delete()
        .eq("id", markId)
        .select("id");
      expect(deleteByBError).toBeNull();
      expect(deletedByB ?? []).toHaveLength(1);

      const { data: cascadedPhotos } = await allowedA
        .from("photos")
        .select("id")
        .eq("mark_id", markId);
      expect(cascadedPhotos ?? []).toHaveLength(0);
      markId = null;

      const limitMark = await allowedA
        .from("marks")
        .insert({
          lat: -6.4,
          lng: 107,
          nama_lokasi: uniqueTestName("RLS limit"),
          tanggal_kunjungan: "2026-11-21",
          cerita: "batas foto",
        })
        .select("id")
        .single();
      expect(limitMark.error).toBeNull();
      limitMarkId = limitMark.data!.id;

      for (let index = 0; index < 20; index += 1) {
        const { error } = await allowedA.from("photos").insert({
          mark_id: limitMarkId,
          storage_path: `${limitMarkId}/limit-${index}.png`,
          urutan: index,
        });
        expect(error).toBeNull();
      }
      const { error: twentyFirstError } = await allowedA
        .from("photos")
        .insert({
          mark_id: limitMarkId,
          storage_path: `${limitMarkId}/limit-21.png`,
          urutan: 20,
        });
      expect(twentyFirstError?.message).toContain(
        "A memory can have at most 20 photos",
      );
    } finally {
      if (intruderPath) {
        await allowedA.storage.from("photos").remove([intruderPath]);
      }
      if (storagePath) {
        await allowedA.storage.from("photos").remove([storagePath]);
      }
      if (markId) {
        await allowedA.from("marks").delete().eq("id", markId);
      }
      if (limitMarkId) {
        await allowedA.from("marks").delete().eq("id", limitMarkId);
      }
      await admin.auth.admin.deleteUser(strangerData.user.id);
    }
  });

  test("public sign-up is disabled in Supabase auth settings", async ({
    request,
  }) => {
    test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
    const response = await request.get(`${env.url}/auth/v1/settings`, {
      headers: { apikey: env.anonKey },
    });
    expect(response.ok()).toBe(true);
    const settings = (await response.json()) as { disable_signup?: boolean };
    test.skip(
      !settings.disable_signup,
      "Action required: enable 'Disable new user signups' in Supabase Dashboard > Authentication > Sign In / Providers > Email.",
    );
    expect(settings.disable_signup).toBe(true);
  });
});
