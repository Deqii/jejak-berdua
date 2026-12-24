"use client";

import { Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { deleteMemory, getMemoryDetail } from "@/app/actions/memories";
import { LogoMark } from "@/components/artwork";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { BottomNav } from "./bottom-nav";
import type {
  DraftPin,
  JourneyMark,
  LocationSource,
  MapFocus,
  MemoryFormValues,
  ViewMode,
} from "@/lib/map/types";
import { summarizeJourney } from "@/lib/map/summary";
import { runViewTransition } from "@/lib/motion/view-transition";
import type { PlaceSearchResult } from "@/lib/search/types";
import { ConnectionStatusProvider } from "./connection-status";
import { DeleteConfirmation } from "./delete-confirmation";
import { EmptyMapState } from "./empty-map-state";
import { ExportButton } from "./export-button";
import { JourneySummaryCard } from "./journey-summary";
import MapView from "./map-view";
import {
  MemoryDetailError,
  MemoryDetailSkeleton,
} from "./memory-detail-skeleton";
import { MemoryDetail } from "./memory-detail";
import { MemoryForm } from "./memory-form";
import { MemoryListView } from "./memory-list";
import { PlaceSearch } from "./place-search";
import { SaveToast } from "./save-toast";
import { ViewToggle } from "./view-toggle";

interface HomeMapProps {
  marks: JourneyMark[];
  currentUserId: string | null;
}

type FormMode = { type: "create" } | { type: "edit"; mark: JourneyMark };

type DetailState =
  | { status: "idle" }
  | { status: "loading"; id: string }
  | { status: "ready"; mark: JourneyMark }
  | { status: "error"; id: string; error: string };

interface SavedToastState {
  markId: string;
  key: number;
}

const EMPTY_FORM_VALUES: MemoryFormValues = {
  nama_lokasi: "",
  tanggal_kunjungan: "",
  cerita: "",
};

export function HomeMap(props: HomeMapProps) {
  return (
    <ConnectionStatusProvider>
      <HomeMapContent {...props} />
    </ConnectionStatusProvider>
  );
}

function HomeMapContent({ marks, currentUserId }: HomeMapProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailState, setDetailState] = useState<DetailState>({
    status: "idle",
  });
  const [draft, setDraft] = useState<DraftPin | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [manualHint, setManualHint] = useState(false);
  const [formMode, setFormMode] = useState<FormMode | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JourneyMark | null>(null);
  const [formValues, setFormValues] =
    useState<MemoryFormValues>(EMPTY_FORM_VALUES);
  const [locationSource, setLocationSource] = useState<LocationSource | null>(
    null,
  );
  const [savedToast, setSavedToast] = useState<SavedToastState | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pendingFocusRef = useRef<string | null>(null);
  const detailRequestRef = useRef(0);
  const toastKeyRef = useRef(0);
  const summary = useMemo(() => summarizeJourney(marks), [marks]);

  const detailError =
    selectedId !== null &&
    detailState.status === "error" &&
    detailState.id === selectedId
      ? detailState.error
      : null;
  const fetchedMark =
    selectedId !== null &&
    detailState.status === "ready" &&
    detailState.mark.id === selectedId
      ? detailState.mark
      : null;
  const selectedMark = fetchedMark
    ? (marks.find((mark) => mark.id === selectedId) ?? fetchedMark)
    : null;
  const detailLoading =
    selectedId !== null && !fetchedMark && detailError === null;

  useEffect(() => {
    if (selectedId !== null) return;
    const markId = pendingFocusRef.current;
    if (!markId) return;
    pendingFocusRef.current = null;

    const opener = openerRef.current;
    openerRef.current = null;
    if (opener?.isConnected) {
      opener.focus();
      return;
    }

    const pin = Array.from(
      document.querySelectorAll<HTMLElement>("[data-mark-id]"),
    ).find((element) => element.dataset.markId === markId);
    pin?.closest<HTMLElement>(".leaflet-marker-icon")?.focus();
  }, [selectedId]);

  async function loadMemoryDetail(id: string) {
    const requestId = ++detailRequestRef.current;
    setDetailState({ status: "loading", id });

    try {
      const result = await getMemoryDetail(id);
      if (detailRequestRef.current !== requestId) return;

      if (result.ok) {
        setDetailState({ status: "ready", mark: result.mark });
      } else {
        setDetailState({ status: "error", id, error: result.error });
      }
    } catch {
      if (detailRequestRef.current !== requestId) return;
      setDetailState({
        status: "error",
        id,
        error: "Tidak ada koneksi. Kenangan belum bisa dimuat.",
      });
    }
  }

  function handleSelectPlace(place: PlaceSearchResult) {
    setSelectedId(null);
    setDetailState({ status: "idle" });
    detailRequestRef.current += 1;
    setDraft({ lat: place.lat, lng: place.lng });
    setFocus({ lat: place.lat, lng: place.lng, key: Date.now() });
    setManualHint(false);
    if (formMode) {
      setLocationSource("search");
      setFormValues((prev) => ({ ...prev, nama_lokasi: place.name }));
    }
  }

  function handleManualPlace() {
    setSelectedId(null);
    setDetailState({ status: "idle" });
    detailRequestRef.current += 1;
    if (formMode) {
      setManualHint(false);
      return;
    }
    setDraft(null);
    setManualHint(true);
  }

  function handleMapClick(lat: number, lng: number) {
    setSelectedId(null);
    setDetailState({ status: "idle" });
    detailRequestRef.current += 1;
    setDraft({ lat, lng });
    setManualHint(false);
    if (formMode) setLocationSource("map");
  }

  function handleDraftMove(lat: number, lng: number) {
    setDraft({ lat, lng });
    if (formMode) setLocationSource("map");
  }

  function handleSelectMark(id: string, element: HTMLElement | null) {
    if (formMode) return;
    if (selectedId === id && detailState.status === "ready") return;
    openerRef.current =
      element ?? (document.activeElement as HTMLElement | null);
    setSelectedId(id);
    setFocus(null);
    void loadMemoryDetail(id);
  }

  function handleRetryDetail() {
    if (selectedId) void loadMemoryDetail(selectedId);
  }

  function handleCloseDetail() {
    pendingFocusRef.current = selectedId;
    detailRequestRef.current += 1;
    setSelectedId(null);
    setDetailState({ status: "idle" });
  }

  function handleChangeView(next: ViewMode) {
    if (next === viewMode) return;

    runViewTransition(
      viewMode,
      next,
      next === "list" ? "fwd" : "back",
      () => {
        if (next === "list") {
          detailRequestRef.current += 1;
          setSelectedId(null);
          setDetailState({ status: "idle" });
          setDeleteTarget(null);
          setDraft(null);
          setLocationSource(null);
          setManualHint(false);
        }
        setViewMode(next);
      },
    );
  }

  function handleSeeOnMap(mark: JourneyMark) {
    const apply = () => {
      openerRef.current = null;
      setViewMode("map");
      setSelectedId(mark.id);
      setDetailState({ status: "idle" });
      setFocus({ lat: mark.lat, lng: mark.lng, key: Date.now() });
      setManualHint(false);
      void loadMemoryDetail(mark.id);
    };

    if (viewMode === "list") {
      runViewTransition("list", "map", "back", apply);
      return;
    }
    apply();
  }

  function handleOpenCreate() {
    detailRequestRef.current += 1;
    setViewMode("map");
    setSelectedId(null);
    setDetailState({ status: "idle" });
    setFormMode({ type: "create" });
    setFormValues(EMPTY_FORM_VALUES);
    setDraft(null);
    setLocationSource(null);
    setManualHint(false);
  }

  function handleOpenEdit(mark: JourneyMark) {
    detailRequestRef.current += 1;
    setViewMode("map");
    setSelectedId(null);
    setDetailState({ status: "idle" });
    setFormMode({ type: "edit", mark });
    setFormValues({
      nama_lokasi: mark.nama_lokasi,
      tanggal_kunjungan: mark.tanggal_kunjungan.slice(0, 10),
      cerita: mark.cerita,
    });
    setDraft({ lat: mark.lat, lng: mark.lng });
    setLocationSource(null);
    setManualHint(false);
    setFocus({ lat: mark.lat, lng: mark.lng, key: Date.now() });
  }

  function handleCloseForm() {
    setFormMode(null);
    setDraft(null);
    setLocationSource(null);
    setManualHint(false);
  }

  function handleFormSaved(markId?: string) {
    handleCloseForm();
    if (!markId) return;
    toastKeyRef.current += 1;
    setSavedToast({ markId, key: toastKeyRef.current });
  }

  function handleViewSaved() {
    if (!savedToast) return;
    const markId = savedToast.markId;
    setSavedToast(null);
    handleSelectMark(markId, null);
    openerRef.current = null;
  }

  function handleDismissToast() {
    setSavedToast(null);
  }

  function handleRequestDelete(mark: JourneyMark) {
    setDeleteTarget(mark);
  }

  function handleCancelDelete() {
    setDeleteTarget(null);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) {
      return { ok: false, error: "Kenangan tidak ditemukan." };
    }

    const result = await deleteMemory(deleteTarget.id);
    if (result.ok) {
      pendingFocusRef.current = null;
      detailRequestRef.current += 1;
      setDeleteTarget(null);
      setSelectedId(null);
      setDetailState({ status: "idle" });
    }

    return result;
  }

  return (
    <>
      <div
        aria-hidden={viewMode === "list" ? true : undefined}
        className={`jb-view-map absolute inset-0 ${
          viewMode === "list" ? "pointer-events-none invisible" : ""
        }`}
      >
        <MapView
          marks={marks}
          selectedId={selectedId}
          onSelect={handleSelectMark}
          draft={draft}
          focus={focus}
          onMapClick={handleMapClick}
          onDraftMove={handleDraftMove}
        />
      </div>

      {viewMode === "list" ? (
        <div className="jb-view-list absolute inset-0 z-[1000]">
          <MemoryListView
            marks={marks}
            summary={summary}
            onSeeOnMap={handleSeeOnMap}
            onCreate={handleOpenCreate}
          />
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-3 top-3 z-[1100] flex flex-wrap items-start gap-2 md:inset-x-4 md:top-4 md:gap-3">
        <div className="pointer-events-auto order-1 flex h-12 items-center gap-2 rounded-full border-2 border-jb-white bg-jb-paper px-3.5 pl-3 shadow-jb-md md:h-14 md:gap-2.5 md:px-5 md:pl-4">
          <LogoMark width={21} height={29} className="md:hidden" />
          <LogoMark width={25} height={34} className="hidden md:block" />
          <h1 className="font-display text-[19px] leading-none font-bold whitespace-nowrap text-jb-cocoa-900 md:text-[22px]">
            Jejak <span className="text-jb-rose-600">Berdua</span>
          </h1>
        </div>

        {viewMode === "map" ? (
          <div className="pointer-events-auto order-3 w-full min-w-0 md:order-2 md:w-auto md:max-w-[480px] md:flex-1">
            <PlaceSearch
              onSelect={handleSelectPlace}
              onManualPlace={handleManualPlace}
            />
          </div>
        ) : null}

        <div className="pointer-events-auto order-2 ml-auto flex items-center gap-2 md:order-3 md:gap-3">
          <ViewToggle
            view={viewMode}
            onChange={handleChangeView}
            className="hidden md:flex"
          />

          {!formMode && viewMode === "map" ? (
            <button
              type="button"
              onClick={handleOpenCreate}
              aria-label="Tambah kenangan"
              className="hidden h-14 items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-7 font-display text-lg leading-none font-semibold text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none md:flex"
            >
              <Plus aria-hidden="true" className="h-5 w-5" strokeWidth={2.4} />
              <span>Tambah Kenangan</span>
            </button>
          ) : null}

          {!formMode && viewMode === "list" ? (
            <button
              type="button"
              onClick={handleOpenCreate}
              aria-label="Tambah kenangan"
              className="hidden h-14 items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-6 font-display text-[17px] leading-none font-semibold whitespace-nowrap text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none md:flex"
            >
              <Plus aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2.4} />
              <span>Tambah Kenangan</span>
            </button>
          ) : null}

          <ExportButton />

          <SignOutButton />
        </div>
      </div>

      {viewMode === "map" && marks.length > 0 ? (
        <div className="absolute inset-x-3 bottom-[108px] z-[1100] md:inset-x-auto md:bottom-4 md:left-4">
          <JourneySummaryCard summary={summary} />
        </div>
      ) : null}

      {viewMode === "map" &&
      marks.length === 0 &&
      !formMode &&
      !manualHint &&
      !draft ? (
        <EmptyMapState onCreate={handleOpenCreate} />
      ) : null}

      {viewMode === "map" && manualHint && !formMode ? (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-4 bottom-[112px] z-[1100] mx-auto max-w-sm rounded-jb-20 border-2 border-jb-white bg-jb-paper px-4 py-3 text-center shadow-jb-md md:bottom-24"
        >
          <p className="font-body text-sm font-semibold text-jb-cocoa-700">
            Ketuk peta untuk menaruh pin.
          </p>
        </div>
      ) : null}

      {viewMode === "map" && selectedId !== null && detailLoading && !formMode ? (
        <MemoryDetailSkeleton />
      ) : null}

      {viewMode === "map" && selectedId !== null && detailError && !formMode ? (
        <MemoryDetailError
          message={detailError}
          onRetry={handleRetryDetail}
          onClose={handleCloseDetail}
        />
      ) : null}

      {viewMode === "map" && selectedMark && !formMode ? (
        <MemoryDetail
          key={selectedMark.id}
          mark={selectedMark}
          currentUserId={currentUserId}
          onClose={handleCloseDetail}
          onEdit={() => handleOpenEdit(selectedMark)}
          onDelete={() => handleRequestDelete(selectedMark)}
        />
      ) : null}

      {deleteTarget ? (
        <DeleteConfirmation
          placeName={deleteTarget.nama_lokasi}
          photoCount={deleteTarget.photo_count}
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />
      ) : null}

      {viewMode === "map" && formMode ? (
        <MemoryForm
          key={
            formMode.type === "edit"
              ? `edit-${formMode.mark.id}`
              : "create"
          }
          mode={formMode.type}
          memoryId={formMode.type === "edit" ? formMode.mark.id : undefined}
          photoCount={
            formMode.type === "edit" ? formMode.mark.photo_count : 0
          }
          values={formValues}
          onChange={(patch) =>
            setFormValues((prev) => ({ ...prev, ...patch }))
          }
          draft={draft}
          locationSource={locationSource}
          onClose={handleCloseForm}
          onSaved={handleFormSaved}
        />
      ) : null}

      {savedToast ? (
        <SaveToast
          key={savedToast.key}
          markId={savedToast.markId}
          onView={handleViewSaved}
          onDismiss={handleDismissToast}
        />
      ) : null}

      {!formMode && selectedId === null ? (
        <BottomNav
          activeView={viewMode}
          onChangeView={handleChangeView}
          onCreate={handleOpenCreate}
        />
      ) : null}
    </>
  );
}
