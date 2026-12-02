import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import { generateIsland} from '../../shared/island/generate';
import { loadGame, saveGame, resetGame } from './gameStore';
import { investigate } from '../../shared/island/game';
import { getLeaderboard, getScore, saveScore } from './leaderboard';

import {
  type GameStateResponse,
  type LeaderboardResponse,
  type DecrementResponse,
  type IncrementResponse,
  type InitResponse,
} from '../../shared/api';
import { toPublicView } from '../../shared/island/utils';
import { getDate } from './gameStore';
import { endDay, move } from '../../shared/island/game';
import { GameState } from '../../shared/island/types';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.get('/game', async (c) => {
  const date = getDate();
  const { userId } = context;

  if (!userId) {
    console.error("API Game Error: User ID not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id is required but missing from context"
      },
      401
    );
  }

  const island = generateIsland(date);
  const state = await loadGame(date, userId, island);

  return c.json<GameStateResponse> ({
    type: 'state',
    userId: userId,
    date: date,
    state: toPublicView(island, state)
  });
})

api.post('/game/move', async(c) => {
  const body = await c.req.json();
  const { userId, username } = context;

  if (!username) {
    console.error("API Game Error: User ID not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id is required but missing from context"
      },
      400
    );
  }

  if (!userId) {
    console.error("API Game Error: User ID not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id is required but missing from context"
      },
      400
    );
  }

  if (typeof body.target !== 'number') {
    return c.json<ErrorResponse> (
      {
        status: 'error',
        message: 'API Post Error: target not valid'
      },
      400
    );
  }

  try {
    const target = body.target;
    const date = getDate();
    const island = generateIsland(date);
  
    const currState = await loadGame(date, userId, island);
    const next = move(island, currState, target);
    console.log('from', currState.position, 'to', target, 'camp', island.campId,
    'landed', next.position, 'event', next.lastEvent);
    await saveGame(date, userId, next);


    if (next.status === 'dayOver' && currState.status !== 'dayOver') {
      const score = getScore({ banked: next.banked, contents: island.contents }) * 100 + next.daylight;
      await saveScore(getDate(), username, score)
    }

    return c.json<GameStateResponse> ({
      type: 'state',
      userId: userId,
      date: date,
      state: toPublicView(island, next)
    });
  } catch(error) {
    console.error("API Post Error: Could not save state", error);
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Error saving state',
      },
      500
    );
  }
})

api.post('/game/reset', async(c) => {
  const { userId } = context;
  const { username } = context;

  if (!userId) {
    console.error("API Game Error: User id not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id not found"
      },
      400
    );
  }

  if (username !== 'benryyhenry') {
    console.error("API Game Error: User not valid");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user not valid"
      },
      403
    );
  }

  try {
    const date = getDate();
    const island = generateIsland(date);
  
    await resetGame(date, userId);
    const newGameState = await loadGame(date, userId, island);

    return c.json<GameStateResponse> ({
      type: 'state',
      userId: userId,
      date: date,
      state: toPublicView(island, newGameState)
    });
  } catch(error) {
    console.error("API Post Error: Could not reset state", error);
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Error resetting state',
      },
      500
    );
  }
})

api.post('/game/investigate', async (c) => {
  const { target } = await c.req.json();
  const { userId, username } = context;

  if (!userId) {
    console.error("API Game Error: User ID not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id is required but missing from context"
      },
      400
    );
  }

  if (!username) {
    console.error("API Game Error: Username not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "username not found"
      },
      403
    );
  }

  if (typeof target !== 'number') {
    return c.json<ErrorResponse>({ status: 'error', message: 'target not valid' }, 400);
  }
  
  // same userId/username checks as /game/move
  const date = getDate();
  const island = generateIsland(date);
  const state = await loadGame(date, userId, island);
  const next = investigate(island, state, target);
  await saveGame(date, userId, next);

  if (next.status === 'dayOver' && state.status !== 'dayOver') {
    const score = getScore({ banked: next.banked, contents: island.contents }) * 100 + next.daylight;
    await saveScore(date, username, score);
  }
  return c.json<GameStateResponse>({ type: 'state', userId, date, state: toPublicView(island, next) });
});


api.post('/game/end', async(c) => {
  const { userId, username } = context;

  if (!userId) {
    console.error("API Game Error: User id not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id not found"
      },
      400
    );
  }

  if (!username) {
    console.error("API Game Error: Username not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "username not found"
      },
      400
    );
  }

  const date = getDate();
  const island = generateIsland(date);
  const state: GameState = await loadGame(date, userId, island);

  if (state.status === 'dayOver') return c.json<GameStateResponse>({
    type: 'state',
    userId: userId,
    date: date,
    state: toPublicView(island, state),
  })

  if (state.position !== island.campId) {
    return c.json<ErrorResponse>({
      status: 'error',
      message: 'Not at camp'
    },
    400
    );
  }

  const endedState = endDay(state);
  await saveGame(date, userId, endedState);
  await saveScore(date, username, getScore( {banked: endedState.banked, contents: island.contents}));

  return c.json<GameStateResponse>({
    type: 'state',
    userId: userId,
    date: date,
    state: toPublicView(island, endedState),
  })
})

api.get('/game/leaderboard', async(c) => {
  const { username } = context;

  if (!username) {
    console.error("API Game Error: User ID not found");
    return c.json<ErrorResponse>(
      {
        status: "error",
        message: "user id is required but missing from context"
      },
      400
    );
  }

  try {
    const date = getDate();
    const {totalPlayers, rank, score, top} = await getLeaderboard(date, username);
    let percentile: number | null;
    let bottomUpRank: number | null;

    if (totalPlayers === 1) percentile = 1;
    if (rank === undefined) {
      bottomUpRank = null;
      percentile = null;
    } else {
      percentile = Math.round(rank / (totalPlayers - 1) * 100);
      bottomUpRank = totalPlayers - rank;
    }

    return c.json<LeaderboardResponse>({
      type: 'leaderboard',
      username: username,
      score: score ?? null,
      totalPlayers: totalPlayers,
      rank: bottomUpRank ?? null,
      percentile: percentile,
      top: top
    });
  } catch(error) {
    console.log("made it here");
    console.error("API Get error: could not get leaderboard", error);
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Error getting leaderboard stats',
      },
      500
    );
  }
})

