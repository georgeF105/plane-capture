import {DeckGL} from "@deck.gl/react";
import {BitmapLayer, ScatterplotLayer} from "@deck.gl/layers";
import {TileLayer} from "@deck.gl/geo-layers";
import {useDeck} from "../../app/providers/DeckProvider";
import {useLocation} from "../../app/providers/LocationProvider";
import type {MapViewState} from "@deck.gl/core";
import {useEffect, useRef} from "react";

export default function DeckMap() {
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

  // User location marker (blue dot)
  const userLocationLayer =
    latitude !== null && longitude !== null
      ? new ScatterplotLayer({
          id: "user-location",
          data: [{position: [longitude, latitude]}],
          getPosition: (d: {position: [number, number]}) => d.position,
          getRadius: 8,
          getFillColor: [59, 130, 246], // Blue color
          getLineColor: [255, 255, 255], // White border
          getLineWidth: 2,
          radiusScale: 1,
          radiusMinPixels: 8,
          radiusMaxPixels: 12,
        })
      : null;

  // Combine all layers
  const allLayers = [tileLayer, userLocationLayer, ...layers].filter(Boolean);

  return (
    <DeckGL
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
      layers={allLayers}
      style={{width: "100vw", height: "100vh"}}
    />
  );
}
