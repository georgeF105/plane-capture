import {DeckGL} from "@deck.gl/react";
import {BitmapLayer} from "@deck.gl/layers";
import {TileLayer} from "@deck.gl/geo-layers";
import {useDeck} from "../../app/providers/DeckProvider";
import type {MapViewState} from "@deck.gl/core";

export default function DeckMap() {
  const {viewState, setViewState, layers} = useDeck();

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
      layers={[tileLayer, ...layers]}
      style={{width: "100vw", height: "100vh"}}
    />
  );
}
