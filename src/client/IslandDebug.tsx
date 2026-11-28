import { useState } from 'react'
import type { Island, Edge, Content, Clue} from '../shared/island/types'
import { ROWS, COLS, CELL, bfsDepth, generateIsland} from '../shared/island/generate'
import { DAYLIGHT, move, newGame } from '../shared/island/game'
import {colorFor, rarityOf} from '../shared/island/utils'

const DATE: string = '2026-12-20'

const island: Island = generateIsland(DATE);
const { islandNodes, adjacency, campId, contents, clues } = island;
const depths = bfsDepth(adjacency, campId);

console.log('camp neighbors', island.adjacency[island.campId]);
export default function IslandDebug() {
  const [gameState, setGameState] = useState(newGame(island))
  const [showAll, setShowAll] = useState(false);

  const edges: Edge[] = [];
  for (let i = 0; i < adjacency.length; i++ ){
    for (const nodeId of adjacency[i]!) {
      if (i < nodeId) edges.push([i, nodeId]);
    }
  }

  return (
    <div className='relative w-full h-full'>
      <div className="fixed bottom-8 left-8 text-white text-sm font-mono space-y-1 bg-black/60 p-3 rounded">
        <div>Daylight: {gameState.daylight} / {DAYLIGHT}</div>
        <div>Position: node {gameState.position}{gameState.position === island.campId ? ' (camp)' : ''}</div>
        <div>
          Satchel ({gameState.satchel.length}):{' '}
          {gameState.satchel.map((id) => rarityOf(island, id)).join(', ') || 'empty'}
        </div>
        <div>
          Banked ({gameState.banked.length}):{' '}
          {gameState.banked.map((id) => rarityOf(island, id)).join(', ') || 'none'}
        </div>
        <div>Last event: {gameState.lastEvent ?? '-'}</div>
        <div>Status: {gameState.status === 'dayOver' ? 'DAY OVER' : 'exploring'}</div>
        <button
          className="mt-2 px-2 py-1 bg-white/20 rounded"
          onClick={() => setGameState(newGame(island))}
        >
          Reset day
        </button>

        <label className="flex gap-2 items-center">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Show everything
        </label>
      </div>

      <svg className="w-full h-full" style={{width: '100%', height: '100vh'}} viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}>
        {edges.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={islandNodes[a]!.x} y1={islandNodes[a]!.y}
            x2={islandNodes[b]!.x} y2={islandNodes[b]!.y}
            stroke="white" strokeOpacity={0.4} strokeWidth={2}
          />
        ))}

        {islandNodes.map((node) => {
          const id = node.id;
          const isCamp = id === campId;
          const isHere = id === gameState.position;
          const canWalk = island.adjacency[gameState.position]!.includes(id);
          const visible = showAll || gameState.revealed[id];
          const clue = clues[id]!;

          const fill = isCamp ? 'orange' : visible ? colorFor(contents[id]!) : '#555';

          return (
            <g key={id} onClick={() => setGameState(move(island, gameState, id))} style={{ cursor: canWalk ? 'pointer' : 'default' }}>
              {/* larger invisible click target */}
              <circle cx={node.x} cy={node.y} r={20} fill="transparent" />
              {/* ring on reachable neighbors */}
              {canWalk && <circle cx={node.x} cy={node.y} r={13} fill="none" stroke="white" strokeDasharray="3 3" />}
              {/* ring on current position */}
              {isHere && <circle cx={node.x} cy={node.y} r={14} fill="none" stroke="yellow" strokeWidth={2} />}
              <circle cx={node.x} cy={node.y} r={8} fill={fill} />
              {visible && (
                <text x={node.x + 16} y={node.y + 4} fill="white" fontSize={12}>
                  {clue.claws}·{clue.track ?? '-'}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>

  )
}