/* eslint-disable react/no-unknown-property -- These JSX elements are Three.js objects, not DOM elements. */
import { Suspense, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Vector3, Vector4 } from 'three';
import { useCardTexture } from './use-card-texture/use-card-texture';
import { FOIL_LAB } from './foil-lab-config';
import { imageRectToUv } from './image-rect-to-uv';
import { FOIL_SHADERS } from './foil-shaders';
import type { FoilState, FoilReference } from './foil-lab.types';

const DEGREE = Math.PI / 180;

function CardMesh({
  state,
  onReady,
  onFailure,
  reference,
}: {
  onFailure: () => void;
  state: FoilState;
  onReady: () => void;
  reference?: FoilReference;
}) {
  const sample = reference ?? FOIL_LAB.samples[state.sample];
  const { texture, error } = useCardTexture(sample.image, onFailure);
  if (error || !texture) return null;
  const direction = state.light * DEGREE;
  const height = state.elevation * DEGREE;
  const uniforms = {
    uCard: { value: texture },
    uFinish: { value: state.comparing ? 0 : FOIL_LAB.finishes[state.finish].id },
    uStrength: { value: state.strength / 100 },
    uArtBounds: {
      value: new Vector4(
        ...(sample.windows && sample.imageSize
          ? imageRectToUv(sample.windows.art, sample.imageSize)
          : [0, 0, 1, 1])
      ),
    },
    uTextBounds: {
      value: new Vector4(
        ...(sample.windows && sample.imageSize
          ? imageRectToUv(sample.windows.text, sample.imageSize)
          : [0, 0, 0, 0])
      ),
    },
    uMask: { value: FOIL_LAB.masks[state.mask].id },
    uShowMask: { value: state.showMask },
    uLight: {
      value: new Vector3(
        Math.sin(direction) * Math.cos(height) * 6,
        Math.sin(height) * 6,
        Math.cos(direction) * Math.cos(height) * 6
      ),
    },
  };
  return (
    <group rotation={[state.pitch * DEGREE, state.yaw * DEGREE, 0]} scale={state.zoom}>
      <mesh position={[0, 0, -0.008]}>
        <boxGeometry args={[2.45, 3.45, 0.012]} />
        <meshBasicMaterial color="black" />
      </mesh>
      <mesh onAfterRender={onReady}>
        <planeGeometry args={[2.52, 3.52]} />
        <shaderMaterial
          vertexShader={FOIL_SHADERS.vertex}
          fragmentShader={FOIL_SHADERS.fragment}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
}

/** On-demand WebGL scene. Rendering resources are scoped to this lazily mounted canvas. */
export function FoilScene({
  state,
  onFailure,
  onReady,
  reference,
}: {
  state: FoilState;
  reference?: FoilReference;
  onFailure: () => void;
  onReady: () => void;
}) {
  const canvasRef = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return;
      canvas.addEventListener('webglcontextlost', onFailure);
      return () => canvas.removeEventListener('webglcontextlost', onFailure);
    },
    [onFailure]
  );
  return (
    <Canvas
      ref={canvasRef}
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7.2], fov: 36 }}
      flat
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      fallback={<span>WebGL is unavailable. Use the static card below.</span>}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute('aria-hidden', 'true');
        gl.debug.onShaderError = onFailure;
      }}
    >
      <Suspense fallback={null}>
        <CardMesh state={state} onReady={onReady} onFailure={onFailure} reference={reference} />
      </Suspense>
    </Canvas>
  );
}
