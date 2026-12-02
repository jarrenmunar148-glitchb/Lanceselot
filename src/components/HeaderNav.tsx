import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Menu, Share2, X } from 'lucide-react';
import { StageId } from '../utils/castData';
import { ShareResult } from '../utils/shareArchive';

interface HeaderNavProps {
  activeStage: StageId;
  onNavigate: (stageId: StageId) => void;
  onShare: () => Promise<ShareResult>;
}

const HEADER_LINKS: Array<{ id: StageId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about-the-play', label: 'About' },
  { id: 'characters', label: 'Characters' },
  { id: 'conclusion', label: 'Conclusion' },
];

export function HeaderNav({ activeStage, onNavigate, onShare }: HeaderNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [feedback, setFeedback] = useState<'shared' | 'copied' | null>(null);
  const [manualUrl, setManualUrl] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const manualInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!manualUrl) return;
    manualInputRef.current?.select();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setManualUrl(null);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setManualUrl(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [manualUrl]);

  const showTransientFeedback = (type: 'shared' | 'copied') => {
    setFeedback(type);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 2600);
  };

  const handleLinkClick = (stageId: StageId) => {
    setMobileOpen(false);
    onNavigate(stageId);
  };

  const handleShareClick = async () => {
    if (sharing) return;
    setSharing(true);
    setManualUrl(null);
    try {
      const result = await onShare();
      if (result.status === 'shared') {
        showTransientFeedback('shared');
      } else if (result.status === 'copied') {
        showTransientFeedback('copied');
      } else if (result.status === 'manual') {
        setManualUrl(result.url);
      }
    } finally {
      setSharing(false);
    }
  };

  const handleManualCopy = async () => {
    if (!manualUrl) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(manualUrl);
      } else if (manualInputRef.current) {
        manualInputRef.current.select();
        document.execCommand('copy');
      }
      setManualUrl(null);
      showTransientFeedback('copied');
    } catch {
      manualInputRef.current?.select();
    }
  };

  const shareLabel =
    feedback === 'shared'
      ? 'Shared'
      : feedback === 'copied'
      ? 'Link Copied'
      : 'Share';

  return (
    <header className="sticky top-0 z-40 bg-[#3B0810]/95 backdrop-blur-sm border-b border-[#7C2230]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#FAF5EE] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A]"
        >
          A Doll’s House
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#E6CFD3]"
        >
          {HEADER_LINKS.map((link) => {
            const isActive = activeStage === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A] ${
                  isActive
                    ? 'text-[#FAF5EE] border-[#F2C98A]'
                    : 'border-transparent hover:text-[#FAF5EE] hover:border-[#7C2230]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Share action + primary CTA + mobile menu toggle */}
        <div className="relative flex items-center gap-2 sm:gap-3 shrink-0" ref={popoverRef}>
          <button
            type="button"
            onClick={handleShareClick}
            disabled={sharing}
            aria-label={
              feedback === 'copied'
                ? 'Archive link copied to clipboard'
                : feedback === 'shared'
                ? 'Production archive link shared'
                : 'Share link to current production archive state'
            }
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A] ${
              feedback
                ? 'border-[#4ADE80]/40 bg-[#143523] text-[#DCFCE7]'
                : 'border-[#852736] bg-[#5D121E] text-[#FAF5EE] hover:border-[#F2C98A] hover:text-[#F2C98A]'
            }`}
          >
            {feedback ? (
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{shareLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('group-members')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide text-[#4A0B14] bg-[#FAF5EE] rounded-md hover:bg-[#EFE4D6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
          >
            Group Members
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#852736] text-[#FAF5EE] hover:bg-[#5D121E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>

          <span className="sr-only" role="status" aria-live="polite">
            {feedback === 'shared'
              ? 'Production archive link shared.'
              : feedback === 'copied'
              ? 'Production archive link copied to clipboard.'
              : ''}
          </span>

          {manualUrl && (
            <div
              role="dialog"
              aria-label="Shareable production archive link"
              className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-[#852736] bg-[#3B0810] p-3.5 shadow-lg z-50"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#E6CFD3]">
                  Share Archive Link
                </p>
                <button
                  type="button"
                  onClick={() => setManualUrl(null)}
                  aria-label="Close share link dialog"
                  className="p-1 rounded text-[#E6CFD3] hover:text-[#FAF5EE]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="manual-share-url" className="sr-only">
                  Shareable archive URL
                </label>
                <input
                  ref={manualInputRef}
                  id="manual-share-url"
                  type="text"
                  readOnly
                  value={manualUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 h-9 px-2.5 rounded-md border border-[#7C2230] bg-[#2B060C] text-xs text-[#FAF5EE]"
                />
                <button
                  type="button"
                  onClick={handleManualCopy}
                  className="inline-flex items-center gap-1 h-9 px-3 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-xs font-semibold hover:bg-[#EFE4D6] shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Accessible mobile menu */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile sections"
          className="md:hidden border-t border-[#7C2230] bg-[#3B0810] px-4 py-3 space-y-1"
        >
          {HEADER_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeStage === link.id
                  ? 'bg-[#5D121E] text-[#F2C98A]'
                  : 'text-[#FAF5EE] hover:bg-[#5D121E]'
              }`}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('group-members')}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-[#4A0B14] bg-[#FAF5EE] rounded-md hover:bg-[#EFE4D6] text-center"
          >
            Group Members
          </button>
        </nav>
      )}
    </header>
  );
}
