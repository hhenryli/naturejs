import { useEffect, useState } from "react";

import type { Content } from "../../shared/island/types";
import type { LeaderboardResponse } from "../../shared/api";

export default function ResultCard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(null);
  const score = leaderboard?.score;

  useEffect(() => {
    async function getLeaderboard() {
      try {
        const res = await fetch('/api/game/leaderboard');
        if (!res.ok) throw new Error(`HTTP: ${res.status}`);
  
        const data: LeaderboardResponse = await res.json();
        if (data.type !== 'leaderboard') throw new Error('Unexpected response type');
  
        setLeaderboard(data);
      } catch(error) {
        console.error("Error fetching leaderboard data", error);
      }
    }
    getLeaderboard();
  }, [])

  if (!leaderboard) return <div>Leaderboard loading...</div>

  return (
    <div className="result-modal">
      <div className="result-card">
        <p className="result-eyebrow">Field notes · end of day</p>
        <h1 className="result-title">The light is gone</h1>

        <div className="result-score">
          <span className="result-score-number">{score}</span>
          <span className="result-score-label">points banked</span>
        </div>

        {leaderboard.percentile !== null && (
          <p className="result-percentile">
            You beat <strong>{leaderboard.percentile}%</strong> of naturalists today
          </p>
        )}

        <ol className="result-board">
          {leaderboard.top.map((row, i) => (
            <li
              key={row.member}
              className={row.member === leaderboard.username ? 'is-you' : ''}
            >
              <span className="board-place">{i + 1}</span>
              <span className="board-name">u/{row.member}</span>
              <span className="board-score">{row.score}</span>
            </li>
          ))}
        </ol>

        <p className="result-footer">A new island appears tomorrow.</p>
      </div>
    </div>
  )
}