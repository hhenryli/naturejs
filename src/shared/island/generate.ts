import { hashDate, mulberry32, randInt, shuffle } from "./random";
import type { Content, Edge, Island, IslandNode, Clue, Rarity } from "./types";
import { UnionFind } from "./unionFind";
import { RARITY_RANK } from "./utils";

export const ROWS = 9;
export const COLS = 9;
export const CELL = 100;
const CENTER_ROW = (ROWS - 1) / 2;
const CENTER_COL = (COLS - 1) / 2;
const CAMP_ROW = (ROWS - 1) / 2;
const CAMP_COL = (COLS - 1) / 2;
const MIN_NODES = 48;
const MAX_NODES = 62;
const LEFTOVER_CHANCE = 0.45;
const MIN_LOOPS = 8;
const DIAG_CHANCE = 0.3;

  // creature and predator rules
export const PREDATOR_COUNT = 5;
const PREDATOR_MIN_DEPTH = 3;

export const COMMON_COUNT = 9;
export const UNCOMMON_COUNT = 6;
export const RARE_COUNT = 3;
export const LEGENDARY_COUNT = 1;

const COMMON_BAND:   [number, number] = [0.25, 0.55];
const UNCOMMON_BAND: [number, number] = [0.45, 0.8];
const RARE_BAND:     [number, number] = [0.7, 1];


export function candidateEdges(rng: () => number, campId: number, nodes: IslandNode[]): Edge[] {
  const edges: Edge[] = [];

  function addEdge(r1: number, c1: number, r2: number, c2: number) {
    const nodeOne = graph[r1]![c1];
    const nodeTwo = graph[r2]![c2];
    if (nodeOne != null && nodeTwo != null)
      edges.push([nodeOne, nodeTwo])
  }

  const graph: (number | null)[][] = [];

  for (let row = 0; row < ROWS; row++) {
    graph.push(Array(COLS).fill(null));
  }

  for (const node of nodes) {
    graph[node.row]![node.col] = node.id;
  }

  for (const node of nodes) {
    const row = node.row;
    const col = node.col;

    if (col + 1 < COLS && graph[row]![col + 1] !== null) {
      const rightId = graph[row]![col + 1]!
      edges.push([node.id, rightId])
    }

    if (row + 1 < ROWS && graph[row + 1]![col] !== null) {
      const downId = graph[row + 1]![col]!
      edges.push([node.id, downId])
    }
  }

  // for (let i = 0; i < ROWS - 1; i++) {
  //   for (let j = 0; j < COLS - 1; j++) {
  //     if (i + 1 === CAMP_ROW && j === CAMP_COL - 1)
  //       addEdge(i, j, i + 1, j + 1);
  //     else if (i + 1 === CAMP_ROW && j === CAMP_COL)
  //       addEdge(i, j + 1, i + 1, j);
  //     else if (rng() < DIAG_CHANCE) {
  //       if (rng() > 0.5)
  //         addEdge(i, j, i + 1, j + 1);
  //       else
  //         addEdge(i, j + 1, i + 1, j);
  //     }
  //   }
  // }

  return edges;
}

export function generateNodes(rng: () => number): IslandNode[] {
  const maxDistance = Math.hypot(CENTER_ROW, CENTER_COL);
  const result: IslandNode[] = [];
  let counter = 0;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {

      const distanceFromCenter = Math.sqrt(( (row - CENTER_ROW)**2 + (col - CENTER_COL)**2 ));
      const normDistance = distanceFromCenter / maxDistance; 
      const keepChance = 1.1 - normDistance ** 2;

      const offsetX = 60 * rng() - 30;
      const offsetY = 60 * rng() - 30;

      const node: IslandNode = {
        id: counter,
        x: col * CELL + CELL / 2 + offsetX,
        y: row * CELL  + CELL / 2 + offsetY,
        row: row,
        col: col
      }
      
      if (rng() < keepChance || row === CAMP_ROW && col === CAMP_COL) {
        counter++;
        result.push(node);
      }
    }
  }

  return result;
}

