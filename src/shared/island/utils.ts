import { COMMON_COUNT, LEGENDARY_COUNT, RARE_COUNT, UNCOMMON_COUNT } from "./generate";
import type { Island, Content, Rarity, GameState, PublicState } from "./types";

export function lookFor(content: Content) {
  switch(content.kind) {
    case 'empty': 
      return 'empty';
    case 'creature':
      switch (content.rarity) {
        case 'legendary':
          return 'legendary';
        case 'rare':
          return 'rare';
        case 'uncommon':
          return 'uncommon';
        case 'common':
          return 'common';
        default:
          return 'empty';
      }
    case 'predator':
      return 'predator';
  }
}

export function rarityOf(contents: (Content | null)[], id: number): Rarity {
  let rarity: Rarity = 'common';

  if (contents) {
    const content = contents[id];
    rarity = content?.kind === 'creature' ? content.rarity : 'common';
  } 

  return rarity;
}

export const RARITY_RANK: Record<Rarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  legendary: 4,
};

export const RARITY_SCORE: Record<Rarity, number> = {
  common: 1,
  uncommon: 3,
  rare: 8,
  legendary: 20,
};

export const TOTALS: Record<Rarity, number> = {
  'common': COMMON_COUNT,
  'uncommon': UNCOMMON_COUNT,
  'rare': RARE_COUNT,
  'legendary': LEGENDARY_COUNT
}


export function toPublicView(island: Island, state: GameState) {
  let publicState: PublicState;

  if (state.status === 'dayOver') {
    publicState = {
      islandNodes: island.islandNodes,
      adjacency: island.adjacency,
      campId: island.campId,
      state: state,
      totals: TOTALS,
      contents: island.contents,
      clues: island.clues,
    }
    return publicState;
  }

  const known = (id: number) => state.revealed[id] || state.scouted.includes(id);
  const revealedContents = island.contents.map((c, id) => (known(id) ? c : null));
  const revealedClues = island.clues.map((c, id) => (state.revealed[id] ? c : null));
  
  publicState = {
    islandNodes: island.islandNodes,
    adjacency: island.adjacency,
    campId: island.campId,
    state: state,
    totals: TOTALS,
    contents: revealedContents,
    clues: revealedClues,
  }

  return publicState;
}