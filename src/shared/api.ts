import { PublicState } from "./island/types";

export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type GameStateResponse = {
  type: 'state';
  userId: string;
  date: string;
  state: PublicState;
}

export type LeaderboardResponse = {
  type: 'leaderboard';
  username: string;
  score: number | null;
  totalPlayers: number;
  rank: number | null;
  percentile: number | null;
  top: {member: string, score: number}[];
}