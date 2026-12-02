import { useEffect, useState } from 'react';
import { useGame } from './hooks/useGame';
import IslandMap from './components/IslandMap';
import JournalHeader from './components/JournalHeader';
import JournalFooter from './components/JournalFooter';
import DebugPanel from './components/DebugPanel';
import ResultCard from './components/ResultCard';
import { INVESTIGATE_COST } from '../shared/island/game';

export default function IslandGame() {
  const { view, error, date, pendingTarget, handleInvestigate, handleMove, resetGame, endDay } = useGame();
  const [zoomed, setZoomed] = useState(true);
  const [investigating, setInvestigating] = useState(false);
  const [showResult, setShowResult] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const dayOver = view?.state.status === 'dayOver';

  useEffect(() => {
    if (!dayOver) return;
    const timeOut = setTimeout(() => setShowResult(true), 400);
    return () => clearTimeout(timeOut);
  }, [dayOver])

  if (error === 'login') {
    return (
      <div className="journal-message">
        <p>Log in to Reddit to explore today's island.</p>
      </div>
    );
  }

  if (!view || !date) return <div>Loading...</div>;

  const { state } = view;
  const canInvestigate = (id: number) =>
    view.adjacency[state.position]!.includes(id) &&
    !state.revealed[id] &&
    !state.scouted.includes(id);


  function handleNodeClick(id: number) {
    if (state.status !== 'exploring') return;
    if (investigating) {
      if (canInvestigate(id)) handleInvestigate(id);
      setInvestigating(false);   // one look per tap of the button
      return;
    }
    handleMove(id);
  }

  return (
    <div className="journal">
      <JournalHeader
        date={date}
        daylight={state.daylight}
        maxDaylight={state.maxDaylight}
        zoomed={zoomed}
        onToggleZoom={() => setZoomed((z) => !z)}
        investigating={investigating}
        canInvestigate={state.status === 'exploring' && state.daylight >= INVESTIGATE_COST}
        onToggleInvestigate={() => setInvestigating((on) => !on)}
      />

      <IslandMap
        view={view}
        pendingTarget={pendingTarget}
        zoomed={zoomed}
        showAll={showAll}
        onNodeClick={handleNodeClick}
      />

      <JournalFooter view={view} />

      {dayOver && (
        <>
          <button className={`results-toggle ${showResult ? '' : 'is-visible'}`} onClick={() => {setZoomed(true); setShowResult(true);}}>
            See results
          </button>
          <ResultCard open={showResult} onViewMap={() => {setShowResult(false); setZoomed(false);}}/>
        </>
      )}

      {/* <DebugPanel endDay={endDay} onReset={resetGame} showAll={showAll} onShowAll={setShowAll} /> */}
    </div>
  );
}