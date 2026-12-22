import { NextResponse } from "next/server";
import { searchPlaces } from "@/lib/search/nominatim";

const MAX_QUERY_LENGTH = 200;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      { error: "Kata pencarian terlalu panjang." },
      { status: 400 },
    );
  }

  try {
    const results = await searchPlaces(query, { signal: request.signal });
    return NextResponse.json(
      { results },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Pencarian tempat sedang bermasalah. Coba lagi sebentar." },
      { status: 502 },
    );
  }
}
