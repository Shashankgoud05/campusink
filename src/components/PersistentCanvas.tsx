import { useEffect, useRef, useState } from 'react';
import { MainLabScene, type HotspotProjection } from '../three/scenes/MainLabScene';
import { detectWebGL, prefersReducedMotion } from '../utils/webgl';
import type { GraphicsMode, StorySceneId } from '../types';
import { BrandLogo } from './BrandLogo';

interface PersistentCanvasProps {
  activeScene: StorySceneId;
  graphicsMode: GraphicsMode;
  manualExplode: number | null;
  selectedPartId: string | null;
  qrValue: string;
  qrCountdown: string;
  printTriggerCount: number;
  pointerInteractive: boolean;
  onHotspotsUpdate: (hotspots: HotspotProjection[]) => void;
  onSelectPart: (partId: string) => void;
  onPrintComplete: () => void;
}

export function PersistentCanvas({
  activeScene,
  graphicsMode,
  manualExplode,
  selectedPartId,
  qrValue,
  qrCountdown,
  printTriggerCount,
  pointerInteractive,
  onHotspotsUpdate,
  onSelectPart,
  onPrintComplete,
}: PersistentCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<MainLabScene | null>(null);
  const [fallback, setFallback] = useState(false);

  const callbacksRef = useRef({ onHotspotsUpdate, onSelectPart, onPrintComplete });
  callbacksRef.current = { onHotspotsUpdate, onSelectPart, onPrintComplete };

  useEffect(() => {
    if (!mountRef.current) return;
    if (!detectWebGL()) {
      setFallback(true);
      return;
    }

    try {
      const lab = new MainLabScene(mountRef.current, {
        onHotspotsUpdate: (h) => callbacksRef.current.onHotspotsUpdate(h),
        onSelectPart: (id) => callbacksRef.current.onSelectPart(id),
        onPrintComplete: () => callbacksRef.current.onPrintComplete(),
        onContextLost: () => setFallback(true),
        onContextRestored: () => setFallback(false),
      });
      lab.setReducedMotion(prefersReducedMotion());
      sceneRef.current = lab;
    } catch {
      setFallback(true);
    }

    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setScene(activeScene);
  }, [activeScene]);

  useEffect(() => {
    sceneRef.current?.setGraphicsMode(graphicsMode);
  }, [graphicsMode]);

  useEffect(() => {
    sceneRef.current?.setManualExplode(manualExplode);
  }, [manualExplode]);

  useEffect(() => {
    sceneRef.current?.setSelectedPart(selectedPartId);
  }, [selectedPartId]);

  useEffect(() => {
    sceneRef.current?.updateQrCode(qrValue, qrCountdown);
  }, [qrValue, qrCountdown]);

  useEffect(() => {
    if (printTriggerCount > 0) {
      sceneRef.current?.triggerPrintDemo();
    }
  }, [printTriggerCount]);

  useEffect(() => {
    sceneRef.current?.setPointerInteractive(pointerInteractive);
  }, [pointerInteractive]);

  if (fallback) {
    return (
      <div className="fixed inset-0 z-0 bg-[#EFF4F1] ci-grid-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 opacity-70">
          <BrandLogo variant="icon" size={72} />
          <p className="text-xs text-[#445175]">Interactive 3D view unavailable on this browser context</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 bg-[#EFF4F1]"
      aria-hidden="true"
    />
  );
}
