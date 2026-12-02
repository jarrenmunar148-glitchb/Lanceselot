import { DragEvent, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ExternalLink,
  ImagePlus,
  LogIn,
  RotateCcw,
} from 'lucide-react';
import { STORY_CONCLUSION, StageId } from '../utils/castData';
import { StoredConclusionPhoto } from '../utils/photoStorage';

interface StoryConclusionSectionProps {
  conclusionPhoto: StoredConclusionPhoto | null;
  canEditCloud: boolean;
  onSignIn: () => Promise<void>;
  onUploadConclusionPhoto: (file: File) => Promise<void>;
  onRemoveConclusionPhoto: () => Promise<void>;
  onNavigate: (stageId: StageId) => void;
}

export function StoryConclusionSection({
  conclusionPhoto,
  canEditCloud,
  onSignIn,
  onUploadConclusionPhoto,
  onRemoveConclusionPhoto,
  onNavigate,
}: StoryConclusionSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeImageUrl =
    conclusionPhoto?.dataUrl || STORY_CONCLUSION.stageImageUrl;

  const handleSignInPrompt = async () => {
    setUploadError(null);
    try {
      await onSignIn();
    } catch {
      setUploadError(
        'Sign in with Google to upload or edit the shared closing picture.'
      );
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (!canEditCloud) {
      setUploadError(
        'Sign in with Google first to save the shared closing picture.'
      );
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    setImgFailed(false);
    try {
      await onUploadConclusionPhoto(file);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload closing picture.'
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
    setImgFailed(false);
    setUploadError(null);
    setIsUploading(true);
    try {
      await onRemoveConclusionPhoto();
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Unable to reset closing tableau picture.'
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
      id="conclusion"
      aria-labelledby="conclusion-heading"
      className="scroll-mt-16 py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
            05. Story Conclusion
          </p>
          <h2
            id="conclusion-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#FAF5EE] tracking-tight text-balance"
          >
            {STORY_CONCLUSION.headline}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#E6CFD3] max-w-2xl">
            {STORY_CONCLUSION.subheadline}
          </p>
        </div>

        {/* Main 7/5 Editorial Conclusion Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Complete Narrative Resolution */}
          <article className="lg:col-span-7 space-y-6 text-base sm:text-[17px] text-[#F3E3E5] leading-[1.75]">
            {STORY_CONCLUSION.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}

            <blockquote className="my-8 py-5 px-6 bg-[#5D121E] border border-[#7C2230] rounded-lg">
              <p className="font-serif italic text-xl sm:text-2xl text-[#FAF5EE] leading-snug">
                {STORY_CONCLUSION.closingQuote}
              </p>
              <footer className="mt-3 text-xs font-medium tracking-wider uppercase text-[#E6CFD3]">
                {STORY_CONCLUSION.quoteAttribution}
              </footer>
            </blockquote>
          </article>

          {/* Right Column: Editable Vertical Final Stage Still & Resolution Key Points */}
          <aside
            aria-label="Closing stage tableau and resolution summary"
            className="lg:col-span-5 space-y-6"
          >
            <figure className="max-w-sm mx-auto lg:max-w-none">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                className={`relative aspect-[3/4] rounded-xl overflow-hidden bg-[#390810] border transition-colors ${
                  isDragOver
                    ? 'border-[#F2C98A] ring-2 ring-[#F2C98A]/30'
                    : 'border-[#7C2230]'
                }`}
              >
                {!imgFailed ? (
                  <img
                    src={activeImageUrl}
                    alt={
                      conclusionPhoto
                        ? `Uploaded closing tableau picture for A Doll's House (${conclusionPhoto.fileName})`
                        : STORY_CONCLUSION.stageImageAlt
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#5D121E] to-[#380810]">
                    <p className="font-serif text-2xl text-[#FAF5EE]">
                      Final Tableau
                    </p>
                    <p className="mt-2 text-sm text-[#E6CFD3]">
                      Drop or upload a closing picture here
                    </p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />

                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#FAF5EE]/90 truncate">
                    {isDragOver
                      ? 'Drop image to replace closing picture'
                      : conclusionPhoto
                      ? `Shared image · ${conclusionPhoto.fileName}`
                      : canEditCloud
                      ? 'Click Edit Picture or drop an image to replace'
                      : 'Sign in with Google to edit shared image'}
                  </p>

                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      ref={fileInputRef}
                      id="conclusion-cover-upload"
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
                          conclusionPhoto
                            ? 'Change closing tableau picture'
                            : 'Edit closing tableau picture'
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
                            : conclusionPhoto
                            ? 'Change Picture'
                            : 'Edit Picture'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSignInPrompt}
                        aria-label="Sign in with Google to edit closing tableau picture"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FAF5EE]/95 hover:bg-white text-xs font-semibold text-[#4A0B14] shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <LogIn
                          className="w-3.5 h-3.5 text-[#8C2D19]"
                          aria-hidden="true"
                        />
                        <span>Sign in to Edit</span>
                      </button>
                    )}

                    {conclusionPhoto && canEditCloud && (
                      <button
                        type="button"
                        onClick={handleReset}
                        disabled={isUploading}
                        aria-label="Reset closing tableau picture to default"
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

              <figcaption className="mt-2.5 text-xs font-serif italic text-[#E6CFD3]">
                {conclusionPhoto
                  ? `Shared closing tableau · ${conclusionPhoto.fileName}`
                  : STORY_CONCLUSION.stageCaption}
              </figcaption>
            </figure>

            <div className="bg-[#5D121E] border border-[#7C2230] rounded-xl p-6 space-y-5">
              <h3 className="font-serif text-xl font-semibold text-[#FAF5EE] pb-3 border-b border-[#7C2230]">
                How the Story Resolves
              </h3>
              <ol className="space-y-4">
                {STORY_CONCLUSION.keyMoments.map((moment, idx) => (
                  <li key={moment.title} className="flex items-start gap-3">
                    <span className="font-serif text-base font-semibold text-[#F2C98A] tabular-nums shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#FAF5EE]">
                        {moment.title}
                      </p>
                      <p className="mt-1 text-sm text-[#F3E3E5] leading-relaxed">
                        {moment.summary}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        {/* Bottom 3-Column Thematic Takeaway + Return to Top */}
        <div className="mt-12 pt-10 border-t border-[#7C2230] grid grid-cols-1 md:grid-cols-3 gap-6">
          {STORY_CONCLUSION.takeaways.map((item) => (
            <div
              key={item.label}
              className="bg-[#5D121E] border border-[#7C2230] rounded-xl p-5"
            >
              <p className="text-xs font-medium uppercase tracking-widest text-[#F2C98A]">
                {item.label}
              </p>
              <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#FAF5EE]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[#F3E3E5] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <a
            href={STORY_CONCLUSION.dialoguesUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Read the full play script and dialogues PDF"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-sm font-semibold hover:bg-[#EFE4D6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Dialogues</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-85" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F2C98A] underline underline-offset-4 hover:text-[#FAF5EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A]"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
            <span>Return to 01. Home</span>
          </button>
        </div>
      </div>
    </section>
  );
}
