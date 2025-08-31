import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

interface CameraState {
  stream: MediaStream | null;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  facingMode: "user" | "environment";
  hasPermission: boolean;
  opacity: number;
}

interface CameraContextProps extends CameraState {
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  switchCamera: () => Promise<void>;
  captureFrame: () => string | null;
  setOpacity: (opacity: number) => void;
}

const CameraContext = createContext<CameraContextProps | undefined>(undefined);

export const CameraProvider = ({children}: {children: ReactNode}) => {
  const [state, setState] = useState<CameraState>({
    stream: null,
    isActive: false,
    isLoading: false,
    error: null,
    facingMode: "environment", // Default to back camera
    hasPermission: false,
    opacity: 0.7, // Default opacity
  });

  const stopCamera = useCallback(() => {
    if (state.stream) {
      state.stream.getTracks().forEach((track) => track.stop());
    }
    setState((prev) => ({
      ...prev,
      stream: null,
      isActive: false,
      isLoading: false,
      error: null,
    }));
  }, [state.stream]);

  const startCamera = useCallback(async () => {
    setState((prev) => ({...prev, isLoading: true, error: null}));

    try {
      // Check if browser supports getUserMedia
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera not supported in this browser");
      }

      // Stop any existing stream
      if (state.stream) {
        state.stream.getTracks().forEach((track) => track.stop());
      }

      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: state.facingMode,
          width: {ideal: 1920},
          height: {ideal: 1080},
        },
        audio: false,
      });

      setState((prev) => ({
        ...prev,
        stream,
        isActive: true,
        isLoading: false,
        hasPermission: true,
        error: null,
      }));
    } catch (error) {
      console.error("Camera access error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to access camera";
      setState((prev) => ({
        ...prev,
        stream: null,
        isActive: false,
        isLoading: false,
        hasPermission: false,
        error: errorMessage,
      }));
    }
  }, [state.facingMode, state.stream]);

  const switchCamera = useCallback(async () => {
    const newFacingMode = state.facingMode === "user" ? "environment" : "user";
    setState((prev) => ({...prev, facingMode: newFacingMode}));

    if (state.isActive) {
      // Restart camera with new facing mode
      await startCamera();
    }
  }, [state.facingMode, state.isActive, startCamera]);

  const captureFrame = useCallback((): string | null => {
    if (!state.stream || !state.isActive) {
      return null;
    }

    try {
      // Create a canvas to capture the current frame
      const video = document.querySelector("video") as HTMLVideoElement;
      if (!video) return null;

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.drawImage(video, 0, 0);
      return canvas.toDataURL("image/jpeg", 0.8);
    } catch (error) {
      console.error("Failed to capture frame:", error);
      return null;
    }
  }, [state.stream, state.isActive]);

  const setOpacity = useCallback((opacity: number) => {
    setState((prev) => ({
      ...prev,
      opacity: Math.max(0.1, Math.min(1, opacity)),
    }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (state.stream) {
        state.stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [state.stream]);

  return (
    <CameraContext.Provider
      value={{
        ...state,
        startCamera,
        stopCamera,
        switchCamera,
        captureFrame,
        setOpacity,
      }}
    >
      {children}
    </CameraContext.Provider>
  );
};

export const useCamera = () => {
  const ctx = useContext(CameraContext);
  if (!ctx) throw new Error("useCamera must be used within CameraProvider");
  return ctx;
};
