'use client';

import FormInput from '@/components/FormInput';
import FormSelect from '@/components/FormSelect';

interface Props {
  data: {
    type: string; sub_type: string; size_sqft: string;
    age_years: string; floor: string; total_floors: string; lift: boolean;
  };
  onChange: (field: string, value: string | boolean) => void;
}

const TYPE_OPTIONS = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'industrial', label: 'Industrial' },
];

const SUBTYPE_MAP: Record<string, { value: string; label: string }[]> = {
  residential: [
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'plot', label: 'Plot' },
  ],
  commercial: [
    { value: 'shop', label: 'Shop' },
    { value: 'warehouse', label: 'Warehouse' },
  ],
  industrial: [
    { value: 'warehouse', label: 'Warehouse' },
  ],
};

export default function PropertyStep({ data, onChange }: Props) {
  const subtypeOptions = SUBTYPE_MAP[data.type] || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-white">Property Details</h2>
        <p className="text-sm text-zinc-500 mt-1">Describe the physical characteristics and configuration.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormSelect
          id="type"
          label="Property Type"
          options={TYPE_OPTIONS}
          value={data.type}
          onChange={(e) => { onChange('type', e.target.value); onChange('sub_type', ''); }}
        />
        <FormSelect
          id="sub_type"
          label="Sub Type"
          options={subtypeOptions}
          value={data.sub_type}
          onChange={(e) => onChange('sub_type', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          id="size_sqft"
          label="Size (sqft)"
          type="number"
          placeholder="e.g. 1200"
          value={data.size_sqft}
          onChange={(e) => onChange('size_sqft', e.target.value)}
        />
        <FormInput
          id="age_years"
          label="Age (years)"
          type="number"
          placeholder="e.g. 5"
          value={data.age_years}
          onChange={(e) => onChange('age_years', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          id="floor"
          label="Floor"
          type="number"
          placeholder="e.g. 4"
          value={data.floor}
          onChange={(e) => onChange('floor', e.target.value)}
        />
        <FormInput
          id="total_floors"
          label="Total Floors"
          type="number"
          placeholder="e.g. 12"
          value={data.total_floors}
          onChange={(e) => onChange('total_floors', e.target.value)}
        />
      </div>

      {/* Lift Toggle */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/50">
        <div>
          <p className="text-sm font-medium text-zinc-300">Lift Available</p>
          <p className="text-xs text-zinc-600 mt-0.5">Does the building have elevator access?</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={data.lift}
          onClick={() => onChange('lift', !data.lift)}
          className={`
            relative w-12 h-7 rounded-full transition-colors duration-300 flex-shrink-0
            ${data.lift ? 'bg-indigo-600 shadow-lg shadow-indigo-500/25' : 'bg-zinc-800'}
          `}
        >
          <span
            className={`
              absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform duration-300 shadow-md
              ${data.lift ? 'translate-x-5' : 'translate-x-0'}
            `}
          />
        </button>
      </div>
    </div>
  );
}
