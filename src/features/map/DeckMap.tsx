import {DeckGL} from "@deck.gl/react";
import {BitmapLayer, ScatterplotLayer} from "@deck.gl/layers";
import {TileLayer} from "@deck.gl/geo-layers";
import {useDeck} from "../../app/providers/DeckProvider";
import {useLocation} from "../../app/providers/LocationProvider";
import {useCameraLayer} from "../../components/CameraLayer";
import {useCornerMarkersLayer} from "../../components/CornerMarkersLayer";
import {useEffect, useRef} from "react";
import type {DeckGLRef} from "@deck.gl/react";
import type {MapViewState} from "@deck.gl/core";

interface DeckMapProps {
  cameraOpacity?: number;
  showCornerMarkers?: boolean;
}

export default function DeckMap({
  cameraOpacity = 0.7,
  showCornerMarkers = false,
}: DeckMapProps) {
  const deckRef = useRef<DeckGLRef | null>(null);
  const {viewState, setViewState, layers} = useDeck();
  const {latitude, longitude, permission} = useLocation();
  const hasInitiallycentered = useRef(false);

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
        zoom: 16,
        bearing: 0,
        pitch: 0,
      });
      hasInitiallycentered.current = true;
    }
  }, [latitude, longitude, permission, setViewState]);

  // Standard OSM TileLayer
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
  });

  const cornerMarkersLayer = useCornerMarkersLayer({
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
      initialViewState={{...viewState, minZoom: 1, maxZoom: 24}}
      viewState={{...viewState, minZoom: 1, maxZoom: 24}}
      controller={{
        dragMode: "pan",
        touchZoom: true,
        touchRotate: true,
        keyboard: true,
        doubleClickZoom: true,
        scrollZoom: true,
      }}
      onViewStateChange={(info) => {
        if (
          "viewState" in info &&
          typeof info.viewState === "object" &&
          "longitude" in info.viewState
        ) {
          setViewState(info.viewState as MapViewState);
        }
      }}
      layers={allLayers}
      style={{width: "100vw", height: "100vh"}}
    />
  );
}
