import DeckMap from "../features/map/DeckMap";
import Fab from "../components/Fab";
import PermissionModal from "../components/PermissionModal";
import CameraControls from "../components/CameraControls";
import AlignmentTools from "../components/AlignmentTools";
import GridOverlay from "../components/GridOverlay";
import CameraDebugThumbnail from "../components/CameraDebugThumbnail";
import GeographicCornersProvider from "../app/providers/GeographicCornersProvider";
import {useGeographicCorners} from "../app/providers/useGeographicCorners";
import {useApp} from "../app/providers/AppProvider";
import {useLocation} from "../app/providers/LocationProvider";
import {useCamera} from "../app/providers/CameraProvider";
import {useEffect, useState} from "react";

function HomeContent() {
  const {showToast} = useApp();
  const {permission, watchLocation, error, latitude, longitude} = useLocation();
  const {isActive, startCamera, stopCamera, isLoading, opacity} = useCamera();
  const {initializeCorners, resetCorners} = useGeographicCorners();
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // Alignment tools state
  const [showGrid, setShowGrid] = useState(false);
  const [showCorners, setShowCorners] = useState(false);
  const [perspectiveMode, setPerspectiveMode] = useState(false);

  // Initialize geographic corners when location is available
  useEffect(() => {
    if (latitude != null && longitude != null) {
      initializeCorners();
    }
  }, [latitude, longitude, initializeCorners]);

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
    // Reset geographic corners to default positions
    resetCorners();
    showToast("Alignment tools reset");
  };

  return (
    <div className="relative w-screen h-screen">
      <DeckMap
        cameraOpacity={opacity}
        showCornerMarkers={showCorners && perspectiveMode}
      />

      {/* Alignment overlays - only show when camera is active */}
      {isActive && (
        <>
          <GridOverlay isVisible={showGrid} />
          {/* Using map-based corner markers instead of DOM overlay */}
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

export default function Home() {
  return (
    <GeographicCornersProvider>
      <HomeContent />
    </GeographicCornersProvider>
  );
}
