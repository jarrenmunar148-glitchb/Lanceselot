import { User, onAuthStateChanged } from 'firebase/auth';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AboutPlaySection } from './components/AboutPlaySection';
import { CharactersSection } from './components/CharactersSection';
import { GroupMembersSection } from './components/GroupMembersSection';
import { HeaderNav } from './components/HeaderNav';
import { HeroSection } from './components/HeroSection';
import { LightboxModal, LightboxState } from './components/LightboxModal';
import { ProcessNavigationRail } from './components/ProcessNavigationRail';
import { StoryConclusionSection } from './components/StoryConclusionSection';
import {
  auth,
  signInWithGoogle,
  signOutArchiveEditor,
} from './firebase';
import {
  ArchivePhotoRecord,
  CanonicalArchiveSlotId,
  formatArchiveFirestoreErrorMessage,
  isValidArchiveSlotId,
} from './utils/archivePhotoSchema';
import {
  deleteArchivePhoto,
  subscribeToArchivePhotos,
  syncUserProfile,
  upsertArchivePhoto,
} from './utils/archivePhotoStore';
import {
  CharacterCategory,
  PRODUCTION_STAGES,
  StageId,
} from './utils/castData';
import {
  StoredCharacterPhoto,
  StoredConclusionPhoto,
  StoredHeroPhoto,
  loadAllCharacterPhotos,
  loadConclusionPhoto,
  loadHeroPhoto,
  processImageFileToDataUrl,
  removeCharacterPhoto,
  removeConclusionPhoto,
  removeHeroPhoto,
  saveCharacterPhoto,
  saveConclusionPhoto,
  saveHeroPhoto,
} from './utils/photoStorage';
import {
  ArchiveShareState,
  buildSharePayload,
  buildShareUrl,
  executeArchiveShare,
  parseShareStateFromUrl,
} from './utils/shareArchive';

