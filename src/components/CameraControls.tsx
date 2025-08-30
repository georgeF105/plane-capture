import { useCamera } from '../app/providers/CameraProvider';

interface CameraControlsProps {
  isVisible?: boolean;
}

export default function CameraControls({ isVisible = true }: CameraControlsProps) {
  const { 
    isActive, 
    facingMode, 
    switchCamera, 
    isLoading,
    captureFrame,
    opacity,
    setOpacity 
  } = useCamera();

  if (!isActive || !isVisible) {
    return null;
  }

  const handleCapture = () => {
    const frameData = captureFrame();
    if (frameData) {
      // For now, just create a download link
      const link = document.createElement('a');
      link.download = `plane-capture-${Date.now()}.jpg`;
      link.href = frameData;
      link.click();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '12px',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '24px',
        padding: '12px 16px',
        zIndex: 1000,
      }}
    >
      {/* Switch Camera Button */}
      <button
        onClick={switchCamera}
        disabled={isLoading}
        style={{
          backgroundColor: isLoading ? '#6b7280' : '#374151',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          fontSize: '20px',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          if (!isLoading) {
            e.currentTarget.style.backgroundColor = '#4b5563';
          }
        }}
        onMouseLeave={(e) => {
          if (!isLoading) {
            e.currentTarget.style.backgroundColor = '#374151';
          }
        }}
        title={`Switch to ${facingMode === 'user' ? 'back' : 'front'} camera`}
      >
        🔄
      </button>

      {/* Capture Button */}
      <button
        onClick={handleCapture}
        style={{
          backgroundColor: '#dc2626',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '56px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '24px',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#b91c1c';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#dc2626';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        title="Capture frame"
      >
        📸
      </button>

      {/* Opacity Control */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#374151',
          borderRadius: '20px',
          padding: '8px 12px',
        }}
      >
        <span style={{ color: 'white', fontSize: '12px' }}>👁️</span>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.1"
          value={opacity}
          onChange={(e) => setOpacity(parseFloat(e.target.value))}
          style={{
            width: '80px',
            height: '4px',
            background: '#6b7280',
            borderRadius: '2px',
            outline: 'none',
            cursor: 'pointer',
          }}
          title="Camera opacity"
        />
      </div>
    </div>
  );
}
