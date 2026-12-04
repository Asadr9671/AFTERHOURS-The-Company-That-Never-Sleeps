"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useRef, useMemo } from "react";
import {
  PMREMGenerator,
  Vector3,
  MathUtils,
  Mesh,
  Group,
  DirectionalLight,
  MeshStandardMaterial,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Facades } from "./Facades";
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
  const { camera, gl, scene: world } = useThree();
  const sun = useRef<DirectionalLight>(null);
  const root = useRef<Group>(null);
  const target = useMemo(() => new Vector3(), []);
  const aim = useMemo(() => new Vector3(0, 5.5, 0), []);
  useEffect(() => {
    const room = new RoomEnvironment(),
      generator = new PMREMGenerator(gl);
    const env = generator.fromScene(room, 0.04);
    world.environment = env.texture;
    room.dispose();
    generator.dispose();
    return () => {
      world.environment = null;
      env.dispose();
    };
  }, [world, gl]);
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
    const night =
      MathUtils.smoothstep(p, 2, 3) * (1 - MathUtils.smoothstep(p, 4.2, 5));
    world.environmentIntensity = 0.72 - 0.42 * night;
    parts.forEach(({ node, people, path }, j) => {
      if (node) node.position.y = 0.09 + 2.26 * j + explode * j * 0.98;
      if (people) {
        const exit = MathUtils.smoothstep(p, 1.4 + j * 0.05, 2 + j * 0.04);
        const arrival = MathUtils.smoothstep(
          p,
          4.55 + j * 0.035,
          4.94 + j * 0.01,
        );
        people.visible = exit < 0.99 || arrival > 0.02;
        people.position.x =
          -1.8 * (1 - MathUtils.smoothstep(p, 0, 0.45)) +
          exit * 2.7 * (1 - arrival);
      }
      if (path) path.visible = p > 2.5 && p < 4.8;
    });
    glow.forEach((materials, j) =>
      materials.forEach((mat) => {
        mat.emissiveIntensity =
          p < 1.4
            ? MathUtils.smoothstep(p + 0.08, j * 0.035, 0.4 + j * 0.04)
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
      roof.position.y = 11.39 + explode * 5.4;
      roof.visible = explode < 0.88;
    }
    if (root.current)
      root.current.rotation.y = MathUtils.lerp(
        root.current.rotation.y,
        -0.18 + distance(1) * 0.41 - explode * 0.16 + state.pointer.x * 0.035,
        speed,
      );
    const y = focus ? 1 + (floor ?? 0) * 3.24 : 5.6 + explode * 1.8;
    const zoom = focus ? 0.63 : 0.81 - distance(1) * 0.21 + explode * 0.2;
    camera.position.lerp(
      target.set(
        (12 + distance(1) * 3) * zoom,
        y + (7.8 - distance(1) * 5) * zoom,
        22 * zoom,
      ),
      speed,
    );
    aim.lerp(target.set(0, y, 0), speed);
    camera.lookAt(aim);
    if (sun.current) {
      sun.current.intensity = 3.1 - night * 2.45;
      sun.current.position.set(-9 + p * 3, 15 - distance(2) * 11, 8);
      sun.current.color.setRGB(1, 1 - distance(2) * 0.4, 1 - distance(2) * 0.6);
    }
  });
  return (
    <>
      <ambientLight intensity={0.8} />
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
        <Facades progress={progress} select={onFloor} />
        <mesh ref={beacon}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshBasicMaterial color="#ff7738" />
        </mesh>
        <primitive
          object={model}
          onClick={(e: { object: Mesh; stopPropagation: () => void }) => {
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
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </Canvas>
  );
}
