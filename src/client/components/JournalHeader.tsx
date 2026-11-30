import { DAYLIGHT } from '../../shared/island/game';

type Props = {
  daylight: number;
  zoomed: boolean;
  onToggleZoom: () => void;
};

// Date on the left, daylight and the zoom toggle on the right.
export default function JournalHeader({ daylight, zoomed, onToggleZoom }: Props) {
  // TODO: show the island's own date once the view includes it
  const dateLabel = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/New_York',
  });

  return (
    <header className="journal-header">
      <h1 className="date">{dateLabel}</h1>

      <div className="header-right">
        <button className="zoom-toggle" onClick={onToggleZoom}>
          {zoomed ? 'Full map' : 'Back to me'}
        </button>
        <div className="daylight">
          <span className="label">Daylight</span>
          <span className="value">{daylight} / {DAYLIGHT}</span>
        </div>
      </div>
    </header>
  );
}