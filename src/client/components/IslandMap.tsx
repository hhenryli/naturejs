import type { PublicState } from '../../shared/island/types';
import { lookFor } from '../../shared/island/utils';
import { full, getCameraTransform } from '../../shared/island/camera';
import MapPaths from './MapPaths';
import MapNode, { type Look } from './MapNode';
import islandUrl from '../assets/island.svg';

type Props = {
  view: PublicState;
  pendingTarget: number | null;
  zoomed: boolean;
  showAll: boolean;
  onNodeClick: (id: number) => void;
};

// The SVG map: camera group with paths and nodes, plus the edge fade when zoomed.
export default function IslandMap({ view, pendingTarget, zoomed, showAll, onNodeClick }: Props) {
  const { islandNodes, adjacency, campId, contents, clues, state } = view;

  // optimisticly update position
  const here = islandNodes[pendingTarget ?? state.position]!;
  const transform = getCameraTransform(here, zoomed);

  const neighbors = adjacency[state.position]!;
  const hereClue = clues[state.position];

  const revealAll = showAll || state.status === 'dayOver';

  const ISLAND_SCALE = 1.2;

  const islandW = full.w * ISLAND_SCALE;
  const islandH = full.h * ISLAND_SCALE;

  return (
    <main className="journal-map">
      <svg
        className="w-full h-full"
        viewBox={`${full.x} ${full.y} ${full.w} ${full.h}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <radialGradient id="glass">
            <stop offset="55%" stopColor="var(--paper)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--paper)" stopOpacity="0.9" />
          </radialGradient>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
          </pattern>
        </defs>

        <g style={{ transform, transition: 'transform 700ms cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <image
            href={islandUrl}
            x={full.x - (islandW - full.w) / 2}
            y={full.y - (islandH - full.h) / 2}
            width={islandW}
            height={islandH}
            pointerEvents="none"
          />
          <MapPaths islandNodes={islandNodes} adjacency={adjacency} revealed={state.revealed} />

          {islandNodes.map((node) => {
            const id = node.id;
            const visited = state.revealed[id] === true;
            const scouted = state.scouted.includes(id);
            const canWalk = neighbors.includes(id);

            // how the node is drawn
            let look: Look;
            if (revealAll || visited) look = 'ink';
            else if (scouted) look = 'scouted';
            else look = 'pencil';

            // what fill it gets: only shown if you've been there, scouted it, or the day is over
            const content = contents[id];
            const known = visited || scouted || revealAll;
            const nodeType = id === campId ? 'camp' : known && content ? lookFor(content) : 'empty';

            return (
              <MapNode
                key={id}
                node={node}
                look={look}
                nodeType={nodeType}
                isHere={id === state.position}
                canWalk={canWalk}
                claws={visited ? clues[id]?.claws ?? null : null}
                onClick={() => onNodeClick(id)}
              />
            );
          })}
        </g>
      </svg>
      <div className={`fog ${zoomed ? 'is-on' : ''}`} />
    </main>
  );
}