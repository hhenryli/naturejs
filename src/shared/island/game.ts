import type { Island, GameState } from "./types";

export const DAYLIGHT = 15;
export const INVESTIGATE_COST = 1;

export function newGame(island: Island): GameState {
  const revealed = Array(island.islandNodes.length).fill(false);
  const campId = island.campId;
  
  revealed[campId] = true;

  const initialGame: GameState = {
    position: island.campId,
    daylight: island.daylight,
    maxDaylight: island.daylight,
    revealed: revealed,
    scouted: [],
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

// in game.ts, below move
function endIfDark(island: Island, next: GameState): GameState {
  if (next.daylight <= 0) {
    next.daylight = 0;                           
    if (next.position !== island.campId) next.satchel = []; 
    next.status = 'dayOver';
  }
  return next;
}

export function endDay(state: GameState): GameState {
  if (state.status === 'dayOver') return state;
  return {...state, status: 'dayOver'};
}

export function investigate(island: Island, state: GameState, target: number): GameState {
  if (state.status !== 'exploring') return state;
  if (!island.adjacency[state.position]?.includes(target)) return state;   // neighbors only
  if (state.revealed[target] || state.scouted.includes(target)) return state;   // already known
  if (state.daylight < INVESTIGATE_COST) return state;

  const next: GameState = {
    ...state,
    daylight: state.daylight - INVESTIGATE_COST,
    scouted: [...state.scouted, target],
    lastEvent: 'scouted',
  };
  return endIfDark(island, next);
}