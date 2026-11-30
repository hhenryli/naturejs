import type { PublicState } from '../../shared/island/types';
import { rarityOf } from '../../shared/island/utils';

type Props = {
  view: PublicState;
};

// Legend on the left, satchel and banked on the right.
export default function JournalFooter({ view }: Props) {
  const { satchel, banked } = view.state;

  // turns a list of node ids into a short summary like "2 common, 1 rare"
  const summarize = (ids: number[]) => {
    const counts: Record<string, number> = {};
    for (const id of ids) {
      const rarity = rarityOf(view.contents, id);
      counts[rarity] = (counts[rarity] ?? 0) + 1;
    }
    return Object.entries(counts).map(([rarity, n]) => `${n} ${rarity}`).join(', ');
  };

  return (
    <footer className="journal-footer">
      <div className="legend">
        <span className="legend-item"><i className="key key--walked" />walked</span>
        <span className="legend-item"><i className="key key--you" />you</span>
        <span className="legend-item"><i className="key key--reach" />in reach</span>
        <span className="legend-item"><i className="key key--unexplored" />unexplored</span>
      </div>

      <div className="inventory">
        <div className="inventory-item">
          {/* swap in your satchel illustration here */}
          <span className="inventory-title">satchel · {satchel.length}</span>
          <span className="inventory-detail">{satchel.length ? summarize(satchel) : 'empty'}</span>
        </div>
        <div className="inventory-item">
          {/* swap in your chest illustration here */}
          <span className="inventory-title">banked · {banked.length}</span>
          <span className="inventory-detail">{banked.length ? summarize(banked) : 'none yet'}</span>
        </div>
      </div>
    </footer>
  );
}