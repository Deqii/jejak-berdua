import { Download } from "lucide-react";

export function ExportButton() {
  return (
    <a
      href="/api/ekspor"
      download
      aria-label="Unduh cadangan data"
      title="Unduh backup data"
      className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-jb-white bg-jb-blush-100 text-jb-cocoa-700 shadow-jb-md transition-colors hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 md:h-11 md:w-11 md:border-jb-line md:bg-jb-paper"
    >
      <Download aria-hidden="true" className="h-[19px] w-[19px]" strokeWidth={2} />
    </a>
  );
}
