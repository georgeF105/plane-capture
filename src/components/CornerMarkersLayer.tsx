import {ScatterplotLayer} from "@deck.gl/layers";
import {useMemo} from "react";
import {useLocation} from "../app/providers/LocationProvider";

interface CornerMarkersLayerProps {
  corners?: {
    topLeft: [number, number]; // [longitude, latitude]
    topRight: [number, number];
    bottomLeft: [number, number];
    bottomRight: [number, number];
  };
  isVisible?: boolean;
  onCornerMove?: (corner: string, longitude: number, latitude: number) => void;
}

interface CornerMarkerData {
  id: string;
  position: [number, number];
  color: [number, number, number, number];
}

export function useCornerMarkersLayer({
  corners,
  isVisible = false,
}: CornerMarkersLayerProps) {
  const {latitude, longitude} = useLocation();

  const layer = useMemo(() => {
    if (!isVisible || !corners || latitude == null || longitude == null) {
      return null;
    }

    // Create corner markers data
    const cornerData: CornerMarkerData[] = [
      {
        id: "topLeft",
        position: corners.topLeft,
        color: [255, 0, 0, 255], // Red
      },
      {
        id: "topRight",
        position: corners.topRight,
        color: [0, 255, 0, 255], // Green
      },
      {
        id: "bottomRight",
        position: corners.bottomRight,
        color: [0, 0, 255, 255], // Blue
      },
      {
        id: "bottomLeft",
        position: corners.bottomLeft,
        color: [255, 255, 0, 255], // Yellow
      },
    ];

    return new ScatterplotLayer({
      id: "corner-markers",
      data: cornerData,
      getPosition: (d: CornerMarkerData) => d.position,
      getRadius: 15,
      getFillColor: (d: CornerMarkerData) => d.color,
      getLineColor: [255, 255, 255, 255], // White border
      lineWidthMinPixels: 3,
      radiusMinPixels: 12,
      radiusMaxPixels: 25,
      pickable: true,
    });
  }, [corners, isVisible, latitude, longitude]);

  return layer;
}
