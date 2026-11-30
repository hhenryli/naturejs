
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
  contents: Content[];
  clues: Clue[];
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
  claws?: number;
  track: Rarity | null;
}

export type GameState = {
  position: number;        // node you're standing on
  daylight: number;        // steps left
  revealed: boolean[];     // revealed[id] = visited at some point today
  satchel: number[];       // node ids of creatures carried, not yet safe
  banked: number[];        // node ids of creatures brought back to camp
  status: 'exploring' | 'dayOver';
  lastEvent: 'found' | 'caught' | 'banked' | null;  // for showing a message
};

export type PublicState = {
  islandNodes: IslandNode[];
  adjacency: number[][]; 
  campId: number;
  state: GameState
  contents: (Content | null)[];
  clues: (Clue | null)[];
}