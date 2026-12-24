import { useId } from 'react';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScoreRing({ value, max = 100, label, size = 140 }: { value: number; max?: number; label: string; size?: number }) {
  const gradient = useId();
  const fraction = Math.min(1, Math.max(0, value / max));
  return (
    <svg className="score-ring" viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${label}: ${value} / ${max}`}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe3a6" />
          <stop offset="0.55" stopColor="#e3a94a" />
          <stop offset="1" stopColor="#8a6cff" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r={RADIUS} className="ring-bg" />
      <circle cx="60" cy="60" r={RADIUS} className="ring-track" />
      <circle cx="60" cy="60" r={RADIUS} className="ring-value" stroke={`url(#${gradient})`} strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - fraction)} transform="rotate(-90 60 60)" />
      <text x="60" y="64" className="ring-number">{value}</text>
      <text x="60" y="82" className="ring-max">/ {max}</text>
    </svg>
  );
}

export const scoreTone = (score: number) => (score >= 70 ? 'good' : score >= 50 ? 'mid' : 'low');