export function chooseEdges(rng: () => number, campId: number, nodeCount: number, candidates: Edge[]): {chosen: Edge[], connected: boolean} {
  const shuffled = shuffle(rng, candidates);

  const campEdges = shuffled.filter((edge) => edge[0] === campId || edge[1] === campId);
  const otherEdges = shuffled.filter((edge) => edge[0] !== campId && edge[1] !== campId);

  const orderedEdges = [...campEdges, ...otherEdges];

  const unionFind = new UnionFind(nodeCount);
  
  const chosen: Edge[] = [];
  const leftovers: Edge[] = [];

  for (const edge of orderedEdges) {
    const thisNode = edge[0];
    const otherNode = edge[1];
    if ( unionFind.find(thisNode) !== unionFind.find(otherNode) ) {
      unionFind.union(thisNode, otherNode);
      chosen.push(edge);
    }
    else {
      leftovers.push(edge);
    }
  }

  const connected = nodeCount - 1 === chosen.length;

  for (const leftover of leftovers) {
    if (rng() < LEFTOVER_CHANCE) {
      chosen.push(leftover);
    }
  }

  return { chosen: chosen, connected: connected } ;
}

export function generateIsland(date: string): Island {
  const rng: () => number = mulberry32(hashDate(date));

  for (let i = 0; i < 100; i++) {
    const islandNodes: IslandNode[] = keepCampComponent(generateNodes(rng));
    const length: number = islandNodes.length;
    const campId: number = islandNodes.find((node) => node.col == CAMP_COL && node.row == CAMP_ROW)!.id;

    if (length < MIN_NODES || length > MAX_NODES) continue;

    const edges: Edge[] = candidateEdges(rng, campId, islandNodes);
    const {chosen, connected} = chooseEdges(rng, campId, islandNodes.length, edges);

    if (chosen.length - (length - 1) < MIN_LOOPS) continue;
    if (!connected) continue;
    
    const adjacency: number[][] = Array.from({length: length}, () => []);

    // adjacencey looks like [ [], [], [] ]
    // each index is the node, so we loop through edges and if edge is say [0, 1]
    // then adjacency[0] is the first [], and we want to push 1
    // adjacency[0].push(1)
    for (const edge of chosen) {
      const first = edge[0];
      const other = edge[1];

      adjacency[first]!.push(other);
      adjacency[other]!.push(first);
    }

    let count = 0;
    for (const neighbor of adjacency[campId]!) {
      if (adjacency[neighbor]?.length! >= 2) count += 1;
    }

    if (count < 2) continue;

    const contents = placeContents(rng, adjacency, campId);
    if (contents === null) continue;


    const clues = computeClues(adjacency, contents);

    const depths = bfsDepth(adjacency, campId);
    const farthest = Math.max(...depths);
    const daylight = 2 * farthest + 12;
    console.log(daylight);
    return { islandNodes, adjacency, campId, contents, clues, daylight };
  }

  throw new Error(`Island could not be generated for ${date}`);
  
}

export function bfsDepth(adjacency: number[][], campId: number): number[] {
  const queue: number[] = [campId];
  const depth: number[] = [];
  depth[campId] = 0;

  while (queue.length > 0) {
    const node: number = queue.shift()!;
    
    for (const neighbor of adjacency[node]!) {
      if (depth[neighbor] === undefined) {
        depth[neighbor] = depth[node]! + 1;
        queue.push(neighbor);
      }
    }
  }

  return depth;
}

export function isSafelyReachable(adjacency: number[][], contents: Content[], campId: number, targetId: number): boolean {
  const queue: number[] = [campId];
  const visited: boolean[] = [];
  visited[campId] = true;

  while (queue.length > 0) {
    const node: number = queue.shift()!;

    for (const neighbor of adjacency[node]!) {
      const isPredator = contents[neighbor]?.kind === 'predator';

      if (!isPredator && !visited[neighbor]) {
        queue.push(neighbor);
        visited[neighbor] = true;
      }
    }
  }

  return visited[targetId] === true;
}

export function countSafelyReachable(adjacency: number[][], contents: Content[], campId: number): number {
  const queue: number[] = [campId];
  const visited: boolean[] = [];
  visited[campId] = true;
  let count = 1;

  while (queue.length > 0) {
    const nodeId: number = queue.shift()!;

    for (const neighbor of adjacency[nodeId]!) {
      const isPredator = contents[neighbor]?.kind === 'predator';

      if (!isPredator && !visited[neighbor]) {
        queue.push(neighbor);
        visited[neighbor] = true;
        count += 1;
      }
    }
  }
  return count;
}

// keeps only nodes connected to camp through grid neighbors, then renumbers ids
function keepCampComponent(nodes: IslandNode[]): IslandNode[] {
  const at = new Map<string, IslandNode>();
  for (const n of nodes) at.set(`${n.row},${n.col}`, n);

  const camp = at.get(`${CAMP_ROW},${CAMP_COL}`)!;
  const seen = new Set<IslandNode>([camp]);
  const queue = [camp];

  while (queue.length > 0) {
    const n = queue.shift()!;
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) {
      const next = at.get(`${n.row + dr},${n.col + dc}`);
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }

  return nodes.filter((n) => seen.has(n)).map((n, i) => ({ ...n, id: i }));
}

