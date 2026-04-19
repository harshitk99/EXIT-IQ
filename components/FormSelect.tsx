'use client';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
}

export default function FormSelect({ label, options, id, ...props }: SelectProps) {
  return (
    <div className="space-y-1.5 group">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          {...props}
          className="
            w-full px-4 py-3 rounded-xl text-sm font-medium
            bg-zinc-900/60 border border-zinc-800/60 text-white
            focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40
            hover:border-zinc-700
            transition-all duration-200 appearance-none cursor-pointer pr-10
          "
        >
          <option value="" className="bg-zinc-900 text-zinc-500">Select...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-zinc-900 text-white">
              {opt.label}
            </option>
          ))}
        </select>
        {/* Chevron */}
        <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
