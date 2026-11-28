import type { Content } from "./types";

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