import { useEffect, useRef } from "react";

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
}

export const ImagePreviewModal = ({
  isOpen,
  onClose,
  src,
}: ImagePreviewModalProps) => {
  const onCloseRef = useRef(onClose);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
      } else if (e.key === "Tab") {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (prevFocused && document.contains(prevFocused)) {
        prevFocused.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Proof of payment preview"
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgb(0 19 54 / 0.82)" }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col w-full max-w-[640px] px-5 h-fit m-auto items-center justify-center gap-6">
        <div className="flex items-center justify-center w-full max-h-[80vh]">
          <div className="rounded-2xl overflow-hidden w-full">
            <img
              src={src}
              className="w-full h-full object-contain max-h-[80vh]"
              alt="Proof of payment"
            />
          </div>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="brand-btn brand-btn-navy brand-focus-gold border-brand-control"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="size-6 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.17004 14.8299L14.83 9.16992"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14.83 14.8299L9.17004 9.16992"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Close Preview</span>
        </button>
      </div>
    </div>
  );
};
