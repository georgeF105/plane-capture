import {useState} from "react";

interface AlignmentToolsProps {
  isVisible?: boolean;
  onToggleGrid?: (enabled: boolean) => void;
  onToggleCorners?: (enabled: boolean) => void;
  onResetAlignment?: () => void;
}

export default function AlignmentTools({
  isVisible = true,
  onToggleGrid,
  onToggleCorners,
  onResetAlignment,
}: AlignmentToolsProps) {
  const [gridEnabled, setGridEnabled] = useState(false);
  const [cornersEnabled, setCornersEnabled] = useState(false);

  if (!isVisible) {
    return null;
  }

  const handleToggleGrid = () => {
    const newState = !gridEnabled;
    setGridEnabled(newState);
    onToggleGrid?.(newState);
  };

  const handleToggleCorners = () => {
    const newState = !cornersEnabled;
    setCornersEnabled(newState);
    onToggleCorners?.(newState);
  };

  const handleReset = () => {
    setGridEnabled(false);
    setCornersEnabled(false);
    onToggleGrid?.(false);
    onToggleCorners?.(false);
    onResetAlignment?.();
  };

  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        borderRadius: "12px",
        padding: "12px",
        zIndex: 1001,
        minWidth: "160px",
      }}
    >
      <div
        style={{
          color: "white",
          fontSize: "12px",
          fontWeight: "bold",
          marginBottom: "4px",
          textAlign: "center",
        }}
      >
        🎯 Alignment
      </div>

      {/* Grid Toggle */}
      <button
        onClick={handleToggleGrid}
        style={{
          backgroundColor: gridEnabled ? "#10b981" : "#374151",
          color: "white",
          border: "none",
          borderRadius: "8px",
          padding: "8px 12px",
          fontSize: "12px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          if (!gridEnabled) {
            e.currentTarget.style.backgroundColor = "#4b5563";
          }
        }}
        onMouseLeave={(e) => {
          if (!gridEnabled) {
            e.currentTarget.style.backgroundColor = "#374151";
          }
        }}
      >
        <span>📐</span>
        <span>Grid</span>
      </button>

      {/* Corner Markers Toggle */}
      <button
        onClick={handleToggleCorners}
        style={{
          backgroundColor: cornersEnabled ? "#10b981" : "#374151",
          color: "white",
          border: "none",
          borderRadius: "8px",
          padding: "8px 12px",
          fontSize: "12px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          if (!cornersEnabled) {
            e.currentTarget.style.backgroundColor = "#4b5563";
          }
        }}
        onMouseLeave={(e) => {
          if (!cornersEnabled) {
            e.currentTarget.style.backgroundColor = "#374151";
          }
        }}
      >
        <span>📍</span>
        <span>Corners</span>
      </button>

      {/* Reset Button */}
      <button
        onClick={handleReset}
        style={{
          backgroundColor: "#dc2626",
          color: "white",
          border: "none",
          borderRadius: "8px",
          padding: "8px 12px",
          fontSize: "12px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#b91c1c";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "#dc2626";
        }}
      >
        <span>🔄</span>
        <span>Reset</span>
      </button>
    </div>
  );
}
