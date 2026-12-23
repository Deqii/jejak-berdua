"use client";

import { WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type RetryOperation = () => void | Promise<void>;

interface ConnectionStatusValue {
  reportError: (retry?: RetryOperation) => number;
  clearError: (id?: number) => void;
}

const ConnectionStatusContext = createContext<ConnectionStatusValue | null>(
  null,
);

export function useConnectionStatus(): ConnectionStatusValue | null {
  return useContext(ConnectionStatusContext);
}

interface ConnectionFailure {
  id: number;
  retry?: RetryOperation;
}

function ConnectionBanner({
  retrying,
  onRetry,
}: {
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="pointer-events-auto absolute inset-x-3 top-[148px] z-[1600] flex items-center gap-2.5 rounded-jb-20 border-2 border-jb-danger bg-jb-blush-50 p-2.5 pl-3.5 shadow-jb-lg md:top-24 md:right-auto md:left-4 md:w-[420px]"
    >
      <WifiOff
        aria-hidden="true"
        className="h-[22px] w-[22px] flex-none text-jb-danger"
        strokeWidth={2}
      />
      <div className="min-w-0 flex-1">
        <p className="font-body text-sm leading-[18px] font-extrabold text-jb-danger-dark">
          Tidak ada koneksi
        </p>
        <p className="font-body text-[13px] leading-[18px] font-semibold text-jb-danger-dark">
          Perubahan belum tersimpan.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex h-11 flex-none items-center justify-center gap-1.5 rounded-full border-2 border-jb-danger bg-jb-white px-3.5 font-display text-[15px] leading-none font-semibold text-jb-danger transition-colors hover:bg-jb-blush-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {retrying ? (
          <span
            aria-hidden="true"
            className="jb-spin h-[18px] w-[18px] rounded-full border-2 border-jb-danger border-t-transparent"
          />
        ) : null}
        Coba lagi
      </button>
    </div>
  );
}

export function ConnectionStatusProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [isOffline, setIsOffline] = useState(false);
  const [failure, setFailure] = useState<ConnectionFailure | null>(null);
  const [retrying, setRetrying] = useState(false);
  const failureIdRef = useRef(0);

  useEffect(() => {
    function updateConnection() {
      setIsOffline(!navigator.onLine);
    }

    updateConnection();
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  const reportError = useCallback((retry?: RetryOperation) => {
    failureIdRef.current += 1;
    const id = failureIdRef.current;
    setFailure({ id, retry });
    return id;
  }, []);

  const clearError = useCallback((id?: number) => {
    setFailure((current) => {
      if (!current) return current;
      if (id === undefined || current.id === id) return null;
      return current;
    });
  }, []);

  const value = useMemo(
    () => ({ reportError, clearError }),
    [reportError, clearError],
  );

  async function handleRetry() {
    if (retrying) return;

    const current = failure;
    setRetrying(true);

    try {
      if (current?.retry) {
        await current.retry();
        setFailure((latest) =>
          latest?.id === current.id ? null : latest,
        );
      } else if (typeof navigator === "undefined" || navigator.onLine) {
        setIsOffline(false);
        router.refresh();
      }
    } catch {
      // Keep the banner visible until a retry actually succeeds.
    } finally {
      setRetrying(false);
    }
  }

  const visible = isOffline || failure !== null;

  return (
    <ConnectionStatusContext.Provider value={value}>
      {children}
      {visible ? (
        <ConnectionBanner retrying={retrying} onRetry={handleRetry} />
      ) : null}
    </ConnectionStatusContext.Provider>
  );
}
