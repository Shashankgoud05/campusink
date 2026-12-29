import * as THREE from 'three';

export function createScanBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#0B27E5') },
      uOpacity: { value: 0.78 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        float sweep = 0.5 + 0.42 * sin(uTime * 2.2);
        float dist = abs(vUv.y - sweep);
        float core = exp(-dist * 42.0);
        float trail = smoothstep(0.22, 0.0, dist) * 0.25;
        float edgeFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        float alpha = (core + trail) * edgeFade * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createSignalWaveMaterial(colorHex = '#0B27E5'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: 0.42 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float ring = fract(r * 2.4 - uTime * 0.65);
        float line = smoothstep(0.08, 0.0, abs(ring - 0.5));
        float mask = smoothstep(1.0, 0.2, r) * smoothstep(0.08, 0.2, r);
        float alpha = line * mask * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createStageHaloMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#2563EB') },
      uColorB: { value: new THREE.Color('#0B27E5') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float glow = exp(-r * r * 3.8);
        float ring = smoothstep(0.015, 0.0, abs(r - 0.72));
        float ring2 = smoothstep(0.008, 0.0, abs(r - 0.90)) * 0.4;
        float pulse = 0.88 + 0.12 * sin(uTime * 1.1);
        vec3 col = mix(uColorA, uColorB, clamp(r, 0.0, 1.0));
        float alpha = (glow * 0.14 + ring * 0.34 + ring2 * 0.22) * pulse;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
