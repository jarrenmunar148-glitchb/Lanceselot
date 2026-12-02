import { DragEvent, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Eye,
  ImagePlus,
  LogIn,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import {
  CAST_MEMBERS,
  CastMember,
  CharacterCategory,
  StageId,
  filterCharacters,
  getCharacterJourneySummary,
  getNextStoryBeatIndex,
} from '../utils/castData';
import { StoredCharacterPhoto } from '../utils/photoStorage';

interface CharactersSectionProps {
  characterPhotos: Record<string, StoredCharacterPhoto>;
  category: CharacterCategory;
  onCategoryChange: (category: CharacterCategory) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  focusedCharacterId?: string;
  onSelectCharacterChange?: (characterId: string) => void;
  canEditCloud: boolean;
  editorName?: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUploadCharacterPhoto: (
    characterId: string,
    file: File,
    caption?: string
  ) => Promise<void>;
  onRemoveCharacterPhoto: (characterId: string) => Promise<void>;
  onInspectPhoto: (
    title: string,
    subtitle: string,
    imageUrl: string,
    caption?: string
  ) => void;
  onNavigate: (stageId: StageId) => void;
}

const CATEGORY_TABS: Array<{ id: CharacterCategory; label: string }> = [
  { id: 'all', label: 'All Characters' },
  { id: 'household', label: 'Household' },
  { id: 'visitors', label: 'Visitors' },
  { id: 'children', label: 'Children' },
];

export function CharactersSection({
  characterPhotos,
  category,
  onCategoryChange,
  searchQuery,
  onSearchQueryChange,
  focusedCharacterId,
  onSelectCharacterChange,
  canEditCloud,
  editorName,
  onSignIn,
  onSignOut,
  onUploadCharacterPhoto,
  onRemoveCharacterPhoto,
  onInspectPhoto,
  onNavigate,
}: CharactersSectionProps) {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>(
    focusedCharacterId || CAST_MEMBERS[0].id
  );
  const [quickCaption, setQuickCaption] = useState('');
  const [dragTargetId, setDragTargetId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [autoPlayStories, setAutoPlayStories] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (focusedCharacterId) {
      setSelectedCharacterId(focusedCharacterId);
    }
  }, [focusedCharacterId]);

  const quickFileInputRef = useRef<HTMLInputElement>(null);

  const filteredMembers = filterCharacters(CAST_MEMBERS, category, searchQuery);
  const uploadedCount = Object.keys(characterPhotos).length;

  const handleSignInPrompt = async () => {
    setStatusMessage(null);
    try {
      await onSignIn();
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Sign in with Google to upload or manage shared cast portraits.',
      });
    }
  };

  const handleFileProcess = async (
    characterId: string,
    file: File | undefined,
    caption?: string
  ) => {
    if (!file) return;
    if (!canEditCloud) {
      setStatusMessage({
        type: 'error',
        text: 'Please sign in with Google first to save shared cast portraits.',
      });
      return;
    }
    const member = CAST_MEMBERS.find((m) => m.id === characterId);
    setUploadingId(characterId);
    setStatusMessage(null);
    try {
      await onUploadCharacterPhoto(characterId, file, caption);
      setStatusMessage({
        type: 'success',
        text: `Shared portrait saved for ${member?.characterName ?? 'character'} (played by ${member?.memberName ?? 'cast member'}).`,
      });
      if (caption) setQuickCaption('');
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to upload image file.',
      });
    } finally {
      setUploadingId(null);
    }
  };

  const handleCardDrop = async (e: DragEvent<HTMLElement>, characterId: string) => {
    e.preventDefault();
    setDragTargetId(null);
    const file = e.dataTransfer.files?.[0];
    await handleFileProcess(characterId, file);
  };

  return (
    <section
      id="characters"
      aria-labelledby="characters-heading"
      className="scroll-mt-16 py-16 lg:py-20 border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
              03. Characters & Moving Stories
            </p>
            <h2
              id="characters-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#FAF5EE] tracking-tight text-balance"
            >
              Dramatis Personae
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#E6CFD3] max-w-2xl">
              Follow each character’s moving three-act story from Act I to Act III, or upload your own cast portraits directly onto any card.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              aria-pressed={autoPlayStories}
              onClick={() => setAutoPlayStories((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#852736] bg-[#5D121E] text-xs font-semibold text-[#FAF5EE] hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            >
              {autoPlayStories ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause Story Motion</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Play Story Motion</span>
                </>
              )}
            </button>

            <p className="text-sm font-medium text-[#FAF5EE] tabular-nums">
              {uploadedCount} / {CAST_MEMBERS.length} custom photos
            </p>
          </div>
        </div>

        {/* Accessible Quick Upload Panel */}
        <div className="mb-10 bg-[#5D121E] border border-[#7C2230] rounded-xl p-6">
          <div className="mb-5 pb-4 border-b border-[#7C2230] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#F2C98A]">
                {canEditCloud
                  ? 'Shared Cloud Archive · Editor Active'
                  : 'Shared Cloud Archive · Read-Only Visitor View'}
              </p>
              <p className="mt-0.5 text-xs text-[#E6CFD3]">
                {canEditCloud
                  ? `Signed in as ${editorName || 'Verified Cast Editor'}. Uploaded photos sync in real time for every visitor.`
                  : 'Sign in with Google to upload, update, or reset shared portraits visible to everyone.'}
              </p>
            </div>

            {canEditCloud ? (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-[#852736] bg-[#3B0810] text-xs font-semibold text-[#FAF5EE] hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignInPrompt}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-xs font-semibold hover:bg-[#EFE4D6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <LogIn className="w-3.5 h-3.5 text-[#8C2D19]" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="quick-character-select"
                className="block text-xs font-semibold uppercase tracking-wider text-[#E6CFD3] mb-1.5"
              >
                Select Character to Upload Picture
              </label>
              <select
                id="quick-character-select"
                value={selectedCharacterId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedCharacterId(nextId);
                  onSelectCharacterChange?.(nextId);
                }}
                className="w-full h-11 px-3 rounded-md bg-[#390810] border border-[#852736] text-sm text-[#FAF5EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                {CAST_MEMBERS.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.characterName} — {member.memberName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-0">
              <label
                htmlFor="quick-photo-caption"
                className="block text-xs font-semibold uppercase tracking-wider text-[#E6CFD3] mb-1.5"
              >
                Optional Caption or Costume Note
              </label>
              <input
                id="quick-photo-caption"
                type="text"
                maxLength={200}
                value={quickCaption}
                onChange={(e) => setQuickCaption(e.target.value)}
                placeholder="e.g., Act II Tarantella shawl costume"
                className="w-full h-11 px-3 rounded-md bg-[#390810] border border-[#852736] text-sm text-[#FAF5EE] placeholder:text-[#C9A3A9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              />
            </div>

            <div className="shrink-0">
              <input
                ref={quickFileInputRef}
                id="quick-character-photo-input"
                type="file"
                accept="image/*"
                tabIndex={-1}
                aria-hidden="true"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  await handleFileProcess(
                    selectedCharacterId,
                    file,
                    quickCaption.trim() || undefined
                  );
                  e.target.value = '';
                }}
                className="sr-only"
              />
              {canEditCloud ? (
                <button
                  type="button"
                  onClick={() => quickFileInputRef.current?.click()}
                  disabled={uploadingId === selectedCharacterId}
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-sm font-semibold hover:bg-[#EFE4D6] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {uploadingId === selectedCharacterId
                      ? 'Saving Portrait...'
                      : 'Choose Image File'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignInPrompt}
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-sm font-semibold hover:bg-[#EFE4D6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
                >
                  <LogIn className="w-4 h-4 text-[#8C2D19]" aria-hidden="true" />
                  <span>Sign in to Upload</span>
                </button>
              )}
            </div>
          </div>

          <p className="mt-3 text-xs text-[#E6CFD3]">
            Supports JPG, PNG, WebP, GIF, or AVIF up to 15 MB. Signed-in editors can also drag and drop an image file directly onto any character card below.
          </p>

          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 px-4 py-2.5 rounded-md text-sm font-medium border ${
                statusMessage.type === 'success'
                  ? 'bg-[#143523] border-[#4ADE80]/35 text-[#DCFCE7]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#7F1D1D]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div
            role="group"
            aria-label="Filter characters by household group"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#3B0810] border border-[#7C2230] rounded-lg"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onCategoryChange(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-75 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A] ${
                    isActive
                      ? 'bg-[#FAF5EE] text-[#4A0B14] shadow-xs'
                      : 'bg-transparent text-[#E6CFD3] hover:text-[#FAF5EE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="character-search" className="sr-only">
              Search characters or group members
            </label>
            <Search
              className="w-4 h-4 text-[#C9A3A9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="character-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Filter by character or member..."
              className="w-full h-10 pl-9 pr-3 rounded-md bg-[#390810] border border-[#852736] text-sm text-[#FAF5EE] placeholder:text-[#C9A3A9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            />
          </div>
        </div>

        {/* Character Cards Grid */}
        {filteredMembers.length === 0 ? (
          <div className="py-12 px-6 text-center bg-[#5D121E] border border-[#7C2230] rounded-xl">
            <p className="font-serif text-xl text-[#FAF5EE]">
              No matching characters found
            </p>
            <p className="mt-1 text-sm text-[#E6CFD3]">
              Clear your search filter or switch back to All Characters.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onSearchQueryChange('');
              }}
              className="mt-4 px-4 py-2 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-xs font-semibold hover:bg-[#EFE4D6]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member, idx) => (
              <CharacterCard
                key={member.id}
                member={member}
                cardIndex={idx}
                autoPlayStories={autoPlayStories}
                canEditCloud={canEditCloud}
                onSignIn={handleSignInPrompt}
                photo={characterPhotos[member.id]}
                isDragOver={dragTargetId === member.id}
                isUploading={uploadingId === member.id}
                onDragEnter={() => setDragTargetId(member.id)}
                onDragLeave={() => setDragTargetId(null)}
                onDrop={(e) => handleCardDrop(e, member.id)}
                onUploadFile={(file) => handleFileProcess(member.id, file)}
                onRemovePhoto={async () => {
                  if (!canEditCloud) {
                    await handleSignInPrompt();
                    return;
                  }
                  setUploadingId(member.id);
                  setStatusMessage(null);
                  try {
                    await onRemoveCharacterPhoto(member.id);
                    setStatusMessage({
                      type: 'success',
                      text: `Restored default stage portrait for ${member.characterName}.`,
                    });
                  } catch (err) {
                    setStatusMessage({
                      type: 'error',
                      text:
                        err instanceof Error
                          ? err.message
                          : 'Unable to reset portrait.',
                    });
                  } finally {
                    setUploadingId(null);
                  }
                }}
                onInspect={(imageUrl, caption) =>
                  onInspectPhoto(
                    member.characterName,
                    `Portrayed by ${member.memberName} · ${member.role}`,
                    imageUrl,
                    caption
                  )
                }
              />
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('group-members')}
            className="text-sm font-semibold text-[#F2C98A] underline underline-offset-4 hover:text-[#FAF5EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A]"
          >
            Continue to 04. Group Members →
          </button>
        </div>
      </div>
    </section>
  );
}

interface CharacterCardProps {
  member: CastMember;
  cardIndex: number;
  autoPlayStories: boolean;
  canEditCloud: boolean;
  onSignIn: () => Promise<void>;
  photo?: StoredCharacterPhoto;
  isDragOver: boolean;
  isUploading: boolean;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDrop: (e: DragEvent<HTMLElement>) => void;
  onUploadFile: (file: File | undefined) => void;
  onRemovePhoto: () => Promise<void>;
  onInspect: (imageUrl: string, caption?: string) => void;
}

function CharacterCard({
  member,
  cardIndex,
  autoPlayStories,
  canEditCloud,
  onSignIn,
  photo,
  isDragOver,
  isUploading,
  onDragEnter,
  onDragLeave,
  onDrop,
  onUploadFile,
  onRemovePhoto,
  onInspect,
}: CharacterCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [isPausedByInteraction, setIsPausedByInteraction] = useState(false);

  const inputId = `upload-character-${member.id}`;
  const activeImageUrl = photo?.dataUrl || member.defaultPortraitUrl;
  const activeCaption = photo
    ? photo.caption || `Uploaded cast photo · ${member.memberName}`
    : `Stage portrait · ${member.characterName}`;

  const currentBeat = member.storyBeats[beatIndex] ?? member.storyBeats[0];
  const journey = getCharacterJourneySummary(member, beatIndex);

  // Smoothly advance each character's story arc with staggered timing, pausing on hover/focus
  useEffect(() => {
    if (!autoPlayStories || isPausedByInteraction) return;
    const intervalMs = 6000 + (cardIndex % 3) * 700;
    const timer = window.setInterval(() => {
      setBeatIndex((prev) => getNextStoryBeatIndex(prev, member.storyBeats.length));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlayStories, isPausedByInteraction, cardIndex, member.storyBeats.length]);

  return (
    <article
      onDragOver={(e) => {
        e.preventDefault();
        onDragEnter();
      }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onMouseEnter={() => setIsPausedByInteraction(true)}
      onMouseLeave={() => setIsPausedByInteraction(false)}
      onFocusCapture={() => setIsPausedByInteraction(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPausedByInteraction(false);
        }
      }}
      aria-label={`${member.characterName}, portrayed by ${member.memberName}`}
      className={`flex flex-col bg-[#5D121E] border rounded-xl overflow-hidden transition-colors duration-150 ${
        isDragOver
          ? 'border-[#F2C98A] ring-2 ring-[#F2C98A]/30'
          : 'border-[#7C2230]'
      }`}
    >
      {/* Portrait Area */}
      <div className="relative aspect-[4/5] bg-[#390810] border-b border-[#7C2230] overflow-hidden">
        {!imgFailed ? (
          <>
            <img
              src={activeImageUrl}
              alt={`${photo ? 'Uploaded portrait' : 'Stage portrait'} of ${member.characterName} portrayed by ${member.memberName}${
                photo?.caption ? ` — ${photo.caption}` : ''
              }`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-[#FAF5EE]">
              <p className="text-xs font-medium truncate">
                {isDragOver ? 'Drop image to replace portrait' : activeCaption}
              </p>
              <button
                type="button"
                onClick={() => onInspect(activeImageUrl, activeCaption)}
                aria-label={`Inspect portrait of ${member.characterName}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-black/65 hover:bg-black/85 text-xs font-medium text-white shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View</span>
              </button>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl font-semibold text-[#FAF5EE] mb-3"
              style={{ backgroundColor: member.accentTone }}
              aria-hidden="true"
            >
              {member.initials}
            </div>
            <p className="text-xs font-medium text-[#E6CFD3]">
              {isDragOver
                ? 'Drop image here to upload'
                : 'Drag & drop or upload portrait'}
            </p>
          </div>
        )}
      </div>

      {/* Character Details & Moving Story Arc */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs text-[#E6CFD3]">
            Portrayed by{' '}
            <strong className="font-semibold text-[#FAF5EE]">
              {member.memberName}
            </strong>
            <span aria-hidden="true"> · </span>
            <span className="capitalize">{member.category}</span>
          </p>

          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF5EE] leading-tight">
            {member.characterName}
          </h3>

          <p className="mt-1 text-xs font-medium text-[#F2C98A]">
            {member.role}
          </p>

          {/* Editorial Play-Wide Arc Overview */}
          <p className="mt-2.5 text-[13px] text-[#F3E3E5] leading-relaxed md:min-h-[5.25rem]">
            {journey.overallArc}
          </p>

          {/* Moving 3-Act Story Progression & Dynamic Internal Journey */}
          <div className="mt-4 pt-3.5 border-t border-[#7C2230]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div
                role="tablist"
                aria-label={`Story progression for ${member.characterName}`}
                className="inline-flex items-center gap-1 p-0.5 bg-[#3B0810] border border-[#7C2230] rounded-md"
              >
                {member.storyBeats.map((beat, idx) => {
                  const isActive = idx === beatIndex;
                  return (
                    <button
                      key={beat.act}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setBeatIndex(idx)}
                      className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors duration-75 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F2C98A] ${
                        isActive
                          ? 'bg-[#FAF5EE] text-[#4A0B14]'
                          : 'bg-transparent text-[#E6CFD3] hover:text-[#FAF5EE]'
                      }`}
                    >
                      {beat.act}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setBeatIndex((prev) =>
                    getNextStoryBeatIndex(prev, member.storyBeats.length)
                  )
                }
                aria-label={`Advance ${member.characterName}'s story to next act`}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#F2C98A] hover:text-[#FAF5EE] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <span>Next Beat</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-[210px] flex flex-col justify-between">
              <div key={currentBeat.act} className="animate-story-beat">
                <div className="mb-2.5 bg-[#4A0B14]/75 border border-[#7C2230] px-3 py-2 rounded-md">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#F2C98A]">
                    Internal Journey · {journey.stepLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-[#FAF5EE] leading-relaxed">
                    {journey.internalShift}
                  </p>
                </div>

                <p className="font-serif text-base font-semibold text-[#FAF5EE] leading-snug">
                  {currentBeat.beatTitle}
                </p>
                <p className="mt-1.5 text-sm text-[#F3E3E5] leading-relaxed">
                  {currentBeat.narrative}
                </p>
                <p className="mt-2.5 font-serif italic text-sm text-[#E6CFD3]">
                  {currentBeat.quote}
                </p>
              </div>

              <div
                className="mt-3 h-0.5 w-full bg-[#3B0810] rounded-full overflow-hidden"
                aria-hidden="true"
              >
                {autoPlayStories && !isPausedByInteraction ? (
                  <div
                    key={`${member.id}-${currentBeat.act}`}
                    className="h-full w-full bg-[#F2C98A] animate-story-progress"
                    style={{
                      animationDuration: `${6000 + (cardIndex % 3) * 700}ms`,
                    }}
                  />
                ) : (
                  <div
                    className="h-full bg-[#F2C98A] transition-all duration-300"
                    style={{
                      width: `${((beatIndex + 1) / member.storyBeats.length) * 100}%`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Accessible Upload & Manage Controls */}
        <div className="pt-4 border-t border-[#7C2230] flex items-center justify-between gap-2">
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/*"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              setImgFailed(false);
              onUploadFile(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="sr-only"
          />

          {canEditCloud ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              aria-label={`${photo ? 'Change' : 'Upload'} photo for ${member.characterName} played by ${member.memberName}`}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md border border-[#852736] bg-[#3B0810] text-xs font-semibold text-[#FAF5EE] hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isUploading
                  ? 'Uploading...'
                  : photo
                  ? 'Change Photo'
                  : 'Upload Cast Photo'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignIn()}
              aria-label={`Sign in with Google to upload photo for ${member.characterName}`}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md border border-[#852736] bg-[#3B0810] text-xs font-semibold text-[#FAF5EE] hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign in to Upload</span>
            </button>
          )}

          {photo && canEditCloud ? (
            <button
              type="button"
              onClick={onRemovePhoto}
              disabled={isUploading}
              aria-label={`Reset ${member.characterName} back to default stage portrait`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#E6CFD3] hover:text-[#F2C98A] hover:bg-[#3B0810] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : (
            <span
              className="text-[11px] text-[#D6B4BA] truncate"
              title={member.motif}
            >
              {member.motif.split('·')[0].trim()}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
