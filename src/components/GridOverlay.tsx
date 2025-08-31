interface GridOverlayProps {
  isVisible?: boolean;
  gridSize?: number;
  opacity?: number;
}

export default function GridOverlay({
  isVisible = false,
  gridSize = 50,
  opacity = 0.3,
}: GridOverlayProps) {
  if (!isVisible) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed", // Changed from absolute to fixed
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 50, // Much higher z-index to ensure it's above camera
        opacity: opacity,
      }}
    >
      <svg
        width="100%"
        height="100%"
        style={{
          display: "block",
        }}
      >
        <defs>
          <pattern
            id="alignment-grid"
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`}
              fill="none"
              stroke="#00ff00"
              strokeWidth="1"
              opacity="0.8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#alignment-grid)" />

        {/* Center crosshair - more prominent */}
        <g>
          {/* Horizontal center line */}
          <line
            x1="0"
            y1="50%"
            x2="100%"
            y2="50%"
            stroke="#ff0000"
            strokeWidth="2"
            opacity="0.8"
            strokeDasharray="10,5"
          />
          {/* Vertical center line */}
          <line
            x1="50%"
            y1="0"
            x2="50%"
            y2="100%"
            stroke="#ff0000"
            strokeWidth="2"
            opacity="0.8"
            strokeDasharray="10,5"
          />

          {/* Center circle */}
          <circle
            cx="50%"
            cy="50%"
            r="20"
            fill="none"
            stroke="#ff0000"
            strokeWidth="2"
            opacity="0.9"
          />

          {/* Center dot */}
          <circle cx="50%" cy="50%" r="3" fill="#ff0000" opacity="1" />
        </g>
      </svg>
    </div>
  );
}
