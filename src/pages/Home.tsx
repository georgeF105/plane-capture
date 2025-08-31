import DeckMap from "../features/map/DeckMap";
import Fab from "../components/Fab";
import PermissionModal from "../components/PermissionModal";
import CameraOverlay from "../components/CameraOverlay";
import PerspectiveTransform from "../components/PerspectiveTransform";
import CameraControls from "../components/CameraControls";
import AlignmentTools from "../components/AlignmentTools";
import GridOverlay from "../components/GridOverlay";
import CornerMarkers from "../components/CornerMarkers";
import CameraDebugThumbnail from "../components/CameraDebugThumbnail";
import {useApp} from "../app/providers/AppProvider";
import {useLocation} from "../app/providers/LocationProvider";
import {useCamera} from "../app/providers/CameraProvider";
import {useEffect, useState} from "react";

export default function Home() {
  const {showToast} = useApp();
  const {permission, watchLocation, error} = useLocation();
  const {isActive, startCamera, stopCamera, isLoading, opacity} = useCamera();
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // Alignment tools state
  const [showGrid, setShowGrid] = useState(false);
  const [showCorners, setShowCorners] = useState(false);
  const [perspectiveMode, setPerspectiveMode] = useState(false);
  const [cornerPositions, setCornerPositions] = useState({
    topLeft: {x: 20, y: 20},
    topRight: {x: 80, y: 20},
    bottomLeft: {x: 20, y: 80},
    bottomRight: {x: 80, y: 80},
  });

  // Show permission modal on app start if permission not yet determined
  useEffect(() => {
    if (permission === null) {
      setShowPermissionModal(true);
    } else if (permission === "granted") {
      watchLocation(); // Start watching location when granted
    }
  }, [permission, watchLocation]);

  // Show error toast if location request fails
  useEffect(() => {
    if (error) {
      showToast(`Location error: ${error}`);
    }
  }, [error, showToast]);

  const handleModalClose = () => {
    setShowPermissionModal(false);
  };

  const handleCameraToggle = async () => {
    if (isLoading) return; // Prevent multiple calls while loading

    if (isActive) {
      stopCamera();
      showToast("Camera stopped");
    } else {
      await startCamera();
      showToast("Starting camera...");
    }
  };

  // Alignment tool handlers
  const handleToggleGrid = (enabled: boolean) => {
    setShowGrid(enabled);
    showToast(`Grid overlay ${enabled ? "enabled" : "disabled"}`);
  };

  const handleToggleCorners = (enabled: boolean) => {
    setShowCorners(enabled);
    setPerspectiveMode(enabled); // Enable perspective transform when corners are shown
    showToast(`Corner markers ${enabled ? "enabled" : "disabled"}`);
  };

  const handleResetAlignment = () => {
    setShowGrid(false);
    setShowCorners(false);
    setPerspectiveMode(false);
    setCornerPositions({
      topLeft: {x: 20, y: 20},
      topRight: {x: 80, y: 20},
      bottomLeft: {x: 20, y: 80},
      bottomRight: {x: 80, y: 80},
    });
    showToast("Alignment tools reset");
  };

  const handleCornerMove = (corner: string, x: number, y: number) => {
    setCornerPositions((prev) => ({
      ...prev,
      [corner]: {x, y},
    }));
    console.log(
      `Corner ${corner} moved to: ${x.toFixed(1)}%, ${y.toFixed(1)}%`
    );
  };

  return (
    <div className="relative w-screen h-screen">
      <DeckMap
        cameraCorners={perspectiveMode ? cornerPositions : undefined}
        cameraOpacity={opacity}
      />

      {/* Remove camera overlays since camera is now in deck.gl */}
      {/* Camera overlay - use perspective transform when corners are active */}
      {/* {perspectiveMode ? (
        <PerspectiveTransform 
          opacity={opacity} 
          corners={cornerPositions}
          enabled={showCorners}
        />
      ) : (
        <CameraOverlay opacity={opacity} />
      )} */}

      {/* Alignment overlays - only show when camera is active */}
      {isActive && (
        <>
          <GridOverlay isVisible={showGrid} />
          <CornerMarkers
            isVisible={showCorners}
            onCornerMove={handleCornerMove}
            initialCorners={cornerPositions}
          />
        </>
      )}

      <CameraControls />

      {/* Debug thumbnail - always show when camera is active */}
      <CameraDebugThumbnail />

      {/* Alignment tools - only show when camera is active */}
      {isActive && (
        <AlignmentTools
          onToggleGrid={handleToggleGrid}
          onToggleCorners={handleToggleCorners}
          onResetAlignment={handleResetAlignment}
        />
      )}

      <Fab onClick={handleCameraToggle}>
        {isLoading ? "⏳" : isActive ? "📹" : "📷"}
      </Fab>

      {showPermissionModal && (
        <PermissionModal
          isOpen={showPermissionModal}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
