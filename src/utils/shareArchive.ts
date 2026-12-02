import {
  CAST_MEMBERS,
  CharacterCategory,
  PRODUCTION_STAGES,
  StageId,
} from './castData';

export interface ArchiveShareState {
  stage: StageId;
  category?: CharacterCategory;
  searchQuery?: string;
  characterId?: string;
  rosterView?: 'cards' | 'table';
}

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

export interface ShareEnvironment {
  share?: (data: SharePayload) => Promise<void>;
  writeClipboard?: (text: string) => Promise<void>;
}

export type ShareStatus = 'shared' | 'copied' | 'cancelled' | 'manual';

export interface ShareResult {
  status: ShareStatus;
  method: 'web-share' | 'clipboard' | 'manual';
  url: string;
}

const VALID_STAGE_IDS = new Set<StageId>(PRODUCTION_STAGES.map((s) => s.id));
const VALID_CATEGORIES = new Set<CharacterCategory>([
  'all',
  'household',
  'visitors',
  'children',
]);
const VALID_CHARACTER_IDS = new Set<string>(CAST_MEMBERS.map((m) => m.id));

function safeParseUrl(href: string): URL {
  try {
    return new URL(href);
  } catch {
    return new URL('http://localhost:3000/');
  }
}

export function buildShareUrl(baseHref: string, state: ArchiveShareState): string {
  const url = safeParseUrl(baseHref);
  const params = url.searchParams;

  params.delete('stage');
  params.delete('category');
  params.delete('q');
  params.delete('character');
  params.delete('roster');

  if (state.stage !== 'home') {
    params.set('stage', state.stage);
  }

  if (state.category && state.category !== 'all' && VALID_CATEGORIES.has(state.category)) {
    params.set('category', state.category);
  }

  const trimmedQuery = state.searchQuery?.trim() ?? '';
  if (trimmedQuery.length > 0) {
    params.set('q', trimmedQuery.slice(0, 100));
  }

  if (state.characterId && VALID_CHARACTER_IDS.has(state.characterId)) {
    params.set('character', state.characterId);
  }

  if (state.rosterView === 'table') {
    params.set('roster', 'table');
  }

  url.hash = state.stage !== 'home' ? `#${state.stage}` : '';
  return url.toString();
}

export function parseShareStateFromUrl(href: string): ArchiveShareState {
  const url = safeParseUrl(href);
  const params = url.searchParams;

  const stageParam = params.get('stage') as StageId | null;
  const hashStage = url.hash.replace(/^#/, '') as StageId;

  let stage: StageId = 'home';
  if (stageParam && VALID_STAGE_IDS.has(stageParam)) {
    stage = stageParam;
  } else if (hashStage && VALID_STAGE_IDS.has(hashStage)) {
    stage = hashStage;
  }

  const categoryParam = params.get('category') as CharacterCategory | null;
  const category: CharacterCategory =
    categoryParam && VALID_CATEGORIES.has(categoryParam) ? categoryParam : 'all';

  const searchQuery = (params.get('q') ?? '').trim().slice(0, 100);

  const characterParam = params.get('character') ?? undefined;
  const characterId =
    characterParam && VALID_CHARACTER_IDS.has(characterParam)
      ? characterParam
      : undefined;

  const rosterParam = params.get('roster');
  const rosterView: 'cards' | 'table' =
    rosterParam === 'table' ? 'table' : 'cards';

  return {
    stage,
    category,
    searchQuery,
    characterId,
    rosterView,
  };
}

export function buildSharePayload(
  baseHref: string,
  state: ArchiveShareState,
  uploadedCharacterCount = 0
): SharePayload {
  const stageInfo =
    PRODUCTION_STAGES.find((s) => s.id === state.stage) ?? PRODUCTION_STAGES[0];
  const url = buildShareUrl(baseHref, state);

  const title =
    state.stage === 'home'
      ? 'A Doll’s House — Stage Production Archive'
      : `A Doll’s House · ${stageInfo.shortLabel}`;

  const stateDetails: string[] = [`${stageInfo.step}. ${stageInfo.label}`];
  if (state.category && state.category !== 'all') {
    stateDetails.push(`filter: ${state.category}`);
  }
  if (state.searchQuery?.trim()) {
    stateDetails.push(`search: “${state.searchQuery.trim()}”`);
  }
  if (state.characterId) {
    const member = CAST_MEMBERS.find((m) => m.id === state.characterId);
    if (member) {
      stateDetails.push(`focus: ${member.characterName}`);
    }
  }
  if (state.rosterView === 'table') {
    stateDetails.push('roster table');
  }

  const customNote =
    uploadedCharacterCount > 0
      ? ` Includes ${uploadedCharacterCount} custom portrait slot${uploadedCharacterCount === 1 ? '' : 's'} on this device.`
      : '';

  const text = `Explore our 10-member stage production archive of Henrik Ibsen’s A Doll’s House (${stateDetails.join(' · ')}).${customNote}`;

  return { title, text, url };
}

export async function executeArchiveShare(
  payload: SharePayload,
  env?: ShareEnvironment
): Promise<ShareResult> {
  const resolvedEnv: ShareEnvironment = env ?? {
    share:
      typeof navigator !== 'undefined' && typeof navigator.share === 'function'
        ? (data) => navigator.share(data)
        : undefined,
    writeClipboard:
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
        ? (text) => navigator.clipboard.writeText(text)
        : undefined,
  };

  if (resolvedEnv.share) {
    try {
      await resolvedEnv.share(payload);
      return {
        status: 'shared',
        method: 'web-share',
        url: payload.url,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === 'AbortError'
      ) {
        return {
          status: 'cancelled',
          method: 'web-share',
          url: payload.url,
        };
      }
      // Fall through to clipboard fallback when Web Share is blocked or unsupported in frame
    }
  }

  if (resolvedEnv.writeClipboard) {
    try {
      await resolvedEnv.writeClipboard(payload.url);
      return {
        status: 'copied',
        method: 'clipboard',
        url: payload.url,
      };
    } catch {
      // Fall through to manual copy fallback
    }
  }

  return {
    status: 'manual',
    method: 'manual',
    url: payload.url,
  };
}
