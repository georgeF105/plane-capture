import {createContext, useContext, useState, type ReactNode} from "react";
import type {MapViewState} from "@deck.gl/core";
import type {Layer} from "@deck.gl/core";

interface DeckContextProps {
  viewState: MapViewState;
  setViewState: (vs: MapViewState) => void;
  layers: Layer[];
  setLayers: (layers: Layer[]) => void;
}

const DeckContext = createContext<DeckContextProps | undefined>(undefined);

const defaultViewState: MapViewState = {
  longitude: 0,
  latitude: 0,
  zoom: 2,
  bearing: 0,
  pitch: 0,
};

export const DeckProvider = ({children}: {children: ReactNode}) => {
  const [viewState, setViewState] = useState<MapViewState>(defaultViewState);
  const [layers, setLayers] = useState<Layer[]>([]);
  return (
    <DeckContext.Provider value={{viewState, setViewState, layers, setLayers}}>
      {children}
    </DeckContext.Provider>
  );
};

export const useDeck = () => {
  const ctx = useContext(DeckContext);
  if (!ctx) throw new Error("useDeck must be used within DeckProvider");
  return ctx;
};
