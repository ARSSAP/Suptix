
import {
  Component,
  Suspense,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

import * as THREE from "three";

/* ========================================
   OPTIMIZED PROCEDURAL PLANET
======================================== */

function ProceduralPlanet() {
  const planetRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Group>(null);
  const ringTwoRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.12;
      planetRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.7) * 0.045;
    }

    if (ringOneRef.current) {
      ringOneRef.current.rotation.z += delta * 0.35;
    }

    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z -= delta * 0.22;
    }
  });

  return (
    <group>
      {/* Planet */}
      <group ref={planetRef}>
        <mesh>
          <sphereGeometry args={[1, 48, 48]} />
          <meshStandardMaterial
            color="#006B50"
            metalness={0.55}
            roughness={0.4}
            emissive="#003D2D"
            emissiveIntensity={0.12}
          />
        </mesh>

        {/* Atmosphere */}
        <mesh scale={1.035}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial
            color="#00A878"
            transparent
            opacity={0.045}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* First gold ring */}
      <group
        ref={ringOneRef}
        rotation={[1.12, 0, -0.28]}
        scale={[1.35, 1, 1]}
      >
        <mesh>
          <torusGeometry args={[1.42, 0.018, 8, 96]} />
          <meshStandardMaterial
            color="#D6AE62"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>

        <mesh position={[1.42, 0, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial
            color="#FFF0C5"
            emissive="#D6AE62"
            emissiveIntensity={0.35}
          />
        </mesh>

        <mesh position={[-1.42, 0, 0]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshStandardMaterial color="#D6AE62" />
        </mesh>
      </group>

      {/* Second gold ring */}
      <group
        ref={ringTwoRef}
        rotation={[0.82, 0.35, 0.55]}
        scale={[1.15, 1, 1]}
      >
        <mesh>
          <torusGeometry args={[1.62, 0.012, 8, 96]} />
          <meshStandardMaterial
            color="#B88B45"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>

        <mesh position={[1.62, 0, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshStandardMaterial
            color="#FFF0C5"
            emissive="#D6AE62"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ========================================
   GLB MODEL
======================================== */

function GLBPlanet() {
  const { scene } = useGLTF("/models/hero-model.glb");

  const model = useMemo(() => scene.clone(true), [scene]);

  const modelRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (modelRef.current) {
      modelRef.current.rotation.y += delta * 0.12;

      modelRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.7) * 0.045;
    }
  });

  return (
    <group ref={modelRef}>
      <primitive object={model} scale={1} />
    </group>
  );
}

/* ========================================
   ERROR BOUNDARY
======================================== */

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn(
      "Hero GLB could not load. Using procedural planet.",
      error
    );
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

/* ========================================
   MAIN VIEWER
======================================== */

export default function OrbitalPlanet() {
  return (
    <div className="orbital-planet-viewer">
      <Canvas
        camera={{
          position: [0, 2.2, 6.5],
          fov: 38,
        }}
        dpr={[1, 1.25]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={0.8} />

        <directionalLight
          position={[4, 5, 5]}
          intensity={1.8}
        />

        <Suspense fallback={<ProceduralPlanet />}>
          <ModelErrorBoundary fallback={<ProceduralPlanet />}>
            <GLBPlanet />
          </ModelErrorBoundary>
        </Suspense>
      </Canvas>
    </div>
  );
}
