import DeckMap from "../features/map/DeckMap";
import Fab from "../components/Fab";
import PermissionModal from "../components/PermissionModal";
import CameraOverlay from "../components/CameraOverlay";
import CameraControls from "../components/CameraControls";
import {useApp} from "../app/providers/AppProvider";
import {useLocation} from "../app/providers/LocationProvider";
import {useCamera} from "../app/providers/CameraProvider";
import {useEffect, useState} from "react";

export default function Home() {
  const {showToast} = useApp();
  const {permission, watchLocation, error} = useLocation();
  const {isActive, startCamera, stopCamera, isLoading, opacity} = useCamera();
  const [showPermissionModal, setShowPermissionModal] = useState(false);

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

  return (
    <div className="relative w-screen h-screen">
      <DeckMap />
      <CameraOverlay opacity={opacity} />
      <CameraControls />
      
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
