import type { Island, Content, Rarity } from "./types";

export function colorFor(content: Content) {
  switch(content.kind) {
    case 'empty': 
      return 'white';
    case 'creature':
      switch (content.rarity) {
        case 'legendary':
          return 'yellow';
        case 'rare':
          return 'purple';
        case 'uncommon':
          return 'blue';
        case 'common':
          return 'gray';
        default:
          return 'white';
      }
    case 'predator':
      return 'red';
  }
}

export function rarityOf(island: Island, id: number): string {
  const content = island.contents[id]!;
  return content.kind === 'creature' ? content.rarity : '?';
}

export const RARITY_RANK: Record<Rarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  legendary: 4,
};