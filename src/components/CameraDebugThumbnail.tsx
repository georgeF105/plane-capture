import {useCamera} from "../app/providers/CameraProvider";
import {useEffect, useRef} from "react";

interface CameraDebugThumbnailProps {
  size?: number;
}

export default function CameraDebugThumbnail({
  size = 150,
}: CameraDebugThumbnailProps) {
  const {stream, isActive} = useCamera();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!stream || !isActive || !videoRef.current) {
      return;
    }

    const video = videoRef.current;
    video.srcObject = stream;

    const playVideo = async () => {
      try {
        await video.play();
        console.log("Debug thumbnail video playing");
      } catch (error) {
        console.error("Debug thumbnail video play error:", error);
      }
    };

    playVideo();
  }, [stream, isActive]);

  if (!isActive || !stream) {
    return (
      <div
        className="fixed top-4 left-4 z-50 bg-black/80 rounded border border-white/20 p-2"
        style={{width: size, height: size * 0.75}}
      >
        <div className="text-white text-xs text-center h-full flex items-center justify-center">
          Camera Off
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-4 left-4 z-50 bg-black/80 rounded border border-white/20 p-1">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="rounded"
        style={{
          width: size,
          height: size * 0.75,
          transform: "scaleX(-1)", // Mirror to match normal camera behavior
        }}
      />
      <div className="text-white text-xs text-center bg-black/60 px-1">
        Debug Feed
      </div>
    </div>
  );
}
