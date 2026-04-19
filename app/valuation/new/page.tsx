import ValuationForm from '@/components/ValuationForm';

export default function NewValuationPage() {
  return (
    <div className="min-h-screen flex items-start justify-center pt-12 pb-20 px-4">
      <div className="w-full max-w-2xl">
        {/* Brand Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white text-sm font-black">EQ</span>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                <span className="text-white">EXIT</span>
                <span className="text-gradient">IQ</span>
              </h1>
              <p className="text-[11px] text-zinc-600 font-medium tracking-wide uppercase">Collateral Intelligence Engine</p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="glass-card p-8">
          <ValuationForm />
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-zinc-700 mt-6 tracking-wide">
          Powered by deterministic valuation engines + Gemini AI
        </p>
      </div>
    </div>
  );
}
