import {useState, useEffect} from "react";

interface CornerMarkersProps {
  isVisible?: boolean;
  onCornerMove?: (corner: string, x: number, y: number) => void;
  initialCorners?: Record<string, CornerPosition>;
}

interface CornerPosition {
  x: number;
  y: number;
}

export default function CornerMarkers({
  isVisible = false,
  onCornerMove,
  initialCorners,
}: CornerMarkersProps) {
  const [corners, setCorners] = useState<Record<string, CornerPosition>>(
    initialCorners || {
      topLeft: {x: 20, y: 20},
      topRight: {x: 80, y: 20},
      bottomLeft: {x: 20, y: 80},
      bottomRight: {x: 80, y: 80},
    }
  );

  const [dragging, setDragging] = useState<string | null>(null);

  // Sync corners with initialCorners prop
  useEffect(() => {
    if (initialCorners) {
      setCorners(initialCorners);
    }
  }, [initialCorners]);

  if (!isVisible) {
    return null;
  }

  const handleMouseDown = (corner: string) => {
    setDragging(corner);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newPosition = {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };

    setCorners((prev) => ({
      ...prev,
      [dragging]: newPosition,
    }));

    onCornerMove?.(dragging, newPosition.x, newPosition.y);
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  const cornerNames = Object.keys(corners);

  return (
    <div
      style={{
        position: "fixed", // Changed from absolute to fixed
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: dragging ? "auto" : "auto", // Always allow pointer events for corner interaction
        zIndex: 60, // Higher than grid overlay
        cursor: dragging ? "grabbing" : "default",
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Corner connection lines */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
        }}
      >
        <polygon
          points={`${corners.topLeft.x}%,${corners.topLeft.y}% ${corners.topRight.x}%,${corners.topRight.y}% ${corners.bottomRight.x}%,${corners.bottomRight.y}% ${corners.bottomLeft.x}%,${corners.bottomLeft.y}%`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="8,4"
          opacity="0.8"
        />
      </svg>

      {/* Corner markers */}
      {cornerNames.map((cornerName) => {
        const corner = corners[cornerName];
        return (
          <div
            key={cornerName}
            style={{
              position: "absolute",
              left: `${corner.x}%`,
              top: `${corner.y}%`,
              transform: "translate(-50%, -50%)",
              width: "24px",
              height: "24px",
              backgroundColor: "#fbbf24",
              border: "3px solid white",
              borderRadius: "50%",
              cursor: "grab",
              pointerEvents: "auto",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              transition: dragging === cornerName ? "none" : "all 0.2s ease",
            }}
            onMouseDown={() => handleMouseDown(cornerName)}
            onMouseEnter={(e) => {
              if (!dragging) {
                e.currentTarget.style.transform =
                  "translate(-50%, -50%) scale(1.2)";
                e.currentTarget.style.backgroundColor = "#f59e0b";
              }
            }}
            onMouseLeave={(e) => {
              if (!dragging) {
                e.currentTarget.style.transform =
                  "translate(-50%, -50%) scale(1)";
                e.currentTarget.style.backgroundColor = "#fbbf24";
              }
            }}
            title={`${cornerName} corner - drag to adjust`}
          >
            {/* Corner label */}
            <div
              style={{
                position: "absolute",
                top: "-30px",
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "10px",
                color: "white",
                backgroundColor: "rgba(0,0,0,0.7)",
                padding: "2px 6px",
                borderRadius: "4px",
                whiteSpace: "nowrap",
                pointerEvents: "none",
              }}
            >
              {cornerName.replace(/([A-Z])/g, " $1").trim()}
            </div>
          </div>
        );
      })}
    </div>
  );
}