export default function App() {
  const initialShareState = useMemo(
    () =>
      parseShareStateFromUrl(
        typeof window !== 'undefined'
          ? window.location.href
          : 'http://localhost:3000/'
      ),
    []
  );

  const [activeStage, setActiveStage] = useState<StageId>(
    initialShareState.stage
  );
  const [characterCategory, setCharacterCategory] = useState<CharacterCategory>(
    initialShareState.category ?? 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    initialShareState.searchQuery ?? ''
  );
  const [focusedCharacterId, setFocusedCharacterId] = useState<
    string | undefined
  >(initialShareState.characterId);
  const [rosterViewMode, setRosterViewMode] = useState<'cards' | 'table'>(
    initialShareState.rosterView ?? 'cards'
  );

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [localCharacterPhotos, setLocalCharacterPhotos] = useState<
    Record<string, StoredCharacterPhoto>
  >({});
  const [localHeroPhoto, setLocalHeroPhoto] =
    useState<StoredHeroPhoto | null>(null);
  const [localConclusionPhoto, setLocalConclusionPhoto] =
    useState<StoredConclusionPhoto | null>(null);

  const [cloudPhotos, setCloudPhotos] = useState<
    Record<string, ArchivePhotoRecord>
  >({});

  const [singleLightbox, setSingleLightbox] = useState<LightboxState | null>(
    null
  );
  const initialScrollPendingRef = useRef<boolean>(
    initialShareState.stage !== 'home'
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user && user.emailVerified) {
        void syncUserProfile(user).catch((err) => {
          console.error('Unable to sync editor profile:', err);
        });
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      loadAllCharacterPhotos(),
      loadHeroPhoto(),
      loadConclusionPhoto(),
    ]).then(([photos, savedHero, savedConclusion]) => {
      if (!mounted) return;
      setLocalCharacterPhotos(photos);
      setLocalHeroPhoto(savedHero);
      setLocalConclusionPhoto(savedConclusion);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const unsubscribe = subscribeToArchivePhotos(
      (records) => {
        setCloudPhotos(records);
      },
      (err) => {
        console.error('Shared archive listener error:', err.message);
      }
    );
    return () => unsubscribe();
  }, [authReady]);

  const characterPhotos: Record<string, StoredCharacterPhoto> = useMemo(() => {
    const merged: Record<string, StoredCharacterPhoto> = {
      ...localCharacterPhotos,
    };
    for (const [slotId, record] of Object.entries(cloudPhotos)) {
      if (record.slotKind === 'character') {
        merged[slotId] = {
          characterId: slotId,
          dataUrl: record.dataUrl,
          caption: record.caption,
          fileName: record.fileName,
          updatedAt: record.updatedAtMs,
        };
      }
    }
    return merged;
  }, [localCharacterPhotos, cloudPhotos]);

  const heroPhoto: StoredHeroPhoto | null = useMemo(() => {
    const cloudHero = cloudPhotos['hero-cover'];
    if (cloudHero && cloudHero.slotKind === 'hero') {
      return {
        id: 'hero-cover',
        dataUrl: cloudHero.dataUrl,
        fileName: cloudHero.fileName,
        updatedAt: cloudHero.updatedAtMs,
      };
    }
    return localHeroPhoto;
  }, [cloudPhotos, localHeroPhoto]);

  const conclusionPhoto: StoredConclusionPhoto | null = useMemo(() => {
    const cloudConclusion = cloudPhotos['conclusion-cover'];
    if (cloudConclusion && cloudConclusion.slotKind === 'conclusion') {
      return {
        id: 'conclusion-cover',
        dataUrl: cloudConclusion.dataUrl,
        fileName: cloudConclusion.fileName,
        updatedAt: cloudConclusion.updatedAtMs,
      };
    }
    return localConclusionPhoto;
  }, [cloudPhotos, localConclusionPhoto]);

  useEffect(() => {
    if (initialShareState.stage === 'home') {
      initialScrollPendingRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      const el = document.getElementById(initialShareState.stage);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      window.setTimeout(() => {
        initialScrollPendingRef.current = false;
      }, 250);
    }, 60);

    return () => window.clearTimeout(timer);
  }, [initialShareState.stage]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (initialScrollPendingRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id as StageId;
          if (PRODUCTION_STAGES.some((s) => s.id === id)) {
            setActiveStage(id);
          }
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    for (const stage of PRODUCTION_STAGES) {
      const el = document.getElementById(stage.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const currentShareState: ArchiveShareState = useMemo(
    () => ({
      stage: activeStage,
      category: characterCategory,
      searchQuery,
      characterId: focusedCharacterId,
      rosterView: rosterViewMode,
    }),
    [
      activeStage,
      characterCategory,
      searchQuery,
      focusedCharacterId,
      rosterViewMode,
    ]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextUrl = buildShareUrl(window.location.href, currentShareState);
    if (nextUrl !== window.location.href) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [currentShareState]);

  const navigateToStage = (stageId: StageId) => {
    initialScrollPendingRef.current = false;
    setActiveStage(stageId);
    const el = document.getElementById(stageId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleShareArchive = async () => {
    const baseHref =
      typeof window !== 'undefined'
        ? window.location.href
        : 'http://localhost:3000/';
    const payload = buildSharePayload(
      baseHref,
      currentShareState,
      Object.keys(characterPhotos).length
    );
    return executeArchiveShare(payload);
  };

  const canEditCloud = Boolean(currentUser && currentUser.emailVerified);

  const handleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleSignOut = async () => {
    await signOutArchiveEditor();
  };

  const requireVerifiedEditor = (): User => {
    if (!currentUser) {
      throw new Error(
        'Please sign in with Google first to save or update shared photos.'
      );
    }
    if (!currentUser.emailVerified) {
      throw new Error(
        'Your Google account email must be verified to modify shared photos.'
      );
    }
    return currentUser;
  };

  const handleUploadCharacterPhoto = async (
    characterId: string,
    file: File,
    caption?: string
  ) => {
    const user = requireVerifiedEditor();
    if (!isValidArchiveSlotId(characterId)) {
      throw new Error('Invalid character portrait slot.');
    }
    const dataUrl = await processImageFileToDataUrl(file, 1200);
    try {
      await upsertArchivePhoto({
        slotId: characterId,
        dataUrl,
        fileName: file.name,
        caption,
        user,
      });
    } catch (err) {
      throw new Error(formatArchiveFirestoreErrorMessage(err));
    }

    const photoRecord: StoredCharacterPhoto = {
      characterId,
      dataUrl,
      caption,
      fileName: file.name,
      updatedAt: Date.now(),
    };
    await saveCharacterPhoto(photoRecord);
    setLocalCharacterPhotos((prev) => ({
      ...prev,
      [characterId]: photoRecord,
    }));
  };

  const handleRemoveCharacterPhoto = async (characterId: string) => {
    requireVerifiedEditor();
    if (!isValidArchiveSlotId(characterId)) {
      throw new Error('Invalid character portrait slot.');
    }
    try {
      if (cloudPhotos[characterId]) {
        await deleteArchivePhoto(characterId as CanonicalArchiveSlotId);
      }
    } catch (err) {
      throw new Error(formatArchiveFirestoreErrorMessage(err));
    }

    await removeCharacterPhoto(characterId);
    setLocalCharacterPhotos((prev) => {
      const next = { ...prev };
      delete next[characterId];
      return next;
    });
  };

  const handleUploadHeroPhoto = async (file: File) => {
    const user = requireVerifiedEditor();
    const dataUrl = await processImageFileToDataUrl(file, 1600);
    try {
      await upsertArchivePhoto({
        slotId: 'hero-cover',
        dataUrl,
        fileName: file.name,
        user,
      });
    } catch (err) {
      throw new Error(formatArchiveFirestoreErrorMessage(err));
    }

    const record: StoredHeroPhoto = {
      id: 'hero-cover',
      dataUrl,
      fileName: file.name,
      updatedAt: Date.now(),
    };
    await saveHeroPhoto(record);
    setLocalHeroPhoto(record);
  };

  const handleRemoveHeroPhoto = async () => {
    requireVerifiedEditor();
    try {
      if (cloudPhotos['hero-cover']) {
        await deleteArchivePhoto('hero-cover');
      }
    } catch (err) {
      throw new Error(formatArchiveFirestoreErrorMessage(err));
    }

    await removeHeroPhoto();
    setLocalHeroPhoto(null);
  };

  const handleUploadConclusionPhoto = async (file: File) => {
    const user = requireVerifiedEditor();
    const dataUrl = await processImageFileToDataUrl(file, 1600);
    try {
      await upsertArchivePhoto({
        slotId: 'conclusion-cover',
        dataUrl,
        fileName: file.name,
        user,
      });
    } catch (err) {
      throw new Error(formatArchiveFirestoreErrorMessage(err));
    }

    const record: StoredConclusionPhoto = {
      id: 'conclusion-cover',
      dataUrl,
      fileName: file.name,
      updatedAt: Date.now(),
    };
    await saveConclusionPhoto(record);
    setLocalConclusionPhoto(record);
  };

  const handleRemoveConclusionPhoto = async () => {
    requireVerifiedEditor();
    try {
      if (cloudPhotos['conclusion-cover']) {
        await deleteArchivePhoto('conclusion-cover');
      }
    } catch (err) {
      throw new Error(formatArchiveFirestoreErrorMessage(err));
    }

    await removeConclusionPhoto();
    setLocalConclusionPhoto(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#4A0B14] text-[#FAF5EE]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#FAF5EE] focus:text-[#4A0B14] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      <HeaderNav
        activeStage={activeStage}
        onNavigate={navigateToStage}
        onShare={handleShareArchive}
      />

      <ProcessNavigationRail
        activeStage={activeStage}
        onSelectStage={navigateToStage}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          uploadedCharacterCount={Object.keys(characterPhotos).length}
          heroPhoto={heroPhoto}
          canEditCloud={canEditCloud}
          onSignIn={handleSignIn}
          onUploadHeroPhoto={handleUploadHeroPhoto}
          onRemoveHeroPhoto={handleRemoveHeroPhoto}
          onNavigate={navigateToStage}
        />

        <AboutPlaySection onNavigate={navigateToStage} />

        <CharactersSection
          characterPhotos={characterPhotos}
          category={characterCategory}
          onCategoryChange={setCharacterCategory}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          focusedCharacterId={focusedCharacterId}
          onSelectCharacterChange={setFocusedCharacterId}
          canEditCloud={canEditCloud}
          editorName={currentUser?.displayName || currentUser?.email || undefined}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onUploadCharacterPhoto={handleUploadCharacterPhoto}
          onRemoveCharacterPhoto={handleRemoveCharacterPhoto}
          onInspectPhoto={(title, subtitle, imageUrl, caption) =>
            setSingleLightbox({ title, subtitle, imageUrl, caption })
          }
          onNavigate={navigateToStage}
        />

        <GroupMembersSection
          characterPhotos={characterPhotos}
          viewMode={rosterViewMode}
          onViewModeChange={setRosterViewMode}
          onNavigate={navigateToStage}
          onSelectCharacterForUpload={(characterId) =>
            setFocusedCharacterId(characterId)
          }
        />

        <StoryConclusionSection
          conclusionPhoto={conclusionPhoto}
          canEditCloud={canEditCloud}
          onSignIn={handleSignIn}
          onUploadConclusionPhoto={handleUploadConclusionPhoto}
          onRemoveConclusionPhoto={handleRemoveConclusionPhoto}
          onNavigate={navigateToStage}
        />
      </main>

      <footer className="bg-[#3B0810] border-t border-[#7C2230] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="font-serif text-xl font-semibold text-[#FAF5EE]">
              A Doll’s House
            </p>
            <p className="mt-1 text-xs text-[#E6CFD3]">
              Stage Production Archive · Henrik Ibsen · 10 Group Members
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#E6CFD3]"
          >
            {PRODUCTION_STAGES.map((stage) => (
              <a
                key={stage.id}
                href={`#${stage.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStage(stage.id);
                }}
                className="hover:text-[#F2C98A] transition-colors whitespace-nowrap"
              >
                {stage.shortLabel}
              </a>
            ))}
          </nav>
        </div>
      </footer>

      <LightboxModal
        item={singleLightbox}
        onClose={() => setSingleLightbox(null)}
      />
    </div>
  );
}
