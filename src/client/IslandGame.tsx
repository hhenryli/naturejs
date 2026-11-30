import { useState } from 'react';
import { useGame } from './hooks/useGame';
import IslandMap from './components/IslandMap';
import JournalHeader from './components/JournalHeader';
import JournalFooter from './components/JournalFooter';
import DebugPanel from './components/DebugPanel';
import ResultCard from './components/ResultCard';

export default function IslandGame() {
  const { view, pendingTarget, handleMove, resetGame } = useGame();
  const [zoomed, setZoomed] = useState(true);
  const [showAll, setShowAll] = useState(false);

  if (!view) return <div>Loading...</div>;

  const gameOver = view.state.status === 'dayOver';

  return (
    <div className="journal">
      <JournalHeader
        daylight={view.state.daylight}
        zoomed={zoomed}
        onToggleZoom={() => setZoomed(!zoomed)}
      />

      <IslandMap
        view={view}
        pendingTarget={pendingTarget}
        zoomed={zoomed}
        showAll={showAll}
        onMove={handleMove}
      />

      <JournalFooter view={view} />

      {gameOver && <ResultCard />}

      <DebugPanel onReset={resetGame} showAll={showAll} onShowAll={setShowAll} />
    </div>
  );
}