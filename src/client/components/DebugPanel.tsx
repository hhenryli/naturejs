type Props = {
  endDay: () => void;
  onReset: () => void;
  showAll: boolean;
  onShowAll: (value: boolean) => void;
};

// Testing tools. Remove or hide before submitting, since "show everything" reveals the map.
export default function DebugPanel({ endDay, onReset, showAll, onShowAll }: Props) {
  return (
    <div className="fixed flex flex-col top-8 left-8 text-white text-sm font-mono space-y-1 bg-black/60 p-3 rounded">
      <button className="px-2 py-1 bg-white/20 rounded" onClick={endDay}>
        End day
      </button>
      <button className="px-2 py-1 bg-white/20 rounded" onClick={onReset}>
        Reset day
      </button>
      <label className="flex gap-2 items-center">
        <input type="checkbox" checked={showAll} onChange={(e) => onShowAll(e.target.checked)} />
        Show everything
      </label>
    </div>
  );
}