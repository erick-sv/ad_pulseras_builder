import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode } from "react";
import type { BraceletPiece } from "../domain/replaceLogoPlate";

interface BraceletViewerProps {
  readonly pieces: readonly BraceletPiece[];
  readonly plateColors: Readonly<Record<string, string>>;
}

const radius = 2.1;
const unavailable = <p>El visor 3D necesita WebGL. Puedes seguir editando la lista de piezas.</p>;

class ViewerErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? unavailable : this.props.children;
  }
}

function BraceletScene({ pieces, plateColors }: BraceletViewerProps) {
  return (
    <>
      <color attach="background" args={["#101010"]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 4, 6]} intensity={3} />
      <directionalLight position={[-4, -2, 3]} intensity={1.4} />
      <mesh>
        <torusGeometry args={[radius, 0.06, 12, 64]} />
        <meshStandardMaterial color="#82775f" roughness={0.8} />
      </mesh>
      {pieces.map((piece, index) => {
        const angle = Math.PI / 2 - (2 * Math.PI * index) / pieces.length;
        const position: [number, number, number] = [
          radius * Math.cos(angle),
          radius * Math.sin(angle),
          0,
        ];

        if (piece.kind === "logo-plate") {
          return (
            <group key={index} position={position} rotation={[0, 0, angle + Math.PI / 2]}>
              <mesh>
                <boxGeometry args={[0.95, 0.58, 0.19]} />
                <meshStandardMaterial
                  color={plateColors[piece.name] ?? "#C6A66B"}
                  metalness={0.55}
                  roughness={0.3}
                />
              </mesh>
              <mesh position={[0, 0, 0.1]}>
                <boxGeometry args={[0.47, 0.075, 0.014]} />
                <meshStandardMaterial color="#292929" roughness={0.75} />
              </mesh>
            </group>
          );
        }

        return (
          <mesh key={index} position={position}>
            <sphereGeometry args={[0.37, 24, 16]} />
            <meshStandardMaterial color="#51635c" roughness={0.42} />
          </mesh>
        );
      })}
      <OrbitControls enablePan={false} minDistance={4} maxDistance={13} />
    </>
  );
}

export function BraceletViewer(props: BraceletViewerProps) {
  return (
    <section aria-labelledby="bracelet-viewer">
      <h2 id="bracelet-viewer">Visor 3D</h2>
      <p>Arrastra para girar. Usa la rueda o pellizca para acercar o alejar.</p>
      <div style={{ height: "clamp(18rem, 50vw, 28rem)", maxWidth: "48rem" }}>
        <ViewerErrorBoundary>
          <Canvas
            camera={{ position: [1, -2.5, 7.5], fov: 48 }}
            dpr={[1, 1.5]}
            fallback={unavailable}
          >
            <BraceletScene {...props} />
          </Canvas>
        </ViewerErrorBoundary>
      </div>
    </section>
  );
}
