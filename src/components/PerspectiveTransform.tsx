import {useEffect, useRef} from "react";
import {useCamera} from "../app/providers/CameraProvider";
import {useApp} from "../app/providers/AppProvider";

interface PerspectiveTransformProps {
  opacity?: number;
  isVisible?: boolean;
  corners?: Record<string, {x: number; y: number}>;
  enabled?: boolean;
}

export default function PerspectiveTransform({
  opacity = 0.7,
  isVisible = true,
  corners,
  enabled = false,
}: PerspectiveTransformProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const {stream, isActive, error} = useCamera();
  const {showToast} = useApp();

  // Connect video element to camera stream
  useEffect(() => {
    if (videoRef.current && stream && isActive) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, isActive]);

  // Show error toast if camera fails
  useEffect(() => {
    if (error) {
      showToast(`Camera error: ${error}`);
    }
  }, [error, showToast]);

  // Apply perspective transformation
  useEffect(() => {
    if (!enabled || !corners || !videoRef.current || !canvasRef.current) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const renderFrame = () => {
      if (video.readyState >= 2) {
        // Video has enough data
        // Set canvas size to match container
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (enabled && corners) {
          // Apply perspective transformation
          try {
            // Convert percentage corners to canvas coordinates
            const canvasCorners = {
              topLeft: {
                x: (corners.topLeft.x / 100) * canvas.width,
                y: (corners.topLeft.y / 100) * canvas.height,
              },
              topRight: {
                x: (corners.topRight.x / 100) * canvas.width,
                y: (corners.topRight.y / 100) * canvas.height,
              },
              bottomLeft: {
                x: (corners.bottomLeft.x / 100) * canvas.width,
                y: (corners.bottomLeft.y / 100) * canvas.height,
              },
              bottomRight: {
                x: (corners.bottomRight.x / 100) * canvas.width,
                y: (corners.bottomRight.y / 100) * canvas.height,
              },
            };

            // Simple perspective transform approximation using transform matrix
            // This is a simplified version - for full perspective correction,
            // we'd need a more complex transformation library

            ctx.save();

            // Calculate transformation based on corner positions
            // TODO: Implement proper perspective transformation using these corners
            // const srcCorners = [
            //   [0, 0],
            //   [video.videoWidth, 0],
            //   [video.videoWidth, video.videoHeight],
            //   [0, video.videoHeight],
            // ];

            // const dstCorners = [
            //   [canvasCorners.topLeft.x, canvasCorners.topLeft.y],
            //   [canvasCorners.topRight.x, canvasCorners.topRight.y],
            //   [canvasCorners.bottomRight.x, canvasCorners.bottomRight.y],
            //   [canvasCorners.bottomLeft.x, canvasCorners.bottomLeft.y],
            // ];

            // For now, use a simpler transformation - scale and translate
            // This could be enhanced with a proper perspective transformation library
            const scaleX =
              (canvasCorners.topRight.x - canvasCorners.topLeft.x) /
              video.videoWidth;
            const scaleY =
              (canvasCorners.bottomLeft.y - canvasCorners.topLeft.y) /
              video.videoHeight;

            ctx.translate(canvasCorners.topLeft.x, canvasCorners.topLeft.y);
            ctx.scale(scaleX, scaleY);

            // Draw the transformed video
            ctx.drawImage(video, 0, 0);

            ctx.restore();
          } catch (err) {
            console.error("Perspective transform error:", err);
            // Fallback to normal drawing
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          }
        } else {
          // Normal drawing without transformation
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        }
      }

      animationFrameRef.current = requestAnimationFrame(renderFrame);
    };

    // Start rendering when video is ready
    const handleLoadedData = () => {
      renderFrame();
    };

    video.addEventListener("loadeddata", handleLoadedData);

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [enabled, corners]);

  if (!isActive || !isVisible) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 10,
        opacity: opacity,
      }}
    >
      {/* Hidden video element for stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          display: "none", // Hidden - we render to canvas instead
        }}
        onLoadedMetadata={() => {
          console.log("Camera feed loaded for perspective transform");
        }}
        onError={(e) => {
          console.error("Video element error:", e);
          showToast("Video playback error");
        }}
      />

      {/* Canvas for transformed video */}
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: enabled ? "none" : "scaleX(-1)", // Mirror when not transformed
        }}
      />

      {/* Camera overlay indicators */}
      <div
        style={{
          position: "absolute",
          top: "16px",
          left: "16px",
          backgroundColor: enabled
            ? "rgba(255, 165, 0, 0.9)"
            : "rgba(0, 255, 0, 0.8)",
          color: "white",
          padding: "4px 8px",
          borderRadius: "4px",
          fontSize: "12px",
          fontWeight: "bold",
          pointerEvents: "none",
        }}
      >
        {enabled ? "PERSPECTIVE" : "LIVE"}
      </div>

      {/* Transformation status */}
      {enabled && (
        <div
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            backgroundColor: "rgba(255, 165, 0, 0.9)",
            color: "white",
            padding: "4px 8px",
            borderRadius: "4px",
            fontSize: "10px",
            fontWeight: "bold",
            pointerEvents: "none",
          }}
        >
          🔄 TRANSFORMED
        </div>
      )}
    </div>
  );
}
