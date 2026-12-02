import type { Content, GameState, Rarity } from '../../shared/island/types';
import { rarityOf } from '../../shared/island/utils';

const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'legendary'];

type Props = {
  totals: Record<Rarity, number>;
  state: GameState;
  contents: (Content | null)[];   // public view: null for unrevealed nodes
};

export default function FieldGuide({ totals, state, contents }: Props) {
  const found: Record<Rarity, number> = { common: 0, uncommon: 0, rare: 0, legendary: 0 };
  for (const id of state.banked) {
    found[rarityOf(contents, id)] += 1;
  }

  return (
    <section className="field-guide">
      <h2 className="field-guide-title">Field guide</h2>
      <ul className="field-guide-list">
        {RARITIES.map((rarity) => {
          const done = totals[rarity] > 0 && found[rarity] === totals[rarity];
          return (
            <li key={rarity} className={`field-guide-row ${done ? 'is-done' : ''}`}>
              <span className={`key track--bg-${rarity}`} />
              <span className="field-guide-name">{rarity}</span>
              <span className="field-guide-count">
                {found[rarity]} / {totals[rarity]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}