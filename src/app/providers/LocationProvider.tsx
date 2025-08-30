import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: string | null;
  permission: "prompt" | "granted" | "denied" | null;
  isWatching: boolean;
}

interface LocationContextProps extends LocationState {
  requestLocation: () => void;
  watchLocation: () => void;
  stopWatching: () => void;
}

const LocationContext = createContext<LocationContextProps | undefined>(
  undefined
);

export const LocationProvider = ({children}: {children: ReactNode}) => {
  const [state, setState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    permission: null,
    isWatching: false,
  });
  const [watchId, setWatchId] = useState<number | null>(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({...prev, error: "Geolocation is not supported"}));
      return;
    }

    setState((prev) => ({...prev, permission: "prompt", error: null}));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          permission: "granted",
          error: null,
        }));
      },
      (error) => {
        setState((prev) => ({
          ...prev,
          error: error.message,
          permission: "denied",
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  }, []);

  const watchLocation = useCallback(() => {
    if (!navigator.geolocation || state.isWatching) return;

    const id = navigator.geolocation.watchPosition(
      (position) => {
        setState((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          permission: "granted",
          error: null,
          isWatching: true,
        }));
      },
      (error) => {
        setState((prev) => ({
          ...prev,
          error: error.message,
          permission: "denied",
          isWatching: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000, // 1 minute
      }
    );

    setWatchId(id);
  }, [state.isWatching]);

  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setState((prev) => ({...prev, isWatching: false}));
    }
  }, [watchId]);

  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return (
    <LocationContext.Provider
      value={{
        ...state,
        requestLocation,
        watchLocation,
        stopWatching,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocation must be used within LocationProvider");
  return ctx;
};
