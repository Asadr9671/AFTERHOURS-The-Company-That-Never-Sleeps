"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useRef, useMemo } from "react";
import {
  Color,
  Vector3,
  MathUtils,
  Mesh,
  Group,
  DirectionalLight,
  MeshStandardMaterial,
} from "three";
import type { MutableRefObject } from "react";
type Props = {
  progress: MutableRefObject<number>;
  floor: number | null;
  onFloor: (f: number) => void;
  onReady: () => void;
  reduced: boolean;
  active: boolean;
};
function Model({ progress, floor, onFloor, onReady, reduced }: Props) {
  const { scene } = useGLTF("/assets/office.glb");
  const model = useMemo(() => scene.clone(true), [scene]);
  const { camera, scene: world } = useThree();
  const sun = useRef<DirectionalLight>(null);
  const root = useRef<Group>(null);
  const target = useMemo(() => new Vector3(), []);
  const aim = useMemo(() => new Vector3(0, 5.5, 0), []);
  const colors = useMemo(
    () =>
      ["#ecddc9", "#eddfcb", "#d7a381", "#17243d", "#17243d", "#eee0cc"].map(
        (c) => new Color(c),
      ),
    [],
  );
  const glow = useMemo(
    () =>
      Array.from({ length: 5 }, (_, j) =>
        ["Screen", "Fixture"].flatMap((name) => {
          const mesh = model.getObjectByName(
            "Floor_" + (j + 1) + "_" + name,
          ) as Mesh | undefined;
          if (!mesh || !(mesh.material instanceof MeshStandardMaterial))
            return [];
          const mat = mesh.material.clone();
          mesh.material = mat;
          return [mat];
        }),
      ),
    [model],
  );
  const beacon = useRef<Mesh>(null);
  const parts = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        node: model.getObjectByName("Floor_" + (i + 1)),
        people: model.getObjectByName("Employees_" + (i + 1)),
        path: model.getObjectByName("Path_" + (i + 1)),
      })),
    [model],
  );
  useEffect(() => {
    model.traverse((obj) => {
      if (obj instanceof Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    onReady();
  }, [model, onReady]);
  useFrame((state, dt) => {
    const p = MathUtils.clamp(progress.current, 0, 5),
      speed = reduced ? 1 : 1 - Math.exp(-6 * Math.min(dt, 0.1));
    const distance = (n: number) => Math.max(0, 1 - Math.abs(n - p));
    const explode = distance(4);
    const focus = floor !== null && p > 3.55 && p < 4.45;
    const i = Math.min(4, Math.floor(p));
    (world.background as Color).copy(colors[i]).lerp(colors[i + 1], p - i);
    const intro = reduced ? 0 : Math.max(0, 1 - state.clock.elapsedTime / 1.5);
    parts.forEach(({ node, people, path }, j) => {
      if (node)
        node.position.y =
          0.09 + 2.26 * j + explode * j * 0.98 + intro * j * 1.2;
      if (people) {
        people.visible = p < 2.1 || p > 4.6;
        people.position.x = Math.min(1, Math.abs(p - 1.5)) * 0.24 + intro * 0.7;
      }
      if (path) path.visible = p > 2.5 && p < 4.8;
    });
    glow.forEach((materials, j) =>
      materials.forEach((mat) => {
        mat.emissiveIntensity =
          p < 1.4
            ? Math.min(1, state.clock.elapsedTime * 1.5 - j * 0.15)
            : Math.max(
                0.02,
                1 -
                  Math.min(
                    1,
                    Math.abs(p - 2) < 0.75 ? 1 - Math.abs(p - 2) / 0.75 : 0,
                  ) *
                    1.55,
              ) +
              distance(3) * (1.5 + j * 0.12);
      }),
    );
    if (beacon.current) {
      beacon.current.visible = p > 2.65 && p < 4.85;
      const phase = (state.clock.elapsedTime * 0.4) % 5;
      beacon.current.position.set(
        -3.5 + (phase % 1) * 7,
        0.27 + Math.floor(phase) * (2.26 + explode * 0.98),
        2.73,
      );
    }
    const roof = model.getObjectByName("Roof");
    if (roof) {
      roof.position.y = 11.39 + explode * 5.4 + intro * 6;
      roof.visible = explode < 0.88;
    }
    if (root.current)
      root.current.rotation.y = MathUtils.lerp(
        root.current.rotation.y,
        -0.12 + distance(1) * 0.19 + explode * 0.12 + state.pointer.x * 0.035,
        speed,
      );
    const y = focus ? 1 + (floor ?? 0) * 3.24 : 5.6 + explode * 1.8;
    const zoom = focus ? 0.72 : 1 - distance(1) * 0.17 + explode * 0.14;
    camera.position.lerp(
      target.set(15 * zoom, y + 7.3 * zoom, 22 * zoom),
      speed,
    );
    aim.lerp(target.set(0, y, 0), speed);
    camera.lookAt(aim);
    if (sun.current) {
      sun.current.intensity = 3.1 - distance(3) * 2.25 - explode * 1.75;
      sun.current.position.set(5 - p * 2, 15, 8);
    }
  });
  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight
        ref={sun}
        position={[5, 15, 8]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={14}
        shadow-camera-bottom={-10}
        shadow-normalBias={0.04}
      />
      <group ref={root}>
        <mesh ref={beacon}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshBasicMaterial color="#ff7738" />
        </mesh>
        <primitive
          object={model}
          onClick={(e: { object: Mesh; stopPropagation: () => void }) => {
            if (progress.current < 3.5 || progress.current > 4.5) return;
            let node: Mesh | null = e.object;
            while (node) {
              const m = /^Floor_([1-5])$/.exec(node.name);
              if (m) {
                e.stopPropagation();
                onFloor(Number(m[1]) - 1);
                return;
              }
              node = node.parent as Mesh | null;
            }
          }}
        />
      </group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.035, 0]}
        receiveShadow
      >
        <planeGeometry args={[160, 160]} />
        <shadowMaterial transparent opacity={0.2} />
      </mesh>
    </>
  );
}
export default function Office(props: Props) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "never"}
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [15, 13, 22], fov: 37 }}
      gl={{ antialias: true, powerPreference: "low-power" }}
    >
      <color attach="background" args={["#ecddc9"]} />
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </Canvas>
  );
}
