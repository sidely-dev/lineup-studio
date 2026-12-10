import React, { useId } from 'react';

export default function PlayerToken({
  number,
  name,
  x,
  y,
  color = '#d32f2f',
  isPlaying,
  kit = {
    primary: '#dc2626',
    secondary: '#ffffff',
    accent: '#991b1b',
    numberColor: '#0f172a',
    numberBg: '#ffffff',
    pattern: 'stripes',
  },
  isSelected = false,
  isDragging = false,
  onPointerDown,
  onClick,
}) {
  // Unique SVG ID per player so patterns & clipPaths never clash between Home & Away
  const uid = useId().replace(/:/g, '');
  const clipId = `jersey-clip-${uid}`;
  const patternId = `jersey-pattern-${uid}`;

  // Clean jersey silhouette path centered around (0, 0)
  const jerseyPath =
    'M -12,-22 L -6,-24 Q 0,-19 6,-24 L 12,-22 L 26,-12 L 21,-2 L 14,-6 L 14,20 Q 0,23 -14,20 L -14,-6 L -21,-2 L -26,-12 Z';

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onPointerDown={onPointerDown}
      onClick={onClick}
      style={{
        cursor: isDragging ? 'grabbing' : 'grab',
        transition: isDragging || isPlaying ? 'none' : 'transform 0.4s ease-in-out',
      }}
    >
      <defs>
        {/* Clip path shaped like the jersey */}
        <clipPath id={clipId}>
          <path d={jerseyPath} />
        </clipPath>

        {/* Pattern definitions */}
        {kit.pattern === 'stripes' && (
          <pattern id={patternId} width="8" height="48" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="4" height="48" fill={kit.primary} />
            <rect x="4" y="0" width="4" height="48" fill={kit.secondary} />
          </pattern>
        )}

        {kit.pattern === 'hoops' && (
          <pattern id={patternId} width="56" height="10" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="56" height="5" fill={kit.primary} />
            <rect x="0" y="5" width="56" height="5" fill={kit.secondary} />
          </pattern>
        )}

        {kit.pattern === 'halves' && (
          <pattern id={patternId} x="-28" width="56" height="48" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="28" height="48" fill={kit.primary} />
            <rect x="28" y="0" width="28" height="48" fill={kit.secondary} />
          </pattern>
        )}
      </defs>

      {/* 1. Active Selection Ring (glows when clicked for editing) */}
      {(isSelected || isDragging) && (
        <circle
          cx="0"
          cy="2"
          r="30"
          fill="rgba(56, 189, 248, 0.15)"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray={isSelected && !isDragging ? '4 3' : 'none'}
        />
      )}

      {/* 2. Ground Shadow under Player */}
      <ellipse cx="0" cy="22" rx="14" ry="4" fill="rgba(0, 0, 0, 0.4)" />

      {/* 3. Jersey Base & Pattern Fill */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          x="-28"
          y="-26"
          width="56"
          height="52"
          fill={
            ['stripes', 'hoops', 'halves'].includes(kit.pattern)
              ? `url(#${patternId})`
              : kit.primary
          }
        />

        {/* Diagonal Sash Overlay */}
        {kit.pattern === 'sash' && (
          <polygon points="-24,-24 -10,-24 24,22 10,22" fill={kit.secondary} />
        )}

        {/* Contrasting Sleeve Cuffs */}
        <line x1="-26" y1="-12" x2="-21" y2="-2" stroke={kit.accent} strokeWidth="4" />
        <line x1="26" y1="-12" x2="21" y2="-2" stroke={kit.accent} strokeWidth="4" />
      </g>

      {/* 4. Crisp Jersey Outline & V-Neck Collar */}
      <path
        d={jerseyPath}
        fill="none"
        stroke={isDragging ? '#38bdf8' : '#0f172a'}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M -6,-24 L 0,-17 L 6,-24"
        fill="none"
        stroke={kit.accent}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* 5. Squad Number Badge (keeps numbers readable over stripes/sashes) */}
      {kit.numberBg && kit.numberBg !== 'transparent' && (
        <circle cx="0" cy="2" r="9.5" fill={kit.numberBg} opacity="0.92" />
      )}
      <text
        x="0"
        y="6.5"
        textAnchor="middle"
        fill={kit.numberColor}
        fontSize="12.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {number}
      </text>

      {/* 6. Broadcast Player Nameplate */}
      <g transform="translate(0, 27)">
        <rect
          x="-44"
          y="0"
          width="88"
          height="18"
          rx="4"
          fill="rgba(15, 23, 42, 0.9)"
          stroke="rgba(255, 255, 255, 0.15)"
          strokeWidth="1"
        />
        {/* Left Team Color Accent Strip on Nameplate */}
        <rect x="-44" y="0" width="4" height="18" rx="2" fill={kit.primary} />
        <text
          x="2"
          y="12.5"
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.3px"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          {name}
        </text>
      </g>
    </g>
  );
}
