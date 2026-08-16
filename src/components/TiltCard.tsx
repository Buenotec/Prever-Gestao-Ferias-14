import React, { useState, useRef } from 'react';
import { SparklineBackground, SparklineProps } from './SparklineBackground';

export interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number; // max tilt degrees (default 14)
  scale?: number; // scale on hover (default 1.03)
  perspective?: number; // perspective in px (default 1000)
  accentColor?: 'cyan' | 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'slate';
  glowIntensity?: 'low' | 'medium' | 'high';
  showSparkline?: boolean;
  sparklineType?: 'up' | 'stable' | 'fluctuating' | 'wave';
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  onClick,
  maxTilt = 15,
  scale = 1.03,
  perspective = 1000,
  accentColor = 'cyan',
  showSparkline = false,
  sparklineType = 'up',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [glarePos, setGlarePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate 3D tilt rotation based on mouse coordinates relative to center
    const rotateX = -((y - centerY) / centerY) * maxTilt;
    const rotateY = ((x - centerX) / centerX) * maxTilt;

    setRotate({ x: rotateX, y: rotateY });
    setGlarePos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
    setGlarePos({ x: 50, y: 50 });
  };

  const accentStyles = {
    cyan: {
      hoverBorder: 'border-cyan-400/80',
      glowShadow: 'shadow-[0_0_35px_rgba(6,182,212,0.4)]',
      glareColor: 'rgba(6, 182, 212, 0.25)',
      lightBeam: 'from-cyan-100/40 via-white/50 to-transparent'
    },
    blue: {
      hoverBorder: 'border-blue-400/80',
      glowShadow: 'shadow-[0_0_35px_rgba(59,130,246,0.4)]',
      glareColor: 'rgba(59, 130, 246, 0.25)',
      lightBeam: 'from-blue-100/40 via-white/50 to-transparent'
    },
    emerald: {
      hoverBorder: 'border-emerald-400/80',
      glowShadow: 'shadow-[0_0_35px_rgba(16,185,129,0.4)]',
      glareColor: 'rgba(16, 185, 129, 0.25)',
      lightBeam: 'from-emerald-100/40 via-white/50 to-transparent'
    },
    amber: {
      hoverBorder: 'border-amber-400/80',
      glowShadow: 'shadow-[0_0_35px_rgba(245,158,11,0.4)]',
      glareColor: 'rgba(245, 158, 11, 0.25)',
      lightBeam: 'from-amber-100/40 via-white/50 to-transparent'
    },
    rose: {
      hoverBorder: 'border-rose-400/80',
      glowShadow: 'shadow-[0_0_35px_rgba(244,63,94,0.4)]',
      glareColor: 'rgba(244, 63, 94, 0.25)',
      lightBeam: 'from-rose-100/40 via-white/50 to-transparent'
    },
    purple: {
      hoverBorder: 'border-purple-400/80',
      glowShadow: 'shadow-[0_0_35px_rgba(168,85,247,0.4)]',
      glareColor: 'rgba(168, 85, 247, 0.25)',
      lightBeam: 'from-purple-100/40 via-white/50 to-transparent'
    },
    slate: {
      hoverBorder: 'border-slate-500/80',
      glowShadow: 'shadow-[0_0_30px_rgba(148,163,184,0.25)]',
      glareColor: 'rgba(255, 255, 255, 0.15)',
      lightBeam: 'from-white/30 via-white/50 to-transparent'
    }
  };

  const currentAccent = accentStyles[accentColor];

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative perspective-1000 cursor-pointer select-none transition-all duration-300 ${className}`}
    >
      <div
        className={`relative w-full h-full rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-xl transition-all duration-200 ease-out preserve-3d overflow-hidden ${
          isHovered ? `${currentAccent.hoverBorder} ${currentAccent.glowShadow}` : 'hover:border-slate-700 shadow-xl'
        }`}
        style={{
          transform: isHovered
            ? `perspective(${perspective}px) rotateX(${rotate.x.toFixed(2)}deg) rotateY(${rotate.y.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`
            : `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* 📈 NEON GRADIENT CURVED SPARKLINE GRAPH IN BACKGROUND */}
        {showSparkline && (
          <SparklineBackground color={accentColor} type={sparklineType} />
        )}

        {/* ⚡ LIGHT BEAM SWEEP ON HOVER */}
        <div
          className={`absolute -inset-full pointer-events-none z-20 transition-opacity duration-500 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className={`w-1/3 h-[300%] bg-gradient-to-r ${currentAccent.lightBeam} transform -rotate-45 animate-shine-beam`}
          />
        </div>

        {/* 🌟 MOUSE DYNAMIC RADIAL LIGHT REFLECTION */}
        {isHovered && (
          <div
            className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300"
            style={{
              background: `radial-gradient(400px circle at ${glarePos.x}% ${glarePos.y}%, ${currentAccent.glareColor}, transparent 70%)`
            }}
          />
        )}

        {/* Card Content with subtle 3D Z-elevation */}
        <div className="relative z-10 w-full h-full p-5 flex flex-col justify-between space-y-3" style={{ transform: isHovered ? 'translateZ(10px)' : 'none' }}>
          {children}
        </div>
      </div>
    </div>
  );
};
