import React, { useEffect } from 'react';
import useGestureDetection from './hooks/useGestureDetection';
import { useGesture } from './contexts/GestureContext';

const GestureController = () => {
  const { handleGesture } = useGesture();
  const { videoRef, canvasRef, gesture, countdown, isActive, error } =
    useGestureDetection(handleGesture);

  const gestureEmoji = {
    POINT: '☝️ Point',
    PEACE: '✌️ Peace',
    FIST: '✊ Fist',
    OPEN: '✋ Open',
    UNKNOWN: '🤷 Unknown',
    '': '👋 Show hand',
  };

  const progressPercent = countdown > 0 ? ((2 - countdown) / 2) * 100 : 0;

  return (
    <div className="gesture-controller">
      <div className="gesture-header">��� Gesture Control {isActive ? '���' : '⏳'}</div>

      {error ? (
        <div className="error-box">{error}</div>
      ) : (
        <>
          <div className="video-wrapper">
            <video
              ref={videoRef}
              className="video-preview"
              autoPlay
              playsInline
              muted
              aria-label="Gesture camera preview"
            />
            <canvas
              ref={canvasRef}
              width={200}
              height={150}
              className="gesture-canvas"
              aria-hidden="true"
            />
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`gesture-badge gesture-badge-${gesture.toLowerCase() || 'empty'}`}
          >
            {gestureEmoji[gesture] || '👋 Show hand'}
          </div>

          {countdown > 0 && (
            <div className="gesture-progress-container">
              <div className="gesture-progress-label">Hold for {countdown.toFixed(1)}s...</div>
              <div className="gesture-progress-bg">
                <div
                  className={`gesture-progress-bar gesture-progress-bar-${gesture.toLowerCase() || 'unknown'}`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          <div className="gesture-guide">
            <div>☝️ Point → Next Item (hold 2s)</div>
            <div>✌️ Peace → Confirm (hold 2s)</div>
            <div>✊ Fist → Confirm (hold 2s)</div>
            <div>✋ Open → Go Back (hold 2s)</div>
          </div>
        </>
      )}
    </div>
  );
};

export default GestureController;
