'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StepIndicator from '@/components/StepIndicator';
import LocationStep from '@/components/steps/LocationStep';
import PropertyStep from '@/components/steps/PropertyStep';
import LegalStep from '@/components/steps/LegalStep';
import IncomeStep from '@/components/steps/IncomeStep';

const STEP_LABELS = ['Location', 'Property', 'Legal', 'Income'];

interface FormState {
  location: { address: string; lat: string; lng: string };
  property: {
    type: string; sub_type: string; size_sqft: string;
    age_years: string; floor: string; total_floors: string; lift: boolean;
  };
  legal: { ownership: string; clear_title: boolean };
  income: { occupancy: string; monthly_rent: string };
}

const INITIAL_STATE: FormState = {
  location: { address: '', lat: '', lng: '' },
  property: { type: '', sub_type: '', size_sqft: '', age_years: '', floor: '', total_floors: '', lift: false },
  legal: { ownership: '', clear_title: true },
  income: { occupancy: '', monthly_rent: '' },
};

function formatCurrency(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export default function ValuationForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = (section: keyof FormState) => (field: string, value: string | boolean) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return !!(form.location.address && form.location.lat && form.location.lng);
      case 2: return !!(form.property.type && form.property.sub_type && form.property.size_sqft && form.property.age_years);
      case 3: return !!form.legal.ownership;
      case 4: return !!form.income.occupancy;
      default: return false;
    }
  };

  const buildPayload = () => ({
    location: {
      address: form.location.address,
      lat: parseFloat(form.location.lat),
      lng: parseFloat(form.location.lng),
    },
    property_details: {
      type: form.property.type,
      sub_type: form.property.sub_type,
      size_sqft: parseFloat(form.property.size_sqft),
      age_years: parseFloat(form.property.age_years),
      ...(form.property.floor && { floor: parseInt(form.property.floor) }),
      ...(form.property.total_floors && { total_floors: parseInt(form.property.total_floors) }),
      lift: form.property.lift,
    },
    legal: {
      ownership: form.legal.ownership,
      clear_title: form.legal.clear_title,
    },
    usage: {
      occupancy: form.income.occupancy,
      ...(form.income.monthly_rent && { monthly_rent: parseFloat(form.income.monthly_rent) }),
    },
  });

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/valuation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.details ? json.details.join(', ') : json.error || 'Valuation failed');
        return;
      }

      // Store result & navigate to report page
      const id = crypto.randomUUID();
      sessionStorage.setItem(`valuation-${id}`, JSON.stringify(json.data));
      router.push(`/valuation/${id}`);
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };



  // ─── Form View ───
  return (
    <div className="space-y-8">
      <StepIndicator currentStep={step} totalSteps={4} labels={STEP_LABELS} />

      <div className="min-h-[300px]">
        {step === 1 && <LocationStep data={form.location} onChange={updateField('location')} />}
        {step === 2 && <PropertyStep data={form.property} onChange={updateField('property')} />}
        {step === 3 && <LegalStep data={form.legal} onChange={updateField('legal')} />}
        {step === 4 && <IncomeStep data={form.income} onChange={updateField('income')} />}
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/[0.06] border border-red-500/10 text-sm text-red-400 animate-fade-in">
          {error}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t border-zinc-800/30">
        <button
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 1}
          className="
            px-5 py-2.5 rounded-xl text-sm font-medium
            text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40
            disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-transparent
            transition-all duration-200
          "
        >
          ← Back
        </button>

        {step < 4 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
            className="
              px-7 py-2.5 rounded-xl text-sm font-bold
              bg-indigo-600 hover:bg-indigo-500 text-white
              disabled:opacity-30 disabled:cursor-not-allowed
              transition-all duration-200
              shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30
            "
          >
            Continue →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!canProceed() || loading}
            className="
              px-7 py-2.5 rounded-xl text-sm font-bold
              bg-gradient-to-r from-emerald-600 to-emerald-500 text-white
              disabled:opacity-30 disabled:cursor-not-allowed
              transition-all duration-200
              shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30
              flex items-center gap-2.5
            "
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Evaluating...
              </>
            ) : (
              'Run Valuation →'
            )}
          </button>
        )}
      </div>
    </div>
  );
}
