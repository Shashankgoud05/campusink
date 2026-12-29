import { useEffect, useRef } from 'react';
import { drawQrToCanvas } from '../utils/qrTexture';

interface QrCanvasProps {
  value: string;
  size?: number;
  className?: string;
}

export function QrCanvas({ value, size = 180, className = '' }: QrCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    drawQrToCanvas(ref.current, value, {
      fg: '#070E2E',
      bg: '#FFFFFF',
      accent: '#0B27E5',
    });
  }, [value]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`rounded-md block ${className}`}
      aria-label="Demonstration QR code"
    />
  );
}
