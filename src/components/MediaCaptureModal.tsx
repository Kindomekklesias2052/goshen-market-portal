import { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Upload, X } from 'lucide-react';
import { compressImageFileToDataUrl } from '../domain/shopMedia';

interface CameraCaptureModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onCaptureDataUrl: (jpegDataUrl: string) => void;
}

export function CameraCaptureModal({
  open,
  title,
  subtitle,
  onClose,
  onCaptureDataUrl,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackInputRef = useRef<HTMLInputElement | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!open) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let active = true;
    async function startCamera() {
      setStarting(true);
      setCameraError(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Direct browser camera stream is unavailable on this device. Use "Choose / Snap Photo File" below.',
        );
        setStarting(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
      } catch {
        if (active) {
          setCameraError(
            'Camera permission was declined or no webcam was detected. You can still snap or upload a photo file below.',
          );
        }
      } finally {
        if (active) setStarting(false);
      }
    }

    void startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open, facingMode]);

  if (!open) return null;

  function handleSnapFrame() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const maxDim = 880;
    let width = video.videoWidth;
    let height = video.videoHeight;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    onCaptureDataUrl(dataUrl);
    onClose();
  }

  async function handleFallbackFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFileToDataUrl(file, 880, 0.82);
    onCaptureDataUrl(dataUrl);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1f3b]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#13315c] px-4 py-3 text-white">
          <div>
            <h3 className="text-sm font-extrabold">{title}</h3>
            {subtitle && <p className="text-[11px] text-slate-200">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-200 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-slate-900">
            {!cameraError ? (
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="p-6 text-center text-xs text-slate-300">{cameraError}</div>
            )}
            {starting && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 text-xs font-bold text-white">
                Starting local camera…
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Flip Camera
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fallbackInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFallbackFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fallbackInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#13315c]/25 bg-slate-50 px-3 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-100"
              >
                <Upload className="h-3.5 w-3.5" />
                Choose / Snap File
              </button>

              {!cameraError && (
                <button
                  type="button"
                  onClick={handleSnapFrame}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8963e] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#b08030]"
                >
                  <Camera className="h-4 w-4" />
                  Take Photo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
