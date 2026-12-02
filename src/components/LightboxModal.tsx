import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface LightboxState {
  title: string;
  subtitle: string;
  imageUrl: string;
  caption?: string;
  canNavigate?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
}

interface LightboxModalProps {
  item: LightboxState | null;
  onClose: () => void;
}

export function LightboxModal({ item, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && item.onPrev) item.onPrev();
      if (e.key === 'ArrowRight' && item.onNext) item.onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 bg-[#240409]/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#3B0810] border border-[#7C2230] rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#7C2230]">
          <div className="min-w-0">
            <p className="text-xs text-[#E6CFD3] truncate">{item.subtitle}</p>
            <h3
              id="lightbox-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#FAF5EE] truncate"
            >
              {item.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#852736] bg-[#5D121E] text-[#FAF5EE] hover:bg-[#6E1725] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative bg-[#240409] flex items-center justify-center max-h-[70vh]">
          <img
            src={item.imageUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="max-h-[70vh] w-auto object-contain"
          />

          {item.canNavigate && item.onPrev && (
            <button
              type="button"
              onClick={item.onPrev}
              aria-label="Previous pictorial"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF5EE]/90 text-[#4A0B14] hover:bg-[#FAF5EE] flex items-center justify-center shadow-md focus-visible:outline-2 focus-visible:outline-[#F2C98A]"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          {item.canNavigate && item.onNext && (
            <button
              type="button"
              onClick={item.onNext}
              aria-label="Next pictorial"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FAF5EE]/90 text-[#4A0B14] hover:bg-[#FAF5EE] flex items-center justify-center shadow-md focus-visible:outline-2 focus-visible:outline-[#F2C98A]"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {item.caption && (
          <div className="px-5 py-3.5 bg-[#5D121E] border-t border-[#7C2230] text-sm text-[#F3E3E5]">
            {item.caption}
          </div>
        )}
      </div>
    </div>
  );
}
