import { useEffect, useRef } from 'react';

export default function ScoreRing({ score, size = 80, strokeWidth = 6, color = '#3b82f6' }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  const circleRef = useRef(null);

  const getColor = (s) => {
    if (s >= 85) return '#10b981'; // emerald
    if (s >= 70) return '#3b82f6'; // blue
    if (s >= 55) return '#f59e0b'; // amber
    return '#ef4444';              // red
  };

  const ringColor = color === 'auto' ? getColor(score) : color;

  // Animate on mount
  useEffect(() => {
    if (!circleRef.current) return;
    circleRef.current.style.strokeDashoffset = circumference.toString();
    requestAnimationFrame(() => {
      if (circleRef.current) {
        circleRef.current.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)';
        circleRef.current.style.strokeDashoffset = offset.toString();
      }
    });
  }, [score]);

  return (
    <div
      className="relative inline-flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Score: ${score} out of 100`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-black text-white leading-none"
          style={{ fontSize: Math.max(size * 0.22, 11) }}
        >
          {score}
        </span>
        <span
          className="text-gray-500 leading-none mt-0.5"
          style={{ fontSize: Math.max(size * 0.12, 9) }}
        >
          /100
        </span>
      </div>
    </div>
  );
}
