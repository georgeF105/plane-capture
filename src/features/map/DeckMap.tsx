import {DeckGL} from "@deck.gl/react";
import {BitmapLayer, ScatterplotLayer} from "@deck.gl/layers";
import {TileLayer} from "@deck.gl/geo-layers";
import {useDeck} from "../../app/providers/DeckProvider";
import {useLocation} from "../../app/providers/LocationProvider";
import {useCameraLayer} from "../../components/CameraLayer";
import {useCornerMarkersLayer} from "../../components/CornerMarkersLayer";
import type {MapViewState} from "@deck.gl/core";
import {useEffect, useRef, useState, useCallback} from "react";
import type {DeckGLRef} from "@deck.gl/react";
import type {PickingInfo} from "@deck.gl/core";

interface DeckMapProps {
  cameraOpacity?: number;
  corners?: {
    topLeft: [number, number]; // [longitude, latitude]
    topRight: [number, number];
    bottomLeft: [number, number];
    bottomRight: [number, number];
  };
  showCornerMarkers?: boolean;
  onCornerMove?: (corner: string, longitude: number, latitude: number) => void;
}

export default function DeckMap({
  cameraOpacity = 0.7,
  corners,
  showCornerMarkers = false,
  onCornerMove,
}: DeckMapProps) {
  const deckRef = useRef<DeckGLRef | null>(null);
  const {viewState, setViewState, layers} = useDeck();
  const {latitude, longitude, permission} = useLocation();
  const hasInitiallycentered = useRef(false);

  // Drag state for corner markers
  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    draggedCorner: string | null;
  }>({
    isDragging: false,
    draggedCorner: null,
  });

  // Handle corner marker clicks and dragging
  const handleClick = useCallback((info: PickingInfo) => {
    if (info.layer?.id === "corner-markers" && info.object) {
      const cornerData = info.object as {id: string};
      setDragState({
        isDragging: true,
        draggedCorner: cornerData.id,
      });
    }
  }, []);

  const handleDrag = useCallback(
    (info: PickingInfo) => {
      if (dragState.isDragging && dragState.draggedCorner && onCornerMove) {
        const [dragLon, dragLat] = info.coordinate || [
          longitude || 0,
          latitude || 0,
        ];
        onCornerMove(dragState.draggedCorner, dragLon, dragLat);
      }
    },
    [dragState, onCornerMove, latitude, longitude]
  );

  const handleDragEnd = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedCorner: null,
    });
  }, []);

  // Center map on user location when location is available (only once)
  useEffect(() => {
    if (
      latitude !== null &&
      longitude !== null &&
      permission === "granted" &&
      !hasInitiallycentered.current
    ) {
      setViewState({
        longitude,
        latitude,
        zoom: 16, // Zoom in when location is found
        bearing: 0,
        pitch: 0,
      });
      hasInitiallycentered.current = true;
    }
  }, [latitude, longitude, permission, setViewState]);

  // Standard OSM TileLayer - this is the best practice approach
  const tileLayer = new TileLayer({
    id: "osm-tiles",
    data: "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
    minZoom: 0,
    maxZoom: 19,
    tileSize: 256,
    renderSubLayers: (props) => {
      const {tile} = props;
      const {boundingBox} = tile;

      return new BitmapLayer({
        id: `tile-${tile.index.x}-${tile.index.y}-${tile.index.z}`,
        image: tile.data,
        bounds: [
          boundingBox[0][0],
          boundingBox[0][1],
          boundingBox[1][0],
          boundingBox[1][1],
        ] as [number, number, number, number],
      });
    },
  });

  // User location layer (blue dot)
  const userLocationLayer =
    latitude !== null && longitude !== null
      ? new ScatterplotLayer({
          id: "user-location",
          data: [{position: [longitude, latitude]}],
          getPosition: (d: {position: [number, number]}) => d.position,
          getRadius: 8,
          getFillColor: [0, 150, 255, 200], // Blue with some transparency
          getLineColor: [255, 255, 255, 255], // White border
          lineWidthMinPixels: 2,
          radiusMinPixels: 6,
          radiusMaxPixels: 12,
        })
      : null;

  // Camera layer - projected onto the map
  const cameraLayer = useCameraLayer({
    opacity: cameraOpacity,
    corners: corners,
  });

  const cornerMarkersLayer = useCornerMarkersLayer({
    corners: corners,
    isVisible: showCornerMarkers,
  });

  const allLayers = [
    tileLayer,
    cameraLayer,
    cornerMarkersLayer,
    userLocationLayer,
    ...layers,
  ].filter(Boolean);

  return (
    <DeckGL
      ref={deckRef}
      deviceProps={{type: "webgl"}}
      _animate={true}
      initialViewState={viewState}
      viewState={viewState}
      controller={true}
      onViewStateChange={(info) => {
        if (
          "viewState" in info &&
          typeof info.viewState === "object" &&
          "longitude" in info.viewState
        ) {
          setViewState(info.viewState as MapViewState);
        }
      }}
      onClick={handleClick}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      layers={allLayers}
      style={{width: "100vw", height: "100vh"}}
    />
  );
}