export function placeContents(rng: () => number, adjacency: number[][], campId: number): Content[] | null {
  const depths = bfsDepth(adjacency, campId);
  const farthestDepth = Math.max(...depths);
  const nodeCount = adjacency.length;
  const ids = depths.map((_, i) => i);
  const contents: Content[] = Array.from({length: nodeCount}, () => {return {kind: 'empty'}});

  const band = (lo: number, hi: number) =>     // node ids whose depth is in [lo*far, hi*far]
    ids.filter((id) => 
                depths[id]! >= Math.max(2, Math.ceil(lo * farthestDepth)) && 
                depths[id]! <= Math.floor(hi * farthestDepth));
  
  const allowedPredators: number[] = [];
  const allowedLegendaries: number[] = [];
  const allowedRares: number[] = [];
  const allowedUncommons: number[] = [];
  const allowedCommons: number[] = [];

  // PREDATORS
  
  for (let i = 0; i < nodeCount; i++) {
    if (depths[i]! >= PREDATOR_MIN_DEPTH) {
      allowedPredators.push(i);
    }
  }

  const predators = shuffle(rng, allowedPredators).slice(0, PREDATOR_COUNT);
  for (const predator of predators) {
    contents[predator] = {kind : 'predator'}
  }

  if (countSafelyReachable(adjacency, contents, campId) < adjacency.length - PREDATOR_COUNT) return null;

  // LEGENDARIES
  for (let i = 0; i < nodeCount; i++) {
    if (// currently an empty node
        contents[i]?.kind === 'empty' && 
        // at a far enough depth (max depth - 1)
        depths[i]! >= farthestDepth - 1 && 
        // at least one neighbor is a predator
        adjacency[i]?.some((neighbor) => contents[neighbor]!.kind === 'predator') &&

        isSafelyReachable(adjacency, contents, campId, i)) {
      allowedLegendaries.push(i);
    }
  }
  if (allowedLegendaries.length === 0) return null;

  const legendaries = shuffle(rng, allowedLegendaries). slice(0, LEGENDARY_COUNT);
  for (const legendary of legendaries) {
    contents[legendary] = {kind : 'creature', rarity: 'legendary'}
  }

  // RARE
  for (let i = 0; i < nodeCount; i++) {
    if (contents[i]?.kind === 'empty' && 
        band(...RARE_BAND).includes(i) && 
        adjacency[i]?.some((neighbor) => adjacency[neighbor]?.some((innerNeighbor) => contents[innerNeighbor]!.kind === 'predator'))) {
      allowedRares.push(i);
    }
  }

  const rares = shuffle(rng, allowedRares). slice(0, RARE_COUNT);
  for (const rare of rares) {
    contents[rare] = {kind : 'creature', rarity: 'rare'}
  }
  // UNCOMMON
  for (let i = 0; i < nodeCount; i++) {
    if (contents[i]?.kind === 'empty' &&
        band(...UNCOMMON_BAND).includes(i)) {
      allowedUncommons.push(i);
    }
  }

  const uncommons = shuffle(rng, allowedUncommons).slice(0, UNCOMMON_COUNT);
  for (const uncommon of uncommons) {
    contents[uncommon] = { kind: 'creature', rarity: 'uncommon' };
  }

  // COMMON
  for (let i = 0; i < nodeCount; i++) {
    if (contents[i]?.kind === 'empty' &&
        band(...COMMON_BAND).includes(i)) {
      allowedCommons.push(i);
    }
  }

  const commons = shuffle(rng, allowedCommons).slice(0, COMMON_COUNT);
  for (const common of commons) {
    contents[common] = { kind: 'creature', rarity: 'common' };
  }


  return contents;
}

export function computeClues(adjacency: number[][], content: Content[]): Clue[] {
  const clues: Clue[] = [];

  for (let i = 0; i < adjacency.length; i++) {
    let track: Rarity | null = null;
    let claws = 0;

    for (const neighbor of adjacency[i]!) {
      const neighborContent = content[neighbor];

      if (neighborContent?.kind === 'creature') {
        const rarity = neighborContent.rarity;
        if (track === null || RARITY_RANK[rarity] > RARITY_RANK[track]) {
          track = rarity;
        }
      }

      if (neighborContent?.kind === 'predator') {
        claws += 1
      }
    }

    clues[i] = {claws, track};
  }

  return clues;
}