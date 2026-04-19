'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ResaleGauge from '@/components/ResaleGauge';

function fmt(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export default function ReportPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(`valuation-${params.id}`);
    if (stored) {
      setData(JSON.parse(stored));
    }
  }, [params.id]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-10 text-center space-y-4 max-w-md">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-800 flex items-center justify-center">
            <span className="text-2xl">📄</span>
          </div>
          <h2 className="text-xl font-bold text-white">Report Not Found</h2>
          <p className="text-sm text-zinc-500">This report may have expired or the ID is invalid.</p>
          <button
            onClick={() => router.push('/valuation/new')}
            className="px-6 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
          >
            Create New Valuation
          </button>
        </div>
      </div>
    );
  }

  const r = data;
  const resaleColor = r.resale_potential_index >= 70
    ? 'text-emerald-400' : r.resale_potential_index >= 40
    ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="min-h-screen pb-20 px-4">
      {/* Top Bar */}
      <div className="max-w-5xl mx-auto pt-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white text-xs font-black">EQ</span>
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                <span className="text-white">EXIT</span><span className="text-gradient">IQ</span>
              </h1>
              <p className="text-[10px] text-zinc-600 font-medium tracking-wider uppercase">Valuation Report</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-zinc-700 font-mono">ID: {params.id.slice(0, 8)}</span>
            <button
              onClick={() => router.push('/valuation/new')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all"
            >
              + New
            </button>
          </div>
        </div>

        {/* Hero Values */}
        <div className="grid grid-cols-12 gap-4 mb-4">
          {/* Market Value */}
          <div className="col-span-4 glass-card p-6 relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-emerald-500/[0.04] rounded-full blur-3xl" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400/60 mb-3">Market Value</p>
            <p className="text-3xl font-extrabold text-white tracking-tight">{fmt(r.market_value_range[0])}</p>
            <p className="text-xs text-zinc-600 mt-1">to {fmt(r.market_value_range[1])}</p>
            <div className="mt-4 h-1 bg-zinc-800/60 rounded-full overflow-hidden">
              <div className="h-full w-full bg-gradient-to-r from-emerald-600/50 to-emerald-400/30 rounded-full" />
            </div>
          </div>

          {/* Distress Value */}
          <div className="col-span-4 glass-card p-6 relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-amber-500/[0.04] rounded-full blur-3xl" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/60 mb-3">Distress Value</p>
            <p className="text-3xl font-extrabold text-white tracking-tight">{fmt(r.distress_value_range[0])}</p>
            <p className="text-xs text-zinc-600 mt-1">to {fmt(r.distress_value_range[1])}</p>
            <div className="mt-4 h-1 bg-zinc-800/60 rounded-full overflow-hidden">
              <div className="h-full w-3/4 bg-gradient-to-r from-amber-600/50 to-amber-400/30 rounded-full" />
            </div>
          </div>

          {/* Resale Gauge */}
          <div className="col-span-4 glass-card p-6 flex flex-col items-center justify-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">Resale Potential</p>
            <ResaleGauge value={r.resale_potential_index} size={160} />
          </div>
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="glass-card p-5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 mb-1.5">Time to Sell</p>
            <p className="text-2xl font-extrabold text-cyan-400">
              {r.estimated_time_to_sell_days[0]}<span className="text-base text-zinc-700">–</span>{r.estimated_time_to_sell_days[1]}
            </p>
            <p className="text-[10px] text-zinc-700 mt-0.5">days estimated</p>
          </div>
          <div className="glass-card p-5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 mb-1.5">Confidence</p>
            <p className="text-2xl font-extrabold text-gradient">{(r.confidence_score * 100).toFixed(0)}%</p>
            <p className="text-[10px] text-zinc-700 mt-0.5">data reliability</p>
          </div>
          <div className="glass-card p-5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 mb-1.5">Composite Score</p>
            <p className="text-2xl font-extrabold text-violet-400">{r.engine_scores?.composite?.toFixed(3) ?? '—'}</p>
            <p className="text-[10px] text-zinc-700 mt-0.5">weighted engine blend</p>
          </div>
        </div>

        {/* AI Narrative */}
        {r.narrative && (
          <div className="glass-card p-6 mb-4">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/10 flex items-center justify-center">
                <span className="text-xs">🧠</span>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400/70">AI Narrative</p>
            </div>
            <p className="text-[13px] text-zinc-300 leading-[1.8]">{r.narrative}</p>
          </div>
        )}

        {/* Drivers & Flags */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="glass-card p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400/60 mb-5">Key Drivers</p>
            <div className="space-y-4">
              {r.key_drivers?.map((d: string, i: number) => (
                <div key={i} className="flex gap-3 group">
                  <div className="mt-1 w-5 h-5 rounded-md bg-emerald-500/10 border border-emerald-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/20 transition-colors">
                    <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{d}</p>
                </div>
              ))}
              {(!r.key_drivers || r.key_drivers.length === 0) && (
                <p className="text-xs text-zinc-700 italic">No significant drivers identified.</p>
              )}
            </div>
          </div>

          <div className="glass-card p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400/60 mb-5">Risk Flags</p>
            <div className="space-y-4">
              {r.risk_flags?.length > 0 ? r.risk_flags.map((f: string, i: number) => (
                <div key={i} className="flex gap-3 group">
                  <div className="mt-1 w-5 h-5 rounded-md bg-red-500/10 border border-red-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-red-500/20 transition-colors">
                    <svg className="w-3 h-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{f}</p>
                </div>
              )) : (
                <p className="text-xs text-zinc-700 italic">No significant risk flags detected.</p>
              )}
            </div>
          </div>
        </div>

        {/* Fraud Alerts */}
        {r.fraud_flags?.length > 0 && (
          <div className="rounded-2xl bg-red-500/[0.03] border border-red-500/10 p-6 mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400 mb-4">⚠ Fraud Alerts</p>
            <div className="space-y-3">
              {r.fraud_flags.map((f: string, i: number) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-0.5 w-5 h-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[9px] font-bold text-red-400">!</span>
                  </div>
                  <p className="text-xs text-red-300/70 leading-relaxed">{f}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Engine Score Breakdown */}
        {r.engine_scores && (
          <div className="glass-card p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-5">Engine Score Breakdown</p>
            <div className="grid grid-cols-5 gap-4">
              {Object.entries(r.engine_scores)
                .filter(([k]) => k !== 'composite')
                .map(([key, val]) => {
                  const pct = Math.min(100, (val as number) * 500);
                  return (
                    <div key={key} className="text-center space-y-3">
                      {/* Circular progress */}
                      <div className="relative w-16 h-16 mx-auto">
                        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                          <circle cx="32" cy="32" r="26" fill="none" stroke="#27272a" strokeWidth="5" />
                          <circle
                            cx="32" cy="32" r="26" fill="none"
                            stroke="url(#grad)" strokeWidth="5" strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 26}`}
                            strokeDashoffset={`${2 * Math.PI * 26 * (1 - pct / 100)}`}
                            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                          />
                          <defs>
                            <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#6366f1" />
                              <stop offset="100%" stopColor="#a78bfa" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                          {(val as number).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider capitalize">{key}</p>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-[10px] text-zinc-800 mt-8 tracking-wide">
          Generated by EXIT IQ Collateral Intelligence Engine • {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
      </div>
    </div>
  );
}
