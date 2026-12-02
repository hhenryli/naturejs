
type Props = {
  date: string;
  daylight: number;
  maxDaylight: number;
  zoomed: boolean;
  onToggleZoom: () => void;
  investigating: boolean;
  canInvestigate: boolean;          // false when the day is over, in an encounter, or out of daylight
  onToggleInvestigate: () => void;
};

// Date on the left, daylight and the zoom toggle on the right.
export default function JournalHeader({  date, daylight, maxDaylight, zoomed, onToggleZoom,
  investigating, canInvestigate, onToggleInvestigate, }: Props) {

  function formatDate(date: string) {
    const [y, m, d] = date.split('-').map(Number);

    return new Date(y!, m! - 1, d!).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  return (
    <header className="journal-header">
      <h1 className="date">{formatDate(date)}</h1>

      <div className="header-right">
        <button
          className={`zoom-toggle ${investigating ? 'is-active' : ''}`}
          onClick={onToggleInvestigate}
          disabled={!canInvestigate}
        >
          {investigating ? 'Cancel' : 'Investigate · 1 daylight'}
        </button>

        <button className="zoom-toggle" onClick={onToggleZoom}>
          {zoomed ? 'Full map' : 'Back to me'}
        </button>

        <div className="daylight">
          <span className="label">Daylight</span>
          <span className="value">{daylight} / {maxDaylight}</span>
        </div>
      </div>
    </header>
  );
}