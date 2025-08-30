import DeckMap from "../features/map/DeckMap";
import Fab from "../components/Fab";
import PermissionModal from "../components/PermissionModal";
import {useApp} from "../app/providers/AppProvider";
import {useLocation} from "../app/providers/LocationProvider";
import {useEffect, useState} from "react";

export default function Home() {
  const {showToast} = useApp();
  const {permission, watchLocation, error} = useLocation();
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

  return (
    <div className="relative w-screen h-screen">
      <DeckMap />
      <Fab onClick={() => showToast("FAB clicked!")}>+</Fab>

      {showPermissionModal && (
        <PermissionModal
          isOpen={showPermissionModal}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
