import { context, redis } from '@devvit/web/server';
import type { GameState, Island } from '../../shared/island/types';
import { newGame } from '../../shared/island/game';

export function todayDate(): string {
  return new Date()?.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}

export function getDate(): string {
  const postData = context.postData?.date || todayDate()
  const date = typeof postData === 'string'
                ? postData
                : todayDate()

  return date;
}

export async function loadGame(date: string, userId: string, island: Island): Promise<GameState> {
  const key = `game:${date}:${userId}`;
  const value = await redis.get(key);

  let state: GameState;

  if (value) {
    state = JSON.parse(value);
  } else {
    state = newGame(island);
    await redis.set(key, JSON.stringify(state));
  }

  return state;
}

export async function saveGame(date: string, userId: string, state: GameState): Promise<void> {
  const key = `game:${date}:${userId}`;
  const stateString = JSON.stringify(state);
  await redis.set(key, stateString);
}

export async function resetGame(date: string, userId: string): Promise<void> {
  const key = `game:${date}:${userId}`;
  await redis.del(key);
}