import type { IslandNode, Rarity } from '../../shared/island/types';

export type Look = 'ink' | 'pencil' | 'scouted';

type Props = {
  node: IslandNode;
  look: Look;
  nodeType: string;          // 'camp', 'empty', 'predator', or a rarity, used for fill classes
  isHere: boolean;
  canWalk: boolean;
  claws: number | null;
  onClick: () => void;
};

// One node on the map: click target, rings, dot, and clue marks.
export default function MapNode({
  node, look, nodeType, isHere, canWalk, claws, onClick,
}: Props) {
  const { x, y } = node;

  return (
    <g onClick={onClick} style={{ cursor: canWalk ? 'pointer' : 'default' }}>
      {/* larger invisible click target */}
      <circle cx={x} cy={y} r={20} fill="transparent" />

      {/* ring on neighbors you can walk to */}
      {canWalk && <circle className="neighbor--ring" cx={x} cy={y} r={18} />}

      {/* marker on your current position */}
      {isHere && <circle className="node--ring" cx={x} cy={y} r={8} />}

      <circle className={`node node--${look} fill--${nodeType}`} cx={x} cy={y} r={8} />

      {claws !== null && claws > 0 && (
        <g className="claw-marks" transform={`translate(${node.x + 12} ${node.y - 14})`}>
          {Array.from({ length: claws }, (_, i) => (
            <path key={i} d={`M ${i * 5} 6 L ${i * 5 + 4} -6`} />
          ))}
        </g>
      )}
    </g>
  );
}