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

// Camera parameters
const CAMERA_HEIGHT = 1.5; // meters
const CAMERA_TILT = 60; // degrees from horizontal
const CAMERA_DIRECTION = 0; // degrees from north (0 = north, 90 = east, 180 = south, 270 = west)
const CAMERA_FOV_HORIZONTAL = 70; // degrees (typical phone camera horizontal FOV)
const CAMERA_FOV_VERTICAL = 55; // degrees (typical phone camera vertical FOV)

// Earth radius in meters
const EARTH_RADIUS = 6378137;

/**
 * Calculate the projected ground area of the camera view
 * Returns the corner positions relative to the camera position in meters
 */
function calculateCameraProjection() {
  const tiltRad = (CAMERA_TILT * Math.PI) / 180;
  const fovHorizontalRad = (CAMERA_FOV_HORIZONTAL * Math.PI) / 180;
  const fovVerticalRad = (CAMERA_FOV_VERTICAL * Math.PI) / 180;

  // Calculate angles for the top and bottom edges of the camera view
  const topEdgeAngle = tiltRad + fovVerticalRad / 2; // Upper edge (looking more downward)
  const bottomEdgeAngle = tiltRad - fovVerticalRad / 2; // Lower edge (looking more forward)

  // Calculate the near and far distances on the ground
  // Near distance: where the bottom edge of camera view hits ground
  const nearDistance =
    CAMERA_HEIGHT / Math.tan(Math.max(0.01, bottomEdgeAngle));
  // Far distance: where the top edge of camera view hits ground
  const farDistance = CAMERA_HEIGHT / Math.tan(topEdgeAngle);

  // Calculate the width at near and far distances based on horizontal FOV
  const nearWidth = 2 * nearDistance * Math.tan(fovHorizontalRad / 2);
  const farWidth = 2 * farDistance * Math.tan(fovHorizontalRad / 2);

  console.log("Camera projection calculation:", {
    tiltDegrees: CAMERA_TILT,
    topEdgeAngleDegrees: (topEdgeAngle * 180) / Math.PI,
    bottomEdgeAngleDegrees: (bottomEdgeAngle * 180) / Math.PI,
    nearDistance: nearDistance.toFixed(2) + "m",
    farDistance: farDistance.toFixed(2) + "m",
    nearWidth: nearWidth.toFixed(2) + "m",
    farWidth: farWidth.toFixed(2) + "m",
  });

  // Return the four corners in camera-relative coordinates (x: east-west, y: north-south)
  // Note: In camera view, "top" of image shows far distance, "bottom" shows near distance
  return {
    topLeft: [-nearWidth / 2, nearDistance], // Top of camera view = near distance
    topRight: [nearWidth / 2, nearDistance],
    bottomLeft: [-farWidth / 2, farDistance], // Bottom of camera view = far distance
    bottomRight: [farWidth / 2, farDistance],
  };
}

/**
 * Convert meters to degrees at a given latitude
 */
function metersToDegreesLat(meters: number): number {
  return (meters / EARTH_RADIUS) * (180 / Math.PI);
}

function metersToDegreesLon(meters: number, latitude: number): number {
  const latRad = (latitude * Math.PI) / 180;
  return (meters / (EARTH_RADIUS * Math.cos(latRad))) * (180 / Math.PI);
}

/**
 * Rotate a point around the origin by the given angle in degrees
 */
function rotatePoint(
  x: number,
  y: number,
  angleDegrees: number
): [number, number] {
  const angleRad = (angleDegrees * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);

  return [x * cos - y * sin, x * sin + y * cos];
}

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
      // Calculate camera projection
      const projection = calculateCameraProjection();

      // Convert each corner from camera-relative meters to geographic coordinates
      const geoCorners: GeographicCorners = {
        topLeft: [0, 0],
        topRight: [0, 0],
        bottomLeft: [0, 0],
        bottomRight: [0, 0],
      };

      Object.entries(projection).forEach(([corner, [x, y]]) => {
        // Rotate the point based on camera direction
        const [rotatedX, rotatedY] = rotatePoint(x, y, CAMERA_DIRECTION);

        // Convert to geographic coordinates
        const deltaLat = metersToDegreesLat(rotatedY);
        const deltaLon = metersToDegreesLon(rotatedX, latitude);

        geoCorners[corner as keyof GeographicCorners] = [
          longitude + deltaLon,
          latitude + deltaLat,
        ];
      });

      setCorners(geoCorners);

      console.log("Initialized camera corners based on:", {
        height: CAMERA_HEIGHT,
        tilt: CAMERA_TILT,
        direction: CAMERA_DIRECTION,
        fov: {horizontal: CAMERA_FOV_HORIZONTAL, vertical: CAMERA_FOV_VERTICAL},
        projection: projection,
        geoCorners: geoCorners,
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
    // Use the same calculation as initializeCorners
    initializeCorners();
  }, [initializeCorners]);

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
