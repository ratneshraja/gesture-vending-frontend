import { useEffect, useRef, useState, useCallback } from 'react';
import { GestureRecognizer, FilesetResolver } from '@mediapipe/tasks-vision';

const DEFAULT_HOLD_DURATION = 2000;

const useGestureDetection = (onGesture, holdDuration = DEFAULT_HOLD_DURATION) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [gesture, setGesture] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const gestureTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const lastGestureRef = useRef('');
  const cooldownRef = useRef(false);
  const onGestureRef = useRef(onGesture);
  const animFrameRef = useRef(null);
  const streamRef = useRef(null);
  const recognizerRef = useRef(null);

  useEffect(() => {
    onGestureRef.current = onGesture;
  }, [onGesture]);

  // Map MediaPipe gesture names to your app's gesture names
  const mapGesture = (name) => {
    const map = {
      'Pointing_Up': 'POINT',
      'Victory': 'PEACE',
      'Closed_Fist': 'FIST',
      'Open_Palm': 'OPEN',
      'None': 'UNKNOWN',
    };
    return map[name] || 'UNKNOWN';
  };

  const clearTimers = useCallback(() => {
    clearTimeout(gestureTimerRef.current);
    clearInterval(countdownIntervalRef.current);
    setCountdown(0);
  }, []);

  const startGestureTimer = useCallback((detected) => {
    if (cooldownRef.current) return;
    clearTimers();

    let remaining = holdDuration / 1000;
    setCountdown(remaining);

    countdownIntervalRef.current = setInterval(() => {
      remaining -= 0.1;
      setCountdown(Math.max(0, remaining));
    }, 100);

    gestureTimerRef.current = setTimeout(() => {
      clearInterval(countdownIntervalRef.current);
      setCountdown(0);
      cooldownRef.current = true;
      setTimeout(() => {
        cooldownRef.current = false;
        lastGestureRef.current = '';
      }, 2000);
      if (onGestureRef.current) onGestureRef.current(detected);
    }, holdDuration);
  }, [clearTimers, holdDuration]);

  const drawLandmarks = useCallback((canvas, landmarks) => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],
    ];

    ctx.strokeStyle = '#4ecca3';
    ctx.lineWidth = 2;
    connections.forEach(([a, b]) => {
      const pa = landmarks[a];
      const pb = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(pa.x * canvas.width, pa.y * canvas.height);
      ctx.lineTo(pb.x * canvas.width, pb.y * canvas.height);
      ctx.stroke();
    });

    landmarks.forEach((lm) => {
      ctx.beginPath();
      ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#e94560';
      ctx.fill();
    });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
        );

        const recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.75,
          minHandPresenceConfidence: 0.75,
          minTrackingConfidence: 0.75,
        });

        if (cancelled) {
          recognizer.close();
          return;
        }

        recognizerRef.current = recognizer;

        // Start camera
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;

        video.srcObject = stream;
        await new Promise((resolve) => {
          video.onloadedmetadata = resolve;
          setTimeout(resolve, 3000);
          video.play().catch(() => {});
        });

        if (cancelled) return;
        setIsActive(true);

        const processFrame = () => {
          if (cancelled) return;
          try {
            if (video.readyState >= 2 && video.videoWidth > 0) {
              const results = recognizerRef.current.recognizeForVideo(video, Date.now());

              const canvas = canvasRef.current;
              if (results.landmarks?.length > 0 && canvas) {
                drawLandmarks(canvas, results.landmarks[0]);

                const raw = results.gestures?.[0]?.[0]?.categoryName || 'None';
                const detected = mapGesture(raw);
                setGesture(detected);

                if (detected !== 'UNKNOWN') {
                  if (detected !== lastGestureRef.current) {
                    lastGestureRef.current = detected;
                    startGestureTimer(detected);
                  }
                } else {
                  if (lastGestureRef.current !== '') {
                    lastGestureRef.current = '';
                    clearTimers();
                  }
                }
              } else {
                if (canvas) {
                  const ctx = canvas.getContext('2d');
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                }
                setGesture('');
                lastGestureRef.current = '';
                clearTimers();
              }
            }
          } catch (e) {
            // ignore frame errors
          }
          animFrameRef.current = requestAnimationFrame(processFrame);
        };

        animFrameRef.current = requestAnimationFrame(processFrame);

      } catch (err) {
        console.error('MediaPipe init error:', err);
        if (err.name === 'NotAllowedError') {
          setError('Camera permission denied. Please allow camera access and refresh.');
        } else if (err.name === 'NotFoundError') {
          setError('No camera found on this device.');
        } else {
          setError('Failed to load gesture detection. Check your internet connection.');
        }
      }
    };

    initMediaPipe();

    return () => {
      cancelled = true;
      clearTimers();
      cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (recognizerRef.current) {
        recognizerRef.current.close();
        recognizerRef.current = null;
      }
    };
  }, [clearTimers, drawLandmarks, holdDuration, startGestureTimer]);

  return { videoRef, canvasRef, gesture, countdown, isActive, error };
};

export default useGestureDetection;