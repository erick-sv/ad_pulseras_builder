import { Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Component, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type Ref, type RefObject } from "react";
import { BackSide, MathUtils, PCFShadowMap, PerspectiveCamera, RepeatWrapping, Spherical, SRGBColorSpace, TextureLoader, Vector3, type DirectionalLight, type Texture } from "three";
import { frontMark, plateDisplay, rearMark, viewerPlate, withCartPlate } from "./plateDisplay";
import styles from "./BraceletViewer.module.scss";
import { logoPlates, plateVariant, type BraceletPiece } from "../domain/replaceLogoPlate";

interface StoneSurface {
  readonly url: string;
  readonly roughness: number;
  readonly metalness?: number;
  readonly clearcoat?: number;
  readonly bumpUrl?: string;
}

interface BraceletDesign {
  readonly pieces: readonly BraceletPiece[];
  readonly stoneSurfaces: Readonly<Record<string, StoneSurface>>;
  readonly stoneColors: Readonly<Record<string, string>>;
}

interface BraceletViewerProps extends BraceletDesign {
  readonly overlay?: ReactNode;
  readonly darkBackground: boolean;
  readonly selectedPieceIndex: number | null;
  readonly focusSelectedStone?: boolean;
  readonly pieceSelectionVersion?: number;
  readonly onSelectPiece?: (index: number) => void;
  readonly preview?: boolean;
  readonly active?: boolean;
  readonly captureRef?: Ref<() => string | undefined>;
}

const radius = 2.1;
const stoneRadius = 0.37;
const displayStandRadius = 2.9;
const displayStandDepth = 0.26;
const studioLinen = "studio-linen";
const studioLinenUrl = import.meta.env.BASE_URL + "assets/studio/linen.webp";
const displayBackground = "#ececea";
const darkDisplayBackground = "#49515b";
const verticalFov = 48;
const minDistance = 4;
const maxDistance = 13;
// A sphere enclosing the cord, the largest plate and the selection outline.
const framingRadius = radius + 0.55;

function framingDistance(aspect: number, subjectRadius = framingRadius) {
  const verticalHalfFov = MathUtils.degToRad(verticalFov / 2);
  const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * aspect);
  return 1.06 * subjectRadius / Math.sin(Math.min(verticalHalfFov, horizontalHalfFov));
}

const initialDistance = framingDistance(1);
const transitionSpeed = 3.2;
const selectionOutline = "bracelet-selection-outline";

function angledView(label: string, azimuth: number, polar: number) {
  return {
    label,
    theta: MathUtils.degToRad(azimuth),
    phi: MathUtils.degToRad(polar),
  };
}

const views = [
  // Keep all presets oblique to the bracelet's XY plane so the ring stays visible.
  angledView("Frente", 16, 65),
  angledView("Atrás", -164, 65),
  angledView("Izquierda", -42, 65),
  angledView("Derecha", 42, 65),
  angledView("Arriba", 12, 38),
  angledView("Abajo", 12, 142),
] as const;

const initialView = views[0];
const cameraOptions = {
  position: [
    initialDistance * Math.sin(initialView.phi) * Math.sin(initialView.theta),
    initialDistance * Math.cos(initialView.phi),
    initialDistance * Math.sin(initialView.phi) * Math.cos(initialView.theta),
  ] as [number, number, number],
  fov: verticalFov,
};

