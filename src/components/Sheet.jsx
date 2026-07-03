import { useEffect } from "react";
import { XIcon } from "./icons";

// Bottom sheet on phones, centered dialog on desktop.
// Closes on backdrop tap, the close button, or Escape.
export default function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    // Prevent the page behind the sheet from scrolling.
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-[fade_0.15s_ease-out] md:items-center md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-tg-bg text-tg-text rounded-t-3xl max-h-[88vh] overflow-y-auto animate-[slideUp_0.22s_ease-out] md:rounded-3xl md:animate-[fade_0.15s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grab handle (phones only) */}
        <div className="sticky top-0 bg-tg-bg pt-2.5 pb-1 md:pt-4 md:pb-0">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-tg-hint/40 md:hidden" />
        </div>
        <div className="flex items-center justify-between px-5 pb-2">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-tg-secondaryBg text-tg-hint transition-colors hover:text-tg-text"
            aria-label="Close"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 pb-8">{children}</div>
      </div>

      <style>{`
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}
