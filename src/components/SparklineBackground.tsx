import React from 'react';

export interface SparklineProps {
  color: 'cyan' | 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'slate';
  type?: 'up' | 'stable' | 'fluctuating' | 'wave';
}

export const SparklineBackground: React.FC<SparklineProps> = ({ color, type = 'up' }) => {
  const colorMap = {
    cyan: {
      stroke: '#06b6d4',
      gradientStart: '#06b6d4',
      glow: 'rgba(6, 182, 212, 0.6)',
    },
    blue: {
      stroke: '#3b82f6',
      gradientStart: '#3b82f6',
      glow: 'rgba(59, 130, 246, 0.6)',
    },
    emerald: {
      stroke: '#10b981',
      gradientStart: '#10b981',
      glow: 'rgba(16, 185, 129, 0.6)',
    },
    amber: {
      stroke: '#f59e0b',
      gradientStart: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.6)',
    },
    rose: {
      stroke: '#f43f5e',
      gradientStart: '#f43f5e',
      glow: 'rgba(244, 63, 94, 0.6)',
    },
    purple: {
      stroke: '#a855f7',
      gradientStart: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.6)',
    },
    slate: {
      stroke: '#94a3b8',
      gradientStart: '#94a3b8',
      glow: 'rgba(148, 163, 184, 0.6)',
    },
  };

  const selected = colorMap[color] || colorMap.cyan;
  const uniqueId = `sparkline-${color}-${type}`;

  // Ultra-smooth rounded SVG Bezier paths
  const paths = {
    up: 'M 0,70 C 30,60 50,65 80,45 C 110,25 130,35 160,18 C 180,8 195,12 210,3',
    stable: 'M 0,50 C 30,35 60,65 90,40 C 120,20 150,55 180,30 C 195,20 205,30 210,22',
    fluctuating: 'M 0,60 C 25,25 55,75 85,30 C 115,60 145,15 175,50 C 195,25 205,35 210,12',
    wave: 'M 0,55 C 40,20 80,80 120,35 C 160,5 185,55 210,25',
  };

  const pathD = paths[type] || paths.up;
  const areaD = `${pathD} L 210,100 L 0,100 Z`;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl z-0 opacity-60 group-hover:opacity-95 transition-all duration-500">
      <svg
        viewBox="0 0 210 100"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          {/* Vertical Neon Gradient Fill */}
          <linearGradient id={`${uniqueId}-grad`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={selected.gradientStart} stopOpacity="0.4" />
            <stop offset="50%" stopColor={selected.gradientStart} stopOpacity="0.12" />
            <stop offset="100%" stopColor={selected.gradientStart} stopOpacity="0" />
          </linearGradient>

          {/* Soft Neon Glow Blur Filter */}
          <filter id={`${uniqueId}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Soft Filled Area Under Curve */}
        <path d={areaD} fill={`url(#${uniqueId}-grad)`} />

        {/* Glowing Rounded Smooth Line */}
        <path
          d={pathD}
          fill="none"
          stroke={selected.stroke}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${uniqueId}-glow)`}
          className="transition-all duration-500 group-hover:stroke-[4px]"
        />

        {/* Pulsing Neon End Marker */}
        <circle
          cx="200"
          cy={type === 'up' ? '8' : type === 'stable' ? '24' : '18'}
          r="4.5"
          fill={selected.stroke}
          className="animate-ping opacity-80"
        />
        <circle
          cx="200"
          cy={type === 'up' ? '8' : type === 'stable' ? '24' : '18'}
          r="3"
          fill="#ffffff"
        />
      </svg>
    </div>
  );
};
