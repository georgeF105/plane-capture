import React, {createContext, useState, useCallback} from "react";
import {useLocation} from "./LocationProvider";

export interface GeographicCorners {
  topLeft: [number, number]; // [longitude, latitude]
  topRight: [number, number];
  bottomLeft: [number, number];
  bottomRight: [number, number];
}

export interface GeographicCornersContextType {
  corners: GeographicCorners | undefined;
  updateCorner: (corner: string, longitude: number, latitude: number) => void;
  resetCorners: () => void;
  initializeCorners: () => void;
}

export const GeographicCornersContext = createContext<
  GeographicCornersContextType | undefined
>(undefined);

export default function GeographicCornersProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {latitude, longitude} = useLocation();
  const [corners, setCorners] = useState<GeographicCorners | undefined>(
    undefined
  );

  const initializeCorners = useCallback(() => {
    if (latitude != null && longitude != null) {
      const offset = 0.002; // Small offset around current location
      setCorners({
        topLeft: [longitude - offset, latitude + offset],
        topRight: [longitude + offset, latitude + offset],
        bottomLeft: [longitude - offset, latitude - offset],
        bottomRight: [longitude + offset, latitude - offset],
      });
    }
  }, [latitude, longitude]);

  const updateCorner = useCallback(
    (corner: string, newLongitude: number, newLatitude: number) => {
      setCorners((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          [corner]: [newLongitude, newLatitude],
        };
      });
      console.log(
        `Geographic corner ${corner} moved to: ${newLongitude.toFixed(
          6
        )}, ${newLatitude.toFixed(6)}`
      );
    },
    []
  );

  const resetCorners = useCallback(() => {
    if (latitude != null && longitude != null) {
      const offset = 0.002;
      setCorners({
        topLeft: [longitude - offset, latitude + offset],
        topRight: [longitude + offset, latitude + offset],
        bottomLeft: [longitude - offset, latitude - offset],
        bottomRight: [longitude + offset, latitude - offset],
      });
    }
  }, [latitude, longitude]);

  return (
    <GeographicCornersContext.Provider
      value={{
        corners,
        updateCorner,
        resetCorners,
        initializeCorners,
      }}
    >
      {children}
    </GeographicCornersContext.Provider>
  );
}
