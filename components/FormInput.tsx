'use client';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export default function FormInput({ label, error, id, icon, ...props }: InputProps) {
  return (
    <div className="space-y-1.5 group">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600">
            {icon}
          </span>
        )}
        <input
          id={id}
          {...props}
          className={`
            w-full px-4 py-3 rounded-xl text-sm font-medium
            bg-zinc-900/60 border text-white placeholder-zinc-600
            focus:outline-none focus:ring-2 transition-all duration-200
            ${icon ? 'pl-10' : ''}
            ${error
              ? 'border-red-500/40 focus:ring-red-500/20 focus:border-red-500/60'
              : 'border-zinc-800/60 focus:ring-indigo-500/20 focus:border-indigo-500/40 hover:border-zinc-700'
            }
          `}
        />
      </div>
      {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
    </div>
  );
}
