import type { IslandNode } from '../../shared/island/types';

type Props = {
  islandNodes: IslandNode[];
  adjacency: number[][];
  revealed: boolean[];
};

// Every path, drawn once. Ink if both ends are visited, pencil otherwise.
export default function MapPaths({ islandNodes, adjacency, revealed }: Props) {
  const lines = [];

  for (let a = 0; a < adjacency.length; a++) {
    for (const b of adjacency[a]!) {
      if (a >= b) continue; // each path is listed from both ends; draw it once
      const look = revealed[a] && revealed[b] ? 'ink' : 'pencil';
      const one = islandNodes[a]!;
      const two = islandNodes[b]!;
      lines.push(
        <line
          key={`${a}-${b}`}
          className={`path path--${look}`}
          x1={one.x} y1={one.y}
          x2={two.x} y2={two.y}
          strokeOpacity={0.4}
          strokeWidth={2}
        />
      );
    }
  }

  return <g className="paths">{lines}</g>;
}