import type { PublicState } from '../../shared/island/types';
import { lookFor } from '../../shared/island/utils';
import { full, getCameraTransform } from '../../shared/island/camera';
import MapPaths from './MapPaths';
import MapNode, { type Look } from './MapNode';

type Props = {
  view: PublicState;
  pendingTarget: number | null;
  zoomed: boolean;
  showAll: boolean;
  onMove: (id: number) => void;
};

// The SVG map: camera group with paths and nodes, plus the edge fade when zoomed.
export default function IslandMap({ view, pendingTarget, zoomed, showAll, onMove }: Props) {
  const { islandNodes, adjacency, campId, contents, clues, state } = view;

  // the camera follows the node you just clicked, before the server answers
  const here = islandNodes[pendingTarget ?? state.position]!;
  const transform = getCameraTransform(here, zoomed);

  const neighbors = adjacency[state.position]!;
  const hereClue = clues[state.position];

  return (
    <main className="journal-map">
      <svg
        className="w-full h-full"
        viewBox={`${full.x} ${full.y} ${full.w} ${full.h}`}
        preserveAspectRatio={zoomed ? 'xMidYMid slice' : 'xMidYMid meet'}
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
          <MapPaths islandNodes={islandNodes} adjacency={adjacency} revealed={state.revealed} />

          {islandNodes.map((node) => {
            const id = node.id;
            const visited = showAll || state.revealed[id] === true;
            const canWalk = neighbors.includes(id);
            const unexploredNeighbor = canWalk && !state.revealed[id];

            const look: Look = visited ? 'ink' : 'pencil';
            const content = contents[id];
            const nodeType = id === campId ? 'camp' : visited && content ? lookFor(content) : 'empty';

            return (
              <MapNode
                key={id}
                node={node}
                look={look}
                nodeType={nodeType}
                isHere={id === state.position}
                canWalk={canWalk}
                showDanger={unexploredNeighbor && (hereClue?.claws ?? 0) > 0}
                trackRarity={unexploredNeighbor ? hereClue?.track ?? null : null}
                onClick={() => onMove(id)}
              />
            );
          })}
        </g>

        {zoomed && (
          <rect
            x={full.x} y={full.y} width={full.w} height={full.h}
            fill="url(#glass)"
            pointerEvents="none"
          />
        )}
      </svg>
    </main>
  );
}