function captureThumbnail({ gl, scene, invalidate }: RootState): string | undefined {
  const source = gl.domElement;
  const crop = Math.min(source.width, source.height);
  if (!crop || gl.getContext().isContextLost()) return undefined;

  const thumbnail = document.createElement("canvas");
  thumbnail.width = thumbnail.height = 224;
  const context = thumbnail.getContext("2d");
  if (!context) return undefined;

  const aspect = source.width / source.height;
  const camera = new PerspectiveCamera(verticalFov, aspect, 0.1, 100);
  camera.position.set(...cameraOptions.position).setLength(framingDistance(Math.min(1, aspect)));
  camera.lookAt(0, 0, 0);
  const outline = scene.getObjectByName(selectionOutline);
  const outlineVisible = outline?.visible;
  if (outline) outline.visible = false;
  try {
    withCartPlate(scene, () => gl.render(scene, camera));
    context.drawImage(source, (source.width - crop) / 2, (source.height - crop) / 2,
      crop, crop, 0, 0, thumbnail.width, thumbnail.height);
    return thumbnail.toDataURL("image/jpeg", 0.84);
  } catch {
    return undefined;
  } finally {
    if (outline && outlineVisible !== undefined) outline.visible = outlineVisible;
    invalidate();
  }
}

type PresetView = (typeof views)[number];
const unavailable = <p data-viewer-unavailable>El visor 3D necesita WebGL. Puedes seguir editando la lista de piezas.</p>;

class ViewerErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback ?? unavailable : this.props.children;
  }
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

const touchPointerQuery = "(pointer: coarse)";

function subscribeToMedia(queryText: string, onChange: () => void) {
  const query = window.matchMedia(queryText);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const subscribeToReducedMotion = subscribeToMedia.bind(null, reducedMotionQuery);
const subscribeToTouchPointer = subscribeToMedia.bind(null, touchPointerQuery);

function pieceLayout(pieces: readonly BraceletPiece[]) {
  const widths = pieces.map((piece) => piece.kind === "stone"
    ? 2 * stoneRadius * piece.diameterMm / 8
    : 0.95 * piece.dimensionsMm[0] / 12);
  const totalWidth = widths.reduce((sum, width) => sum + width, 0);
  const full = pieces.length > 3;
  let occupiedWidth = 0;

  return {
    scale: full ? 2 * Math.PI * radius / totalWidth : 1,
    placements: widths.map((width, index) => {
      const fraction = full ? (occupiedWidth + width / 2) / totalWidth : index / pieces.length;
      occupiedWidth += width;
      const angle = Math.PI / 2 - 2 * Math.PI * fraction;
      const position: [number, number, number] = [radius * Math.cos(angle), radius * Math.sin(angle), 0];
      return { angle, position };
    }),
  };
}

function ViewCamera({ view, preview, rotating, reducedMotion, freeOrbit, focusPosition, fitRequest }: {
  readonly view: PresetView;
  readonly preview: boolean;
  readonly rotating: boolean;
  readonly freeOrbit: boolean;
  readonly focusPosition?: readonly [number, number, number];
  readonly fitRequest: number;
  readonly reducedMotion: boolean;
}) {
  const spherical = useRef(new Spherical());
  const previousFit = useRef(initialDistance);
  const appliedFitRequest = useRef(fitRequest);
  const focus = useRef(new Vector3());
  const focusTarget = useRef(new Vector3());
  const firstTransitionFrame = useRef(true);
  const previewLight = useRef<DirectionalLight>(null);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    firstTransitionFrame.current = true;
    focusTarget.current.set(...(focusPosition ?? [0, 0, 0]));
    invalidate();
  }, [invalidate, view, preview, rotating, reducedMotion, freeOrbit, focusPosition, fitRequest]);

  useFrame(({ camera, gl, size }, delta) => {
    const current = spherical.current.setFromVector3(camera.position);
    if (size.width > 0 && size.height > 0) {
      const fit = MathUtils.clamp(framingDistance(size.width / size.height), minDistance, maxDistance);
      if (fitRequest !== appliedFitRequest.current) {
        current.radius = fit;
        appliedFitRequest.current = fitRequest;
      } else if (fit !== previousFit.current) {
        current.radius = MathUtils.clamp(current.radius * fit / previousFit.current, minDistance, maxDistance);
      }
      previousFit.current = fit;
    }
    if (preview) {
      if (rotating) {
        current.theta += Math.min(delta, 0.08) * 0.42;
        invalidate();
      }
    } else if (!freeOrbit) {
      const angle = view.theta - current.theta;
      const thetaDelta = Math.atan2(Math.sin(angle), Math.cos(angle));
      const phiDelta = view.phi - current.phi;
      // The demand loop can report a long idle interval on its first frame.
      const frameTime = firstTransitionFrame.current ? Math.min(delta, 0.08) : delta;
      firstTransitionFrame.current = false;
      const progress = 1 - Math.exp(-transitionSpeed * frameTime);

      current.theta = reducedMotion || Math.abs(thetaDelta) < 0.0001
        ? view.theta
        : current.theta + thetaDelta * progress;
      current.phi = reducedMotion || Math.abs(phiDelta) < 0.0001
        ? view.phi
        : current.phi + phiDelta * progress;
      if (current.theta !== view.theta || current.phi !== view.phi) invalidate();
    }

    camera.position.setFromSpherical(current);
    if (reducedMotion || focus.current.distanceToSquared(focusTarget.current) < 0.00001) {
      focus.current.copy(focusTarget.current);
    } else {
      focus.current.lerp(focusTarget.current, 1 - Math.exp(-8 * Math.min(delta, 0.08)));
      invalidate();
    }
    camera.lookAt(focus.current);
    const aim = focus.current.toArray().map((value) => value.toFixed(3)).join(",");
    if (gl.domElement.dataset.cameraAim !== aim) gl.domElement.dataset.cameraAim = aim;
    if (previewLight.current) {
      previewLight.current.position
        .set(-current.radius * 0.42, current.radius * 0.45, 0)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
    }

    // Expose the applied camera direction independently of scene materials.
    const azimuth = MathUtils.euclideanModulo(MathUtils.radToDeg(current.theta) + 180, 360) - 180;
    const orientation = `${azimuth.toFixed(3)},${MathUtils.radToDeg(current.phi).toFixed(3)}`;
    const distance = current.radius.toFixed(4);
    if (gl.domElement.dataset.cameraDistance !== distance) {
      gl.domElement.dataset.cameraDistance = distance;
    }
    if (gl.domElement.dataset.cameraOrientation !== orientation) {
      gl.domElement.dataset.cameraOrientation = orientation;
    }
  });

  return (
    <>
      {preview && <directionalLight ref={previewLight} intensity={2.35} />}
      {(!preview || freeOrbit) && (
        <OrbitControls enableRotate={freeOrbit} enablePan={false} enableDamping={!freeOrbit || !reducedMotion}
          minDistance={minDistance} maxDistance={maxDistance} />
      )}
    </>
  );
}

