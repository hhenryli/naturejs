import type { IslandNode, Rarity } from '../../shared/island/types';

export type Look = 'ink' | 'pencil';

type Props = {
  node: IslandNode;
  look: Look;
  nodeType: string;          // 'camp', 'empty', 'predator', or a rarity, used for fill classes
  isHere: boolean;
  canWalk: boolean;
  showDanger: boolean;
  trackRarity: Rarity | null; // null means no track mark
  onClick: () => void;
};

// One node on the map: click target, rings, dot, and clue marks.
export default function MapNode({
  node, look, nodeType, isHere, canWalk, showDanger, trackRarity, onClick,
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

      {showDanger && (
        <text x={x - 6} y={y - 12} className="danger-mark">?</text>
      )}

      {trackRarity && (
        <text x={x + 6} y={y - 12} className={`track-mark track--${trackRarity}`}>•</text>
      )}
    </g>
  );
}