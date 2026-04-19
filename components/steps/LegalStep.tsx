'use client';

import FormSelect from '@/components/FormSelect';

interface Props {
  data: { ownership: string; clear_title: boolean };
  onChange: (field: string, value: string | boolean) => void;
}

export default function LegalStep({ data, onChange }: Props) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-white">Legal Details</h2>
        <p className="text-sm text-zinc-500 mt-1">Ownership structure and title clarity affect liquidity directly.</p>
      </div>

      <FormSelect
        id="ownership"
        label="Ownership Type"
        options={[
          { value: 'freehold', label: 'Freehold' },
          { value: 'leasehold', label: 'Leasehold' },
        ]}
        value={data.ownership}
        onChange={(e) => onChange('ownership', e.target.value)}
      />

      {/* Clear Title Toggle */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">Title Clarity</span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChange('clear_title', true)}
            className={`
              p-4 rounded-xl text-sm font-semibold transition-all duration-300 border text-center
              ${data.clear_title
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-500/5'
                : 'bg-zinc-900/40 border-zinc-800/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'
              }
            `}
          >
            <div className="text-xl mb-1.5">✓</div>
            Clear Title
          </button>
          <button
            type="button"
            onClick={() => onChange('clear_title', false)}
            className={`
              p-4 rounded-xl text-sm font-semibold transition-all duration-300 border text-center
              ${!data.clear_title
                ? 'bg-red-500/10 border-red-500/30 text-red-400 shadow-lg shadow-red-500/5'
                : 'bg-zinc-900/40 border-zinc-800/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'
              }
            `}
          >
            <div className="text-xl mb-1.5">✕</div>
            Unclear / Disputed
          </button>
        </div>
      </div>

      {!data.clear_title && (
        <div className="p-3.5 rounded-xl bg-red-500/[0.06] border border-red-500/10 animate-fade-in">
          <p className="text-xs text-red-400/80 leading-relaxed">
            <span className="font-semibold">Warning:</span> Unclear titles carry heavy valuation penalties and may add 120–180 days to the estimated liquidation timeline.
          </p>
        </div>
      )}
    </div>
  );
}
