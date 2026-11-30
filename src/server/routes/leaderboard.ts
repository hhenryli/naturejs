import { redis } from "@devvit/web/server";
import { Content } from "../../shared/island/types";
import { rarityOf, RARITY_SCORE } from "../../shared/island/utils";

export function getScore({ banked, contents }: {banked: number[], contents: (Content | null)[]}) {
  let score = 0;

  for (const item of banked) {
    const rarity = rarityOf(contents, item);

    score += RARITY_SCORE[rarity];
  }
  return score;
}

export async function saveScore(date: string, username: string, score: number) {
  const key = `board:${date}`;

  await redis.zAdd(key, {member: username, score});
}

export async function getLeaderboard(date: string, username: string): Promise<{totalPlayers: number, rank: number | undefined, score: number | undefined, top: {member: string, score: number}[]}> {
  const key = `board:${date}`;
  const totalPlayers = await redis.zCard(key);
  const rank = await redis.zRank(key, username);
  const score = await redis.zScore(key, username);
  const top = await redis.zRange(key, 0, 5, { by: 'rank', reverse: true });

  return { totalPlayers, rank, score, top}
}