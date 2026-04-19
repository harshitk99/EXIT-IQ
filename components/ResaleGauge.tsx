'use client';

interface GaugeProps {
  value: number; // 0–100
  size?: number;
}

export default function ResaleGauge({ value, size = 180 }: GaugeProps) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI; // Only half circle
  const progress = (value / 100) * circumference;

  const color =
    value >= 70 ? '#10b981'
    : value >= 40 ? '#f59e0b'
    : '#ef4444';

  const glowColor =
    value >= 70 ? 'rgba(16, 185, 129, 0.3)'
    : value >= 40 ? 'rgba(245, 158, 11, 0.3)'
    : 'rgba(239, 68, 68, 0.3)';

  const label =
    value >= 70 ? 'High Liquidity'
    : value >= 40 ? 'Moderate'
    : 'Low Liquidity';

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 30} viewBox={`0 0 ${size} ${size / 2 + 30}`}>
        {/* Background arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="#27272a"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={circumference - progress}
          style={{
            filter: `drop-shadow(0 0 8px ${glowColor})`,
            transition: 'stroke-dashoffset 1.2s ease-out',
          }}
        />
        {/* Value text */}
        <text
          x={size / 2}
          y={size / 2 - 8}
          textAnchor="middle"
          className="fill-white"
          style={{ fontSize: '36px', fontWeight: 800 }}
        >
          {value}
        </text>
        {/* Label */}
        <text
          x={size / 2}
          y={size / 2 + 18}
          textAnchor="middle"
          style={{ fontSize: '11px', fontWeight: 600, fill: color, letterSpacing: '0.1em', textTransform: 'uppercase' as const }}
        >
          {label}
        </text>
      </svg>
    </div>
  );
}
