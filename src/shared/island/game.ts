import type { Island, GameState } from "./types";

export const DAYLIGHT = 15;

export function newGame(island: Island): GameState {
  const revealed = Array(island.islandNodes.length).fill(false);
  const campId = island.campId;
  
  revealed[campId] = true;

  const initialGame: GameState = {
    position: island.campId,
    daylight: DAYLIGHT,
    revealed: revealed,
    satchel: [],
    banked: [],
    status: 'exploring',
    lastEvent: null
  }

  return initialGame;
}

export function move(island: Island, state: GameState, target: number): GameState {
  const targetContent = island.contents[target]?.kind;
  const campId = island.campId;

  const next: GameState = {...state};
  next.lastEvent = null;

  if (
    // not enough daylight
    next.status === 'dayOver' ||
    // not a neighbor
    island.adjacency[next.position]?.includes(target) != true
  ) return next;

  next.daylight -= 1;
  next.position = target;
  const copy = [...next.revealed]
  copy[target] = true;
  next.revealed = copy;

  if (targetContent === 'predator') {
    next.satchel = [];
    next.position = campId;
    next.lastEvent = 'caught';
  }

  else if (targetContent === 'creature' && !next.satchel.includes(target) && !next.banked.includes(target)) {
    next.satchel = [...next.satchel, target];
    next.lastEvent = 'found';
  }

  else if (target === campId) {
    next.banked = [...next.banked, ...next.satchel];
    next.satchel = [];
    next.lastEvent = 'banked';
  }

  if (next.daylight === 0) {
    next.satchel = [];
    next.status = 'dayOver';
  }

  return next;
}