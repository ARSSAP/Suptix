
import {
  Component,
  Suspense,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, useGLTF } from "@react-three/drei";

import * as THREE from "three";

/* ========================================
   DEFAULT PROCEDURAL PLANET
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
          <sphereGeometry args={[1, 96, 96]} />

          <meshStandardMaterial
            color="#006B50"
            metalness={0.65}
            roughness={0.32}
            emissive="#003D2D"
            emissiveIntensity={0.18}
          />
        </mesh>

        {/* Subtle atmospheric glow */}
        <mesh scale={1.035}>
          <sphereGeometry args={[1, 64, 64]} />

          <meshBasicMaterial
            color="#00A878"
            transparent
            opacity={0.055}
            side={THREE.BackSide}
          />
        </mesh>
      </group>

      {/* First gold orbital ring */}
      <group
        ref={ringOneRef}
        rotation={[1.12, 0, -0.28]}
        scale={[1.35, 1, 1]}
      >
        <mesh>
          <torusGeometry args={[1.42, 0.018, 16, 180]} />

          <meshStandardMaterial
            color="#D6AE62"
            metalness={0.95}
            roughness={0.2}
            emissive="#8B632B"
            emissiveIntensity={0.12}
          />
        </mesh>

        {/* Moving orbital particles */}
        <mesh position={[1.42, 0, 0]}>
          <sphereGeometry args={[0.045, 20, 20]} />
          <meshStandardMaterial
            color="#FFF0C5"
            metalness={0.9}
            roughness={0.15}
            emissive="#D6AE62"
            emissiveIntensity={0.5}
          />
        </mesh>

        <mesh position={[-1.42, 0, 0]}>
          <sphereGeometry args={[0.025, 16, 16]} />
          <meshStandardMaterial
            color="#D6AE62"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Second gold orbital ring */}
      <group
        ref={ringTwoRef}
        rotation={[0.82, 0.35, 0.55]}
        scale={[1.15, 1, 1]}
      >
        <mesh>
          <torusGeometry args={[1.62, 0.012, 16, 180]} />

          <meshStandardMaterial
            color="#B88B45"
            metalness={0.95}
            roughness={0.24}
          />
        </mesh>

        {/* Moving orbital particle */}
        <mesh position={[1.62, 0, 0]}>
          <sphereGeometry args={[0.035, 20, 20]} />

          <meshStandardMaterial
            color="#FFF0C5"
            metalness={0.95}
            roughness={0.15}
            emissive="#D6AE62"
            emissiveIntensity={0.4}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ========================================
   GLB MODEL LOADER
======================================== */

function GLBPlanet() {
  const { scene } = useGLTF("/models/hero-planet.glb");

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
      <primitive
        object={model}
        scale={1}
        position={[0, 0, 0]}
      />
    </group>
  );
}

/* ========================================
   GLB ERROR HANDLING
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
    return {
      hasError: true,
    };
  }

  componentDidCatch(error: Error) {
    console.warn(
      "Hero GLB could not load. Using the default planet.",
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
   MAIN ORBITAL PLANET VIEWER
======================================== */

export default function OrbitalPlanet() {
  return (
    <div className="orbital-planet-viewer">
      <Canvas
        camera={{
          position: [0, 2.2, 6.5],
          fov: 38,
        }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
        }}
      >
        <ambientLight intensity={0.65} />

        <directionalLight
          position={[4, 5, 5]}
          intensity={2.2}
        />

        <pointLight
          position={[-4, 2, -3]}
          color="#00A878"
          intensity={18}
        />

        <pointLight
          position={[3, -2, 3]}
          color="#D6AE62"
          intensity={8}
        />

        <Suspense fallback={<ProceduralPlanet />}>
          <ModelErrorBoundary fallback={<ProceduralPlanet />}>
            <GLBPlanet />
          </ModelErrorBoundary>

          <Environment preset="studio" />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableRotate={false}
        />
      </Canvas>
    </div>
  );
}
