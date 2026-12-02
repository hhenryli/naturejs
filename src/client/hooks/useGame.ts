import { useEffect, useState, useRef } from "react";
import type { GameStateResponse } from "../../shared/api";
import type { PublicState } from "../../shared/island/types";

export const useGame = () => {
  const [view, setView] = useState<PublicState | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [pendingTarget, setPendingTarget] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    async function loadGame() {
      try {
        const res = await fetch('/api/game');
        if (res.status === 401) {
          setError('login');
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: GameStateResponse = await res.json();
        if (data.type !== 'state') throw new Error('Unexpected response');
        
        setDate(data.date)
        setView(data.state);
      } catch(error) {
        console.error("Failed to load game", error);
      }
    }
    loadGame();
  }, [])

  async function handleMove(targetId: number) {
    if (busy.current) return;          // a move is already in flight
    busy.current = true;
    setPendingTarget(targetId);

    try {
      const res = await fetch('/api/game/move', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({target: targetId})
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: GameStateResponse  = await res.json();
      if (data.type !== 'state') throw new Error('Unexpected response');

      setView(data.state);
      console.log(
        'clicked', targetId,
        'landed', data.state.state.position,
        'camp', data.state.campId,
        'event', data.state.state.lastEvent,
        'satchel', data.state.state.satchel,
      );
    } catch(error) {
      console.error("Error saving move state", error);
    } finally {
      busy.current = false;
      setPendingTarget(null);
    }
  }

  async function handleInvestigate(targetId: number) {
    if (busy.current) return;
    busy.current = true;
    try {
      const res = await fetch('/api/game/investigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: targetId }),
      });
      const data: GameStateResponse = await res.json();
      if (data.type === 'state') setView(data.state);
    } catch (error) {
      console.error('Error investigating', error);
    } finally {
      busy.current = false;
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

  async function endDay() {
    try {
      const res = await fetch('/api/game/end', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'}
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
  
      const data: GameStateResponse  = await res.json();
      if (data.type !== 'state') throw new Error('Unexpected response');
      setView(data.state);
    } catch(error) {
    console.error("Error saving move state", error);
  }
  }

  return { view, date, error, pendingTarget, handleInvestigate, handleMove, resetGame, endDay };
}


