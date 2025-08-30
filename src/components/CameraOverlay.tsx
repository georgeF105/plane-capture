import { useEffect, useRef } from 'react';
import { useCamera } from '../app/providers/CameraProvider';
import { useApp } from '../app/providers/AppProvider';

interface CameraOverlayProps {
  opacity?: number;
  isVisible?: boolean;
}

export default function CameraOverlay({ 
  opacity = 0.7, 
  isVisible = true 
}: CameraOverlayProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { stream, isActive, error } = useCamera();
  const { showToast } = useApp();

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

  if (!isActive || !isVisible) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none', // Allow map interactions underneath
        zIndex: 10, // Above map, below UI elements
        opacity: opacity,
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover', // Fill container while maintaining aspect ratio
          transform: 'scaleX(-1)', // Mirror the video for natural feel
        }}
        onLoadedMetadata={() => {
          console.log('Camera feed loaded');
        }}
        onError={(e) => {
          console.error('Video element error:', e);
          showToast('Video playback error');
        }}
      />
      
      {/* Camera overlay indicators */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          backgroundColor: 'rgba(0, 255, 0, 0.8)',
          color: 'white',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: 'bold',
          pointerEvents: 'none',
        }}
      >
        LIVE
      </div>

      {/* Center crosshair for alignment */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '40px',
          height: '40px',
          border: '2px solid rgba(255, 255, 255, 0.8)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '8px',
            height: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            borderRadius: '50%',
          }}
        />
      </div>
    </div>
  );
}
