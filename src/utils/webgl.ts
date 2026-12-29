import type * as THREE from 'three';

let cachedIsSoftware: boolean | null = null;
let cachedHasWebGL: boolean | null = null;

export function detectWebGL(): boolean {
  if (cachedHasWebGL !== null) return cachedHasWebGL;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedHasWebGL = false;
      return false;
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedHasWebGL = true;
    return true;
  } catch {
    cachedHasWebGL = false;
    return false;
  }
}

/**
 * Detects software WebGL rasterizers (SwiftShader, llvmpipe, WARP) from the GPU renderer string
 * so rendering cost (pixel ratio, shadows, post-pass effects, frame pacing) scales gracefully
 * without altering scene content, geometry, or layout.
 */
export function detectSoftwareGl(): boolean {
  if (cachedIsSoftware !== null) return cachedIsSoftware;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedIsSoftware = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedIsSoftware;
  } catch {
    cachedIsSoftware = true;
    return true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Schedules the next animation tick on software WebGL only after the current GPU command buffer finishes
 * plus a short 80ms breathing pause so the main thread and UI stay completely responsive.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  setTimer: (id: number) => void
) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    setTimer(window.setTimeout(cb, 80));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      setTimer(window.setTimeout(poll, 6));
    } else {
      if (sync) gl.deleteSync(sync);
      setTimer(window.setTimeout(cb, 80));
    }
  };
  setTimer(window.setTimeout(poll, 6));
}