interface BraceletSceneProps extends BraceletDesign {
  readonly selectedPieceIndex?: number | null;
  readonly onSelectPiece?: (index: number) => void;
  readonly studio?: boolean;
  readonly preview?: boolean;
  readonly background?: string;
  readonly thumbnailReady?: RefObject<boolean>;
}

const stoneReflections = (
  <Environment resolution={64} environmentIntensity={0.65}>
    <Lightformer position={[-3, 4, 5]} target={[0, 0, 0]} scale={[5, 2, 1]} intensity={3} />
    <Lightformer position={[4, -1, 4]} target={[0, 0, 0]} scale={[2, 4, 1]} intensity={1.5} />
  </Environment>
);

const smallPlateBackMark = "small-plate-back";
const smallPlateSilver = "small-plate-silver";
function plateTextureKey(name: string) {
  if (name === logoPlates.oroChica.name || name === logoPlates.blancoChica.name) return logoPlates.chica.name;
  if (name === logoPlates.oro.name || name === logoPlates.blanco.name) return logoPlates.grande.name;
  return name;
}

const plateTextures = [
  [logoPlates.chica.name, import.meta.env.BASE_URL + "assets/brand/small-plate-mark.svg"],
  [logoPlates.grande.name, import.meta.env.BASE_URL + "assets/brand/ad-monogram.svg"],
  [smallPlateBackMark, import.meta.env.BASE_URL + "assets/brand/small-plate-back.svg"],
  [smallPlateSilver, import.meta.env.BASE_URL + "assets/brand/small-plate-silver.webp"],
] as const;

