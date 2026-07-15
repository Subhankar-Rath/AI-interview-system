import { useEffect, useRef, useState } from 'react';

export default function MetricBar({ label, score, color = 'auto' }) {
  const [animated, setAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const getColor = (s) => {
    if (s >= 80) return '#10b981'; // emerald
    if (s >= 60) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const barColor = color === 'auto' ? getColor(score) : color;

  const getLabel = (s) => {
    if (s >= 85) return { text: 'Excellent', cls: 'text-emerald-400' };
    if (s >= 70) return { text: 'Good', cls: 'text-primary-400' };
    if (s >= 55) return { text: 'Average', cls: 'text-amber-400' };
    return { text: 'Needs Work', cls: 'text-red-400' };
  };

  const lvl = getLabel(score);

  return (
    <div ref={ref} className="group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-600 text-gray-200 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold ${lvl.cls}`}>{lvl.text}</span>
          <span
            className="text-sm font-bold font-mono"
            style={{ color: barColor }}
          >
            {score}%
          </span>
        </div>
      </div>
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{
            width: animated ? `${score}%` : '0%',
            background: `linear-gradient(90deg, ${barColor}cc, ${barColor})`,
          }}
        />
      </div>
    </div>
  );
}
