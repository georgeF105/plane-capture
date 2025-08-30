import {useState} from "react";
import {Modal} from "./Modal";
import {useApp} from "../app/providers/AppProvider";
import {useLocation} from "../app/providers/LocationProvider";

interface PermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PermissionModal({
  isOpen,
  onClose,
}: PermissionModalProps) {
  const {showToast} = useApp();
  const {requestLocation} = useLocation();
  const [isRequesting, setIsRequesting] = useState(false);

  const requestPermissions = async () => {
    console.log("requestPermissions called - button click working!");
    setIsRequesting(true);

    // Request camera permission first (for later use)
    try {
      await navigator.mediaDevices
        .getUserMedia({
          video: {facingMode: "environment"},
        })
        .then((stream) => {
          // Stop the stream immediately - we just wanted to check permission
          stream.getTracks().forEach((track) => track.stop());
        });
      console.log("Camera permission granted");
      showToast("Camera permission granted!");
    } catch (cameraError) {
      console.warn("Camera permission denied:", cameraError);
      showToast(
        "Camera permission denied. You can still pick locations manually."
      );
    }

    // Request geolocation permission using the LocationProvider
    try {
      console.log("Requesting location permission");
      requestLocation();
      showToast("Requesting location access...");
    } catch (locationError) {
      console.error("Location permission error:", locationError);
      showToast(
        "Location permission failed. You can still pick locations manually."
      );
    }

    setIsRequesting(false);
    onClose();
  };

  const skipPermissions = () => {
    showToast("Permissions skipped. You can pick locations manually.");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div style={{padding: "24px"}}>
        <div style={{textAlign: "center", marginBottom: "24px"}}>
          <div
            style={{
              margin: "0 auto",
              width: "64px",
              height: "64px",
              backgroundColor: "#dbeafe",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <svg
              style={{width: "32px", height: "32px", color: "#2563eb"}}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: "600",
              color: "#111827",
              marginBottom: "8px",
              margin: 0,
            }}
          >
            Location & Camera Access
          </h2>
          <p style={{color: "#6b7280", margin: 0}}>
            Plane Capture needs access to your location and camera to provide
            the best experience. Location helps center the map, and camera
            enables photo capture.
          </p>
        </div>

        <div style={{marginBottom: "12px"}}>
          <button
            onClick={requestPermissions}
            disabled={isRequesting}
            style={{
              width: "100%",
              backgroundColor: isRequesting ? "#9ca3af" : "#2563eb",
              color: "white",
              fontWeight: "500",
              padding: "8px 16px",
              borderRadius: "8px",
              boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
              border: "none",
              cursor: isRequesting ? "not-allowed" : "pointer",
              opacity: isRequesting ? 0.5 : 1,
              marginBottom: "12px",
            }}
          >
            {isRequesting ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: "16px",
                    height: "16px",
                    border: "2px solid white",
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    marginRight: "8px",
                  }}
                ></div>
                Requesting Permissions...
              </div>
            ) : (
              "Allow Access"
            )}
          </button>

          <button
            onClick={skipPermissions}
            disabled={isRequesting}
            style={{
              width: "100%",
              backgroundColor: isRequesting ? "#f3f4f6" : "#f3f4f6",
              color: isRequesting ? "#9ca3af" : "#374151",
              fontWeight: "500",
              padding: "8px 16px",
              borderRadius: "8px",
              boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
              border: "none",
              cursor: isRequesting ? "not-allowed" : "pointer",
              opacity: isRequesting ? 0.5 : 1,
            }}
          >
            Skip for Now
          </button>
        </div>

        <div
          style={{
            marginTop: "16px",
            fontSize: "12px",
            color: "#6b7280",
            textAlign: "center",
          }}
        >
          <p style={{margin: 0}}>
            You can always change permissions in your browser settings later.
          </p>
        </div>
      </div>
    </Modal>
  );
}
