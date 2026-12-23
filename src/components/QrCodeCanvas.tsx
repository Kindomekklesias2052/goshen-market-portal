import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QrCodeCanvasProps {
  value: string;
  size?: number;
}

export function QrCodeCanvas({ value, size = 180 }: QrCodeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !value) return;
    QRCode.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#13315c',
        light: '#ffffff',
      },
    }).catch(() => {
      // ignore render error on malformed text
    });
  }, [value, size]);

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-[#13315c]/15 bg-white p-3 shadow-xs">
      <canvas ref={canvasRef} className="rounded" />
      <span className="mt-2 font-mono text-[11px] text-slate-500">
        {value.length} chars • CBOR+ZLIB+Base45
      </span>
    </div>
  );
}
