import type { Island, IslandNode, Edge, Content} from '../shared/island/types'
import { bfsDepth, candidateEdges, chooseEdges, generateIsland, generateNodes, placeContents } from '../shared/island/generate'
import { hashDate, mulberry32 } from '../shared/island/random'
import {colorFor} from '../shared/island/utils'

const DATE: string = '2026-12-1'
const { islandNodes, adjacency, campId, contents }: Island = generateIsland(DATE);
const depths = bfsDepth(adjacency, campId);

export default function IslandDebug() {
  const edges: Edge[] = [];
  for (let i = 0; i < adjacency.length; i++ ){
    for (const nodeId of adjacency[i]!) {
      if (i < nodeId) edges.push([i, nodeId]);
    }
  }

  return (
      <svg viewBox='0 0 500 600'>

        {edges.map((edge) => {
          const id1 = edge[0]
          const id2 = edge[1]

          const x1 = islandNodes[id1]!.x
          const y1 = islandNodes[id1]!.y
          const x2 = islandNodes[id2]!.x
          const y2 = islandNodes[id2]!.y

          return (
            <line 
              key={`${id1} - ${id2}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke='white'
              strokeWidth={2}
            />
          )}
        )}

        {islandNodes.map((islandNode) => {
          const content: Content = contents[islandNode.id]!;
          
          return (
            <g key={islandNode.id}>
              <circle 
                cx={islandNode.x}
                cy={islandNode.y}
                r={4}
                fill={islandNode.id === campId ? 'orange' : colorFor(content)}
              />
              <text x={islandNode.x + 10} y={islandNode.y - 10} fill="white" fontSize={14}>
                {depths[islandNode.id]}
              </text>
            </g>
          )}
        )}
      </svg>
  )
}