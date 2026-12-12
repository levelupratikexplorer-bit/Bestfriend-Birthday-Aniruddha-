import { birthdayConfig } from "../data/birthdayConfig";

export interface PhotoItem {
  id?: string;
  slot?: string;
  src: string;
  mediaType?: string;
  mutedByDefault?: boolean;
  hasAudio?: boolean;
  afterParagraph?: number;
  caption?: string;
  date?: string;
  location?: string;
  privateNote?: string;
  objectPosition?: string;
  tone?: string;
  fit?: string;
}

export function getToneFilter(tone?: string): string {
  switch (tone) {
    case "warm":
      return "contrast-[1.03] saturate-[1.04] sepia-[0.06]";
    case "amber":
      return "contrast-[1.05] brightness-[0.96] sepia-[0.09]";
    case "midnight":
      return "contrast-[1.06] brightness-[0.94] saturate-[0.92]";
    case "moon":
      return "contrast-[1.02] brightness-[0.95] saturate-[0.9]";
    case "cool":
      return "contrast-[1.04] brightness-[0.95] saturate-[0.95]";
    default:
      return "contrast-[1.03]";
  }
}

export function getStoryPhotos() {
  const all: PhotoItem[] = birthdayConfig.photos || [];
  if (all.length === 0) {
    return {
      opening: null,
      drift: [] as PhotoItem[],
      deck: [] as PhotoItem[],
      interlude: null,
      interludes: [] as PhotoItem[],
      portrait: null,
      portraits: [] as PhotoItem[],
      letter: [] as PhotoItem[],
      montage: [] as PhotoItem[],
    };
  }

  const bySlot = (slot: string) => all.filter((p) => p.slot === slot);

  const opening = bySlot("opening")[0] || all[0];
  const drift = bySlot("drift").length > 0 ? bySlot("drift").slice(0, 6) : all.slice(1, 4);
  const deckRaw = bySlot("deck");
  const deck =
    deckRaw.length > 0
      ? deckRaw.slice(0, 10)
      : all.slice(Math.min(1, all.length - 1), Math.min(9, all.length));
  const interludeList = bySlot("interlude");
  const interlude = interludeList[0] || all[Math.min(4, all.length - 1)];
  const interludes = interludeList.length > 0 ? interludeList : interlude ? [interlude] : [];
  const portraitList = bySlot("portrait");
  const portrait = portraitList[0] || all[Math.min(5, all.length - 1)];
  const portraits = portraitList.length > 0 ? portraitList : portrait ? [portrait] : [];
  const letter = bySlot("letter").length > 0 ? bySlot("letter").slice(0, 3) : all.slice(0, 2);

  // Build closing montage of 5–7 distinct frames ending on portrait/opening
  const montagePool: PhotoItem[] = [];
  const seenSrc = new Set<string>();
  const addUnique = (item?: PhotoItem | null) => {
    if (!item || item.mediaType === "video") return;
    if (!seenSrc.has(item.src) || montagePool.length < 5) {
      seenSrc.add(item.src);
      montagePool.push(item);
    }
  };
  drift.forEach(addUnique);
  deck.slice(0, 3).forEach(addUnique);
  addUnique(interlude);
  portraits.forEach(addUnique);
  addUnique(opening);

  const montage = montagePool.slice(0, 7);

  return {
    opening,
    drift,
    deck,
    interlude,
    interludes,
    portrait,
    portraits,
    letter,
    montage,
  };
}
