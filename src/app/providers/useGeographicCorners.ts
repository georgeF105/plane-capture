import {useContext} from "react";
import {GeographicCornersContext} from "./GeographicCornersProvider";

export function useGeographicCorners() {
  const context = useContext(GeographicCornersContext);
  if (context === undefined) {
    throw new Error(
      "useGeographicCorners must be used within a GeographicCornersProvider"
    );
  }
  return context;
}
