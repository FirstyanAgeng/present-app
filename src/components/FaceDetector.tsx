import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "@vladmandic/face-api";

type Props = {
  onDescriptor: (desc: number[] | null) => void;
  autoStart?: boolean;
  showControls?: boolean;
  enabled?: boolean;
  stopMessage?: string;
};

const FaceDetector: React.FC<Props> = ({
  onDescriptor,
  autoStart = false,
  showControls = true,
  enabled = true,
  stopMessage = "Stopped",
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intervalRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processingRef = useRef(false);
  const tfReadyRef = useRef(false);
  const missedFramesRef = useRef(0);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<string>("Idle");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  useEffect(() => {
    const listDevices = async () => {
      try {
        const ds = await navigator.mediaDevices.enumerateDevices();
        setDevices(ds.filter((d) => d.kind === "videoinput"));
      } catch (err) {
        // ignore
      }
    };
    listDevices();
  }, []);

  useEffect(() => {
    if (!enabled) {
      stopCamera();
      return;
    }

    if (autoStart && !started) {
      void startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, enabled, selectedDeviceId]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadModels = async () => {
    setStatus("Loading models...");
    try {
      if (!tfReadyRef.current) {
        const tfAny = faceapi.tf as any;
        if (typeof tfAny.ready === "function") {
          await tfAny.ready();
        }
        if (typeof tfAny.setBackend === "function") {
          await tfAny.setBackend("cpu");
        }
        if (typeof tfAny.ready === "function") {
          await tfAny.ready();
        }
        tfReadyRef.current = true;
      }

      await faceapi.nets.tinyFaceDetector.loadFromUri(
        "/models/tiny_face_detector",
      );
      await faceapi.nets.faceRecognitionNet.loadFromUri(
        "/models/face_recognition",
      );
      setStatus("Models loaded");
      return true;
    } catch (err: any) {
      setStatus(
        "Model load error: pastikan folder /public/models berisi file model. Cek di browser: http://localhost:5173/models/tiny_face_detector/tiny_face_detector_model-weights_manifest.json",
      );
      throw err;
    }
  };

  const startCamera = async () => {
    try {
      await loadModels();
      const constraints: MediaStreamConstraints = {
        video: selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      await videoRef.current?.play();
      setStarted(true);
      setStatus("Camera connected");

      // create overlay canvas for debugging boxes
      const videoEl = videoRef.current as HTMLVideoElement | null;
      if (videoEl) {
        const parent = videoEl.parentElement;
        if (parent && !canvasRef.current) {
          const canvas = document.createElement("canvas");
          canvasRef.current = canvas;
          canvas.className = "absolute inset-0 h-full w-full pointer-events-none";
          parent.appendChild(canvas);
        }

        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = videoEl.videoWidth || 640;
          canvas.height = videoEl.videoHeight || 480;
        }
      }

      intervalRef.current = window.setInterval(async () => {
        if (!videoRef.current) return;
        if (processingRef.current) return;
        processingRef.current = true;
        try {
          const options = new faceapi.TinyFaceDetectorOptions({
            inputSize: 512,
            scoreThreshold: 0.25,
          });
          const detection = await faceapi.detectSingleFace(
            videoRef.current,
            options,
          );
          console.log("detection:", detection);
          const canvas = canvasRef.current;
          if (canvas && detection) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              const box = detection.box;
              ctx.strokeStyle = "#00FFAA";
              ctx.lineWidth = 2;
              ctx.strokeRect(box.x, box.y, box.width, box.height);
            }
          }

          if (!detection) {
            missedFramesRef.current += 1;
            if (missedFramesRef.current >= 3) {
              onDescriptor(null);
              setStatus("Tidak terdeteksi wajah");
            }
            return;
          }

          missedFramesRef.current = 0;

          const faceCanvases = await faceapi.extractFaces(videoRef.current, [
            detection,
          ]);
          const faceCanvas = faceCanvases[0];

          if (!faceCanvas) {
            missedFramesRef.current += 1;
            if (missedFramesRef.current >= 3) {
              onDescriptor(null);
              setStatus("Tidak terdeteksi wajah");
            }
            return;
          }

          const descriptor = await faceapi.computeFaceDescriptor(faceCanvas);
          const singleDescriptor = Array.isArray(descriptor)
            ? descriptor[0]
            : descriptor;
          onDescriptor(Array.from(singleDescriptor));
          setStatus("Wajah terdeteksi");
        } catch (err) {
          onDescriptor(null);
          const msg = err instanceof Error ? err.message : String(err);
          console.error("Face detector runtime error:", err);
          setStatus(`Deteksi wajah gagal: ${msg}`);
        } finally {
          processingRef.current = false;
        }
      }, 800);
    } catch (err: any) {
      const msg = err?.message || String(err);
      if (
        msg.includes("Unexpected token '<'") ||
        msg.includes("Failed to fetch")
      ) {
        setStatus(
          "Model load or network error: periksa folder /public/models dan dev server. Coba buka: http://localhost:5173/models/tiny_face_detector_model-weights_manifest.json",
        );
      } else if (
        msg.includes("NotAllowedError") ||
        msg.includes("Permission")
      ) {
        setStatus(
          "Akses kamera ditolak. Izinkan akses kamera di browser lalu coba lagi.",
        );
      } else {
        setStatus("Camera error: " + msg);
      }
      setStarted(false);
    }
  };

  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    if (canvasRef.current) {
      canvasRef.current.remove();
      canvasRef.current = null;
    }
    processingRef.current = false;
    missedFramesRef.current = 0;
    setStarted(false);
    setStatus(stopMessage);
    onDescriptor(null);
  };

  return (
    <div className="w-full">
      {showControls && (
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={selectedDeviceId || ""}
            onChange={(e) => setSelectedDeviceId(e.target.value || null)}
            className="w-full rounded border border-slate-300 bg-white px-3 py-2 sm:flex-1"
          >
            <option value="">Default camera</option>
            {devices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || d.deviceId}
              </option>
            ))}
          </select>
          {!started ? (
            <button
              onClick={startCamera}
              className="w-full rounded bg-blue-500 px-4 py-2 text-white sm:w-auto"
            >
              Connect Camera
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="w-full rounded bg-red-500 px-4 py-2 text-white sm:w-auto"
            >
              Stop Camera
            </button>
          )}
        </div>
      )}

      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="mt-2 text-sm text-slate-600">{status}</div>
    </div>
  );
};

export default FaceDetector;
