import { useEffect, useState } from "react";
import type { GameStateResponse } from "../../shared/api";
import type { PublicState } from "../../shared/island/types";

export const useGame = () => {
  const [view, setView] = useState<PublicState | null>(null);
  const [pendingTarget, setPendingTarget] = useState<number | null>(null);

  useEffect(() => {
    async function loadGame() {
      try {
        const res = await fetch('/api/game');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: GameStateResponse = await res.json();
        if (data.type !== 'state') throw new Error('Unexpected response');
        
        setView(data.state);
      } catch(error) {
        console.error("Failed to load game", error);
      }
    }
    loadGame();
  }, [])

  async function handleMove(targetId: number) {
    try {
      setPendingTarget(targetId);
      const res = await fetch('/api/game/move', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({target: targetId})
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: GameStateResponse  = await res.json();
      if (data.type !== 'state') throw new Error('Unexpected response');

      setView(data.state);
      setPendingTarget(null);
    } catch(error) {
      setPendingTarget(null);
      console.error("Error saving move state", error);
    }
  }


  async function resetGame() {
    try {
      const res = await fetch('/api/game/reset', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'}
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: GameStateResponse  = await res.json();
      if (data.type !== 'state') throw new Error('Unexpected response');
      
      setView(data.state);
    } catch(error) {
      console.error("Error saving move state", error);
    }
  }

  return { view, pendingTarget, handleMove, resetGame };
}


