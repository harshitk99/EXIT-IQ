'use client';

import FormInput from '@/components/FormInput';
import FormSelect from '@/components/FormSelect';

interface Props {
  data: { occupancy: string; monthly_rent: string };
  onChange: (field: string, value: string) => void;
}

export default function IncomeStep({ data, onChange }: Props) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-white">Income & Usage</h2>
        <p className="text-sm text-zinc-500 mt-1">Rental yield signals strongly influence investor liquidity appetite.</p>
      </div>

      <FormSelect
        id="occupancy"
        label="Occupancy Status"
        options={[
          { value: 'self', label: 'Self Occupied' },
          { value: 'rented', label: 'Rented' },
          { value: 'vacant', label: 'Vacant' },
        ]}
        value={data.occupancy}
        onChange={(e) => onChange('occupancy', e.target.value)}
      />

      {data.occupancy === 'rented' && (
        <div className="animate-slide-up">
          <FormInput
            id="monthly_rent"
            label="Monthly Rent (₹)"
            type="number"
            placeholder="e.g. 25000"
            value={data.monthly_rent}
            onChange={(e) => onChange('monthly_rent', e.target.value)}
          />
        </div>
      )}

      {data.occupancy === 'vacant' && (
        <div className="p-3.5 rounded-xl bg-amber-500/[0.06] border border-amber-500/10 animate-fade-in">
          <p className="text-xs text-amber-400/80 leading-relaxed">
            <span className="font-semibold">Note:</span> Vacant properties receive lower income scores and may extend estimated sale timelines.
          </p>
        </div>
      )}
    </div>
  );
}
