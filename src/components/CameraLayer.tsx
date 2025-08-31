import {BitmapLayer} from "@deck.gl/layers";
import {useMemo, useEffect, useRef, useState, useCallback} from "react";
import {useCamera} from "../app/providers/CameraProvider";
import {useLocation} from "../app/providers/LocationProvider";
// If you really want textureParameters, import GL constants:
// import {GL} from '@luma.gl/constants';

interface CameraLayerProps {
  opacity?: number;
}

export function useCameraLayer({opacity = 0.7}: CameraLayerProps) {
  const {stream, isActive} = useCamera();
  const {latitude, longitude} = useLocation();

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [videoPromise, setVideoPromise] = useState<Promise<HTMLVideoElement>>();

  const rvfcIdRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  const forceUpdate = useCallback((video: HTMLVideoElement) => {
    setVideoPromise(Promise.resolve(video));
  }, []);

  const scheduleNextFrame = useCallback(() => {
    const v = videoRef.current;
    if (!v || v.paused || v.ended || !isActive) return;

    // requestVideoFrameCallback if available; otherwise RAF
    if (typeof v.requestVideoFrameCallback === "function") {
      rvfcIdRef.current = v.requestVideoFrameCallback(() => {
        forceUpdate(v);
        scheduleNextFrame();
      });
    } else {
      rafIdRef.current = requestAnimationFrame(() => {
        forceUpdate(v);
        scheduleNextFrame();
      });
    }
  }, [isActive, forceUpdate]);

  useEffect(() => {
    if (!stream || !isActive) {
      setVideoReady(false);
      return;
    }

    // Create the video once
    if (!videoRef.current) {
      const v = document.createElement("video");
      v.muted = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute("webkit-playsinline", "true");
      videoRef.current = v;
    }

    const video = videoRef.current;
    video.srcObject = stream;

    const onLoadedMetadata = () => {
      // Ensure we have real dimensions before marking ready
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        setVideoReady(true);
        // Attempt playback (gracefully ignore autoplay policy failures)
        video.play().catch(() => {});
        scheduleNextFrame();
      }
    };

    const onPlay = () => {
      scheduleNextFrame();
    };

    const onError = (e: Event) => {
      console.error("Video error", e);
      setVideoReady(false);
    };

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("play", onPlay);
    video.addEventListener("error", onError);

    // If metadata is already available (hot reload, etc.)
    if (video.readyState >= 1) onLoadedMetadata();

    return () => {
      // Cancel frame callbacks
      if (rvfcIdRef.current != null) {
        // @ts-ignore
        if (typeof video.cancelVideoFrameCallback === "function") {
          // @ts-ignore
          video.cancelVideoFrameCallback(rvfcIdRef.current);
        }
        rvfcIdRef.current = null;
      }
      if (rafIdRef.current != null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("error", onError);

      // Free the camera if you own the stream; otherwise leave to your provider
      // (Leaving tracks running is fine if CameraProvider manages lifecycle)
      video.srcObject = null;

      setVideoReady(false);
    };
  }, [stream, isActive, scheduleNextFrame]);

  // Compute bounds; provide a fallback so the layer can render before geolocation
  const bounds = useMemo<[number, number, number, number]>(() => {
    if (latitude != null && longitude != null) {
      const d = 0.002;
      return [longitude - d, latitude - d, longitude + d, latitude + d];
    }
    // fallback small box somewhere safe (or make this a prop)
    return [-122.45, 37.75, -122.44, 37.76];
  }, [latitude, longitude]);

  const layer = useMemo(() => {
    if (!isActive || !videoReady || !videoPromise) {
      return null;
    }

    return new BitmapLayer({
      id: "camera-layer",
      image: videoPromise,
      bounds,
      opacity,
      pickable: false,
    });
  }, [isActive, videoReady, bounds, opacity, videoPromise]);

  return layer;
}
