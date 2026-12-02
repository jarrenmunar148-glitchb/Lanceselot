import { DragEvent, useRef, useState } from 'react';
import { ArrowRight, ImagePlus, LogIn, RotateCcw, Upload } from 'lucide-react';
import { StageId } from '../utils/castData';
import { StoredHeroPhoto } from '../utils/photoStorage';

interface HeroSectionProps {
  uploadedCharacterCount: number;
  heroPhoto: StoredHeroPhoto | null;
  canEditCloud: boolean;
  onSignIn: () => Promise<void>;
  onUploadHeroPhoto: (file: File) => Promise<void>;
  onRemoveHeroPhoto: () => Promise<void>;
  onNavigate: (stageId: StageId) => void;
}

const DEFAULT_HERO_IMAGE_URL =
  '/src/assets/images/hero_dolls_house_parlor_1795684509117.jpg';

export function HeroSection({
  uploadedCharacterCount,
  heroPhoto,
  canEditCloud,
  onSignIn,
  onUploadHeroPhoto,
  onRemoveHeroPhoto,
  onNavigate,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeHeroUrl = heroPhoto?.dataUrl || DEFAULT_HERO_IMAGE_URL;

  const handleSignInPrompt = async () => {
    setUploadError(null);
    try {
      await onSignIn();
    } catch {
      setUploadError(
        'Sign in with Google to upload or edit shared production photographs.'
      );
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (!canEditCloud) {
      setUploadError(
        'Sign in with Google first to save shared cover photographs.'
      );
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    setHeroImgFailed(false);
    try {
      await onUploadHeroPhoto(file);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload cover image.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = async () => {
    if (!canEditCloud) {
      await handleSignInPrompt();
      return;
    }
    setHeroImgFailed(false);
    setUploadError(null);
    setIsUploading(true);
    try {
      await onRemoveHeroPhoto();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to reset cover picture.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    await handleFileSelected(e.dataTransfer.files?.[0]);
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="scroll-mt-16 border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
                Henrik Ibsen · 1879 · Three-Act Domestic Drama
              </p>

              <h1
                id="hero-heading"
                className="mt-4 font-serif font-semibold text-[#FAF5EE] tracking-tight leading-[1.05] text-balance"
                style={{ fontSize: 'clamp(2.75rem, 5vw, 4.5rem)' }}
              >
                A Doll’s House
              </h1>

              <p className="mt-5 font-serif italic text-xl sm:text-2xl text-[#F3E3E5] leading-snug max-w-xl">
                A stage production archive exploring illusion, duty, and the decisive moment a locked parlor door opens to the winter air.
              </p>

              <p className="mt-5 text-base text-[#E6CFD3] leading-relaxed max-w-xl">
                Journey through our production from historical background and character studies to our ten-member ensemble cast. Upload and preserve character portraits directly inside the shared cloud archive.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#7C2230] flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('characters')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-sm font-semibold hover:bg-[#EFE4D6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload Character Photos</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('about-the-play')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#852736] bg-[#5D121E] text-[#FAF5EE] text-sm font-semibold hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <span>Begin at About the Play</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Editable Stage Visual Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              className={`relative w-full h-[300px] sm:h-[360px] lg:h-[430px] rounded-xl overflow-hidden bg-[#390810] border transition-colors ${
                isDragOver
                  ? 'border-[#F2C98A] ring-2 ring-[#F2C98A]/30'
                  : 'border-[#7C2230]'
              }`}
            >
              {!heroImgFailed ? (
                <img
                  src={activeHeroUrl}
                  alt={
                    heroPhoto
                      ? `Uploaded cover picture for A Doll's House (${heroPhoto.fileName})`
                      : "Stage design study of the Helmers' 1879 Scandinavian parlor with dark mahogany desk, velvet curtains, and warm lamp light"
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-[center_25%]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#5D121E] to-[#380810]">
                  <p className="font-serif text-2xl text-[#FAF5EE]">
                    The Helmer Parlor
                  </p>
                  <p className="mt-2 text-sm text-[#E6CFD3]">
                    Drop or upload a cover picture here
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#FAF5EE]/90 truncate">
                  {isDragOver
                    ? 'Drop image to replace cover picture'
                    : heroPhoto
                    ? `Shared cover · ${heroPhoto.fileName}`
                    : canEditCloud
                    ? 'Click Edit Picture or drop an image to replace'
                    : 'Sign in with Google to edit shared cover'}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    ref={fileInputRef}
                    id="hero-cover-upload"
                    type="file"
                    accept="image/*"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={async (e) => {
                      await handleFileSelected(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />

                  {canEditCloud ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      aria-label={
                        heroPhoto
                          ? 'Change main cover picture'
                          : 'Edit main cover picture'
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FAF5EE]/95 hover:bg-white text-xs font-semibold text-[#4A0B14] shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <ImagePlus
                        className="w-3.5 h-3.5 text-[#8C2D19]"
                        aria-hidden="true"
                      />
                      <span>
                        {isUploading
                          ? 'Saving...'
                          : heroPhoto
                          ? 'Change Picture'
                          : 'Edit Picture'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSignInPrompt}
                      aria-label="Sign in with Google to edit main cover picture"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FAF5EE]/95 hover:bg-white text-xs font-semibold text-[#4A0B14] shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <LogIn
                        className="w-3.5 h-3.5 text-[#8C2D19]"
                        aria-hidden="true"
                      />
                      <span>Sign in to Edit</span>
                    </button>
                  )}

                  {heroPhoto && canEditCloud && (
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={isUploading}
                      aria-label="Reset main cover picture to default"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black/70 hover:bg-black/85 text-xs font-medium text-[#FAF5EE] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {uploadError && (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 px-3 py-1.5 rounded bg-[#FEF2F2] text-xs font-medium text-[#7F1D1D]"
              >
                {uploadError}
              </p>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Production Utility Strip */}
        <dl className="mt-12 pt-8 border-t border-[#7C2230] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Playwright & Year
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#FAF5EE] tabular-nums">
              Henrik Ibsen · 1879
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Dramatic Structure
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#FAF5EE] tabular-nums">
              Three Acts · 97 min
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Ensemble Roster
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#FAF5EE] tabular-nums">
              10 Group Members
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Character Portraits
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#F2C98A] tabular-nums">
              {uploadedCharacterCount > 0
                ? `10 Active · ${uploadedCharacterCount} Custom`
                : '10 Stage Portraits'}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