function BraceletScene({
  pieces, stoneColors, stoneSurfaces, selectedPieceIndex, onSelectPiece, studio = false, preview = false,
  background = displayBackground, thumbnailReady,
}: BraceletSceneProps) {
  const textureScope = useMemo(() => ({ stoneSurfaces, studio }), [stoneSurfaces, studio]);
  const [loaded, setLoaded] = useState<{
    readonly scope: typeof textureScope;
    readonly textures: Readonly<Record<string, Texture>>;
  }>();
  const textures = loaded?.scope === textureScope ? loaded.textures : {};

  useEffect(() => {
    const { stoneSurfaces, studio } = textureScope;
    let active = true;
    const loader = new TextureLoader();
    const sources = Object.entries(stoneSurfaces).map(([name, surface]) => [name, surface.url] as const);
    sources.push(...plateTextures);
    if (studio) sources.push([studioLinen, studioLinenUrl]);
    const bumpSources = Object.entries(stoneSurfaces).flatMap(([name, surface]) =>
      surface.bumpUrl ? [[`bump:${name}`, surface.bumpUrl] as const] : []);
    const bumpKeys = new Set<string>(bumpSources.map(([key]) => key));
    sources.push(...bumpSources);
    const allocated = sources.map(([name, url]) =>
      loader.load(url, (texture) => {
        if (!active) return;
        if (name !== smallPlateSilver && !bumpKeys.has(name)) texture.colorSpace = SRGBColorSpace;
        if (name in stoneSurfaces || bumpKeys.has(name)) texture.wrapS = RepeatWrapping;
        texture.anisotropy = 4;
        setLoaded((previous) => ({
          scope: textureScope,
          textures: {
            ...(previous?.scope === textureScope ? previous.textures : {}),
            [name]: texture,
          },
        }));
      }, undefined, () => {
        // Keep rendering the base material when the asset cannot be decoded.
      }),
    );
    return () => {
      active = false;
      for (const texture of allocated) texture.dispose();
    };
  }, [textureScope]);
  useLayoutEffect(() => {
    if (!thumbnailReady) return;
    thumbnailReady.current = pieces.every((piece) => {
      if (piece.kind === "logo-plate") {
        const key = plateTextureKey(piece.name);
        return Boolean(textures[key] && (key !== logoPlates.chica.name ||
          (textures[smallPlateBackMark] && textures[smallPlateSilver])));
      }
      const surface = stoneSurfaces[piece.name];
      return !surface || Boolean(textures[piece.name] &&
        (!surface.bumpUrl || textures[`bump:${piece.name}`]));
    });
    return () => { thumbnailReady.current = false; };
  }, [pieces, stoneSurfaces, textures, thumbnailReady]);

  const { scale: sceneScale, placements } = useMemo(() => pieceLayout(pieces), [pieces]);
  const studioSurfaceZ = studio
    ? -Math.max(0.06, ...pieces.map((piece) => piece.kind === "stone"
      ? stoneRadius * sceneScale * piece.diameterMm / 8
      : 0.095 * sceneScale * piece.dimensionsMm[2] / 2))
    : 0;
  return (
    <>
      {stoneReflections}
      {studio ? <StudioSet surfaceZ={studioSurfaceZ} linen={textures[studioLinen] ?? null} /> : (
        <>
          <color attach="background" args={[background]} />
          <hemisphereLight args={["#f4f7ff", "#77706a", 0.85]} />
          {!preview && <>
            <directionalLight position={[-3, 4, 6]} intensity={2.15} />
            <directionalLight position={[4, -2, 3]} intensity={0.65} />
            <directionalLight position={[2, 3, -5]} intensity={1.05} />
          </>}
        </>
      )}
      <mesh castShadow={studio}>
        <torusGeometry args={[radius, 0.06, 12, 64]} />
        <meshStandardMaterial color="#82775f" roughness={0.8} />
      </mesh>
      {pieces.map((piece, index) => {
        const { angle, position } = placements[index];

        if (piece.kind === "logo-plate") {
          const [length, width, height] = piece.dimensionsMm;
          const key = plateTextureKey(piece.name);
          const engraving = textures[key];
          const { metal } = plateVariant(piece.name);
          const tint = metal === "Oro 14k Blanco" ? "#f4f1e7" : metal === "Oro 14k Amarillo" ? "#e5b65b" : "#d4d8dc";
          const markAspect = key === logoPlates.chica.name ? 192 / 144 : 512 / 244;
          const isSmallPlate = key === logoPlates.chica.name;
          const display = plateDisplay(piece, isSmallPlate, studio);
          const backEngraving = isSmallPlate ? textures[smallPlateBackMark] : display.adjusted ? engraving : undefined;
          const silverGrain = isSmallPlate ? textures[smallPlateSilver] : undefined;
          const markHeight = 0.43;
          const markWidth = markHeight * markAspect * (width / 8) / (length / 12);
          return (
            <group key={index} position={position} rotation={[0, 0, angle + Math.PI / 2]}
              name={display.adjusted ? viewerPlate : ""}
              userData={{ physicalThicknessScale: sceneScale * height / 2 }}
              scale={[sceneScale * length / 12, sceneScale * width * display.widthRatio / 8, sceneScale * height * display.thicknessRatio / 2]}
              onClick={onSelectPiece ? (event) => {
                if (event.delta > 6) return;
                event.stopPropagation();
                onSelectPiece(index);
              } : undefined}>

              <RoundedBox args={[0.95, isSmallPlate ? 0.66 : 0.58, 0.19]} radius={0.045} smoothness={2} castShadow={studio}>
                <meshStandardMaterial key={silverGrain ? "grain" : "plain"}
                  color={tint} metalness={0.86} roughness={isSmallPlate ? 0.36 : 0.3}
                  bumpMap={silverGrain} bumpScale={0.008} />
              </RoundedBox>
              {index === selectedPieceIndex && (
                <RoundedBox name={selectionOutline} args={[1.02, isSmallPlate ? 0.73 : 0.65, 0.23]} radius={0.055} smoothness={2}>
                  <meshBasicMaterial color="#E3C48C" side={BackSide} toneMapped={false} />
                </RoundedBox>
              )}
              {engraving && (
                <mesh name={frontMark} position={[0, 0, 0.097]} rotation={[0, 0, display.rotation]}
                  scale={[display.widthRatio, 1, 1]}>
                  <planeGeometry args={[markWidth, markHeight]} />
                  <meshStandardMaterial map={engraving} transparent alphaTest={0.15} depthWrite={false} roughness={0.65} />
                </mesh>
              )}
              {backEngraving && (
                // A half turn about X faces the back and shares the rotated front's up vector.
                <mesh name={rearMark} position={[0, 0, -0.097]} rotation={[Math.PI, 0, 0]}
                  scale={[display.widthRatio, 1, 1]}>
                  <planeGeometry args={[isSmallPlate ? markHeight * (280 / 228) * (width / 8) / (length / 12) : markWidth, markHeight]} />
                  <meshStandardMaterial map={backEngraving} transparent alphaTest={0.15} depthWrite={false} roughness={0.65} />
                </mesh>
              )}
            </group>
          );
        }

        const selected = index === selectedPieceIndex;
        const map = textures[piece.name] ?? null;
        const matte = piece.finish === "matte";
        const surface = stoneSurfaces[piece.name];
        const bumpMap = surface?.bumpUrl ? textures[`bump:${piece.name}`] ?? null : null;
        const roughness = surface?.roughness ?? 0.42;

        return (
          <group key={index} position={position} scale={sceneScale * piece.diameterMm / 8}>
            <mesh castShadow={studio} rotation={map || bumpMap ? [index * 0.61, index * 2.39996, 0] : undefined}
              onClick={onSelectPiece ? (event) => {
                if (event.delta > 6) return;
                event.stopPropagation();
                onSelectPiece(index);
              } : undefined}
            >
              <sphereGeometry args={[stoneRadius, studio ? 48 : 32, studio ? 32 : 24]} />
              <meshPhysicalMaterial
                key={`${Boolean(map)}:${Boolean(bumpMap)}`}
                map={map}
                color={map ? "#ffffff" : stoneColors[piece.name] ?? "#51635c"}
                roughness={matte ? 0.85 : roughness}
                metalness={surface?.metalness ?? 0}
                bumpMap={bumpMap}
                bumpScale={0.018}
                clearcoat={matte ? 0 : surface?.clearcoat ?? 0.3}
                clearcoatRoughness={roughness}
              />
            </mesh>
            {selected && (
              <mesh name={selectionOutline}>
                <sphereGeometry args={[0.43, 24, 16]} />
                <meshBasicMaterial color="#E3C48C" side={BackSide} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
}

function StudioSet({ surfaceZ, linen }: { readonly surfaceZ: number; readonly linen: Texture | null }) {
  return (
    <>
      <color attach="background" args={["#bdb8b1"]} />
      <hemisphereLight args={["#fff9ef", "#7c7368", 0.9]} />
      <directionalLight position={[-3, 2, 8]} intensity={1.65} castShadow
        shadow-mapSize={[1024, 1024]} shadow-radius={7} shadow-intensity={0.48} shadow-normalBias={0.02}
        shadow-camera-left={-4} shadow-camera-right={4}
        shadow-camera-top={4} shadow-camera-bottom={-4}
      />
      <directionalLight position={[4, -2, 3]} intensity={0.55} color="#eef3ff" />
      <pointLight position={[-3, 4, 4]} intensity={26} color="#fff0dc" />
      <mesh castShadow receiveShadow
        position={[0, 0, surfaceZ - displayStandDepth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[displayStandRadius - 0.06, displayStandRadius, displayStandDepth, 96]} />
        <meshStandardMaterial attach="material-0" color="#9b8c79" roughness={1} />
        <meshStandardMaterial key={linen ? "textured" : "solid"} attach="material-1"
          color={linen ? "#eee2cf" : "#c5b7a3"}
          map={linen} roughness={1} />
        <meshStandardMaterial attach="material-2" color="#9b8c79" roughness={1} />
      </mesh>
      <mesh receiveShadow position={[0, 0, surfaceZ - displayStandDepth - 0.002]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial key={linen ? "textured" : "solid"}
          color={linen ? "#a09b94" : "#8d8680"} map={linen} roughness={1} />
      </mesh>
    </>
  );
}

function StudioCamera() {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    if (size.width <= 0 || size.height <= 0) return;
    const distance = framingDistance(size.width / size.height, displayStandRadius);
    camera.position.set(0.18, -0.57, 0.81).setLength(distance);
    camera.lookAt(0, 0, -0.3);
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  return null;
}

const studioGl = { preserveDrawingBuffer: true };
const studioUnavailable = <p role="status">El render de estudio necesita WebGL. Puedes cerrar esta vista y seguir editando.</p>;

export function BraceletStudio(props: BraceletDesign) {
  return (
    <div className={styles.studioCanvas}>
      <ViewerErrorBoundary fallback={studioUnavailable}>
        <Canvas camera={cameraOptions} dpr={[1.5, 2]} gl={studioGl} frameloop="demand" shadows={{ type: PCFShadowMap }} fallback={studioUnavailable}>
          <StudioCamera />
          <BraceletScene {...props} studio />
        </Canvas>
      </ViewerErrorBoundary>
    </div>
  );
}

export function BraceletViewer({ overlay, darkBackground, preview = false, active = true, captureRef, focusSelectedStone = false, pieceSelectionVersion = 0, ...props }: BraceletViewerProps) {
  const root = useRef<RootState | null>(null);
  const thumbnailReady = useRef(false);
  useImperativeHandle(captureRef, () => () =>
    active && thumbnailReady.current && root.current ? captureThumbnail(root.current) : undefined, [active]);
  const [view, setView] = useState<PresetView>(initialView);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [dismissedSelection, setDismissedSelection] = useState<number | null>(null);
  const [fitRequest, setFitRequest] = useState(0);
  const focusIndex = focusSelectedStone && !preview && pieceSelectionVersion !== dismissedSelection
    ? props.selectedPieceIndex : null;
  const focusPosition = useMemo(() => focusIndex !== null && props.pieces[focusIndex]?.kind === "stone"
    ? pieceLayout(props.pieces).placements[focusIndex].position : undefined, [focusIndex, props.pieces]);
  const viewsButton = useRef<HTMLButtonElement>(null);

  function closeViews() {
    setViewsOpen(false);
    viewsButton.current?.focus();
  }
  const [introInteracted, setIntroInteracted] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false,
  );
  const freeOrbit = useSyncExternalStore(
    subscribeToTouchPointer, () => window.matchMedia(touchPointerQuery).matches, () => false,
  );
  const restoreFrame = useCallback(() => {
    if (!active || preview) return;
    setDismissedSelection(pieceSelectionVersion);
    setFitRequest((request) => request + 1);
  }, [active, preview, pieceSelectionVersion]);

  useEffect(() => {
    if (!active || preview) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat) return;
      if (viewsOpen) closeViews();
      else restoreFrame();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [active, preview, restoreFrame, viewsOpen]);

  return (
    <section aria-label="Visor 3D" aria-description={preview ? undefined : "Toca el fondo o pulsa Escape para recuperar el encuadre completo."}>
      <div className={preview || freeOrbit ? styles.previewLayout : styles.layout}>
        <div className={styles.canvas} onPointerDownCapture={preview && freeOrbit
          ? () => setIntroInteracted(true) : undefined}>
          <ViewerErrorBoundary>
            <Canvas onPointerMissed={restoreFrame}
              camera={cameraOptions} dpr={[1, 1.5]} frameloop={active ? "demand" : "never"} fallback={unavailable}
              onCreated={(state) => { root.current = state; }}>
              <BraceletScene {...props} preview={preview} thumbnailReady={thumbnailReady}
                background={darkBackground ? darkDisplayBackground : displayBackground} />
              <ViewCamera view={view} preview={preview} freeOrbit={freeOrbit} focusPosition={focusPosition}
                fitRequest={fitRequest}
                rotating={active && preview && !introInteracted && !reducedMotion} reducedMotion={reducedMotion} />
            </Canvas>
          </ViewerErrorBoundary>
          {overlay}
        </div>
        {!preview && !freeOrbit && (
          <div className={styles.controls} onKeyDown={(event) => {
            if (event.key === "Escape" && viewsOpen) {
              event.stopPropagation();
              closeViews();
            }
          }}>
            <button className={styles.viewsToggle} ref={viewsButton} type="button" aria-expanded={viewsOpen}
              aria-controls="bracelet-view-controls" onClick={() => setViewsOpen((open) => !open)}>
              Vistas · {view.label}
            </button>
            <div className={styles.viewPanel} id="bracelet-view-controls" data-open={viewsOpen}>
              <div className={styles.views} role="group" aria-label="Ángulos de la pulsera">
              {views.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={view === preset}
                  onClick={() => {
                    setDismissedSelection(pieceSelectionVersion);
                    setView(preset);
                    if (viewsOpen) closeViews();
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
