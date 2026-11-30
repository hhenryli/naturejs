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

export function toPublicView(island: Island, state: GameState) {

  const revealedContents = island.contents.map((content, id) => state.revealed[id] ? content : null);
  const revealedClues = island.clues.map((clue, id) => state.revealed[id] ? clue : null);

  const publicState: PublicState = {
    islandNodes: island.islandNodes,
    adjacency: island.adjacency,
    campId: island.campId,
    state: state,
    contents: revealedContents,
    clues: revealedClues,
  }

  return publicState;
}