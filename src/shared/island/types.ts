
export type IslandNode = {
  id: number;
  x: number;
  y: number;
  row: number;
  col: number;
}

export type Edge = [number, number]

export type Island = {
  islandNodes: IslandNode[];
  adjacency: number[][]; 
  campId: number;
  contents: Content[]
}

export type Rarity = 
| "common"
| "uncommon"
| "rare"
| "legendary"

export type Content = 
| {kind: "empty"}
| {kind: "predator"}
| {kind: "creature"; rarity: Rarity}

export type Clue = {
  claws: number;
  track: Rarity | null;
}
