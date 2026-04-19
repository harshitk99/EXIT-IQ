'use client';

import FormInput from '@/components/FormInput';

interface Props {
  data: { address: string; lat: string; lng: string };
  onChange: (field: string, value: string) => void;
}

export default function LocationStep({ data, onChange }: Props) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-white">Location Details</h2>
        <p className="text-sm text-zinc-500 mt-1">Enter the property address and geographic coordinates for spatial analysis.</p>
      </div>

      <FormInput
        id="address"
        label="Property Address"
        placeholder="e.g. 123 MG Road, Bengaluru, KA 560001"
        value={data.address}
        onChange={(e) => onChange('address', e.target.value)}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          id="lat"
          label="Latitude"
          type="number"
          step="any"
          placeholder="e.g. 12.9716"
          value={data.lat}
          onChange={(e) => onChange('lat', e.target.value)}
        />
        <FormInput
          id="lng"
          label="Longitude"
          type="number"
          step="any"
          placeholder="e.g. 77.5946"
          value={data.lng}
          onChange={(e) => onChange('lng', e.target.value)}
        />
      </div>

      <div className="p-3.5 rounded-xl bg-indigo-500/[0.06] border border-indigo-500/10">
        <p className="text-xs text-indigo-400/80 leading-relaxed">
          <span className="font-semibold">Tip:</span> Use Google Maps to find exact coordinates. Right-click on the location and copy the lat/lng values.
        </p>
      </div>
    </div>
  );
}
