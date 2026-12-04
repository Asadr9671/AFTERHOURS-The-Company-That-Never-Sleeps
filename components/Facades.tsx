import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import { Group, MeshBasicMaterial, SRGBColorSpace, MathUtils } from "three";
import { floors } from "./data";

const URLs = floors.flatMap((_, i) => [
  "/assets/front-" + i + ".webp",
  "/assets/side-" + i + ".webp",
]);
export function Facades({
  progress,
  select,
}: {
  progress: MutableRefObject<number>;
  select: (i: number) => void;
}) {
  const textures = useTexture(URLs);
  const groups = useRef<(Group | null)[]>([]),
    materials = useRef<(MeshBasicMaterial | null)[]>([]);
  useFrame(() => {
    const p = progress.current,
      explode = Math.max(0, 1 - Math.abs(p - 4));
    const cutaway = Math.max(0, 1 - Math.abs(p - 1) * 1.45);
    const opacity = Math.max(0, 1 - Math.max(explode, cutaway) * 1.6);
    groups.current.forEach((g, i) => {
      if (g) {
        g.position.y = 0.09 + 2.26 * i + explode * i * 0.98;
        g.visible = opacity > 0.015;
      }
    });
    materials.current.forEach((m) => {
      if (m) {
        m.opacity = opacity;
        m.color.setScalar(
          1 -
            0.48 *
              MathUtils.smoothstep(p, 1.6, 3) *
              (1 - MathUtils.smoothstep(p, 4.2, 5)),
        );
      }
    });
  });
  return (
    <>
      {floors.map((_, i) => (
        <group
          key={i}
          ref={(g) => {
            groups.current[i] = g;
          }}
          onClick={(e) => {
            e.stopPropagation();
            select(i);
          }}
        >
          {["front", "side"].map((side, s) => {
            const tex = textures[i * 2 + s];
            tex.colorSpace = SRGBColorSpace;
            return (
              <mesh
                key={side}
                position={s ? [3.875, 1.15, 0] : [0, 1.15, 2.756]}
                rotation={[0, s ? Math.PI / 2 : 0, 0]}
              >
                <planeGeometry args={[s ? 5.5 : 7.75, 2.26]} />
                <meshBasicMaterial
                  ref={(m) => {
                    materials.current[i * 2 + s] = m;
                  }}
                  map={tex}
                  transparent
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>
      ))}
    </>
  );
}
