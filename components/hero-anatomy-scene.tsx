"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useState } from "react";
import * as THREE from "three";

function Segment({ start, end, radius, color }: {
  start: [number, number, number];
  end: [number, number, number];
  radius: number;
  color: string;
}) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const midpoint = a.clone().add(b).multiplyScalar(0.5);
  const rotation = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize(),
  );
  return <mesh position={midpoint} quaternion={rotation}>
    <capsuleGeometry args={[radius, Math.max(0.02, direction.length() - radius * 2), 5, 8]} />
    <meshStandardMaterial color={color} roughness={0.78} />
  </mesh>;
}

function AnatomyFigure({ layer }: { layer: "muscles" | "skeleton" }) {
  const skin = "#b98570";
  const muscle = "#bd625f";
  const bone = "#e4d8bd";
  const surface = layer === "muscles" ? muscle : bone;
  return <group position={[0, -0.05, 0]}>
    {layer === "muscles" ? <>
      <mesh position={[0, 1.53, 0]}><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color={skin} roughness={0.8} /></mesh>
      <mesh position={[0, 0.75, 0]}><capsuleGeometry args={[0.34, 0.76, 5, 12]} /><meshStandardMaterial color={muscle} roughness={0.8} /></mesh>
      <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.3, 14, 10]} /><meshStandardMaterial color={muscle} /></mesh>
      {[-1, 1].map((side) => <group key={side}>
        <Segment start={[side * 0.3, 1.05, 0]} end={[side * 0.58, 0.48, 0.02]} radius={0.115} color={muscle} />
        <mesh position={[side * 0.59, 0.48, 0.02]}><sphereGeometry args={[0.105, 10, 8]} /><meshStandardMaterial color={muscle} /></mesh>
        <Segment start={[side * 0.59, 0.48, 0.02]} end={[side * 0.68, -0.06, 0.02]} radius={0.075} color={skin} />
        <Segment start={[side * 0.17, 0.02, 0]} end={[side * 0.2, -0.75, 0]} radius={0.14} color={muscle} />
        <Segment start={[side * 0.2, -0.75, 0]} end={[side * 0.22, -1.48, 0]} radius={0.095} color={muscle} />
        <mesh position={[side * 0.22, -1.56, 0.06]}><boxGeometry args={[0.14, 0.08, 0.28]} /><meshStandardMaterial color={skin} /></mesh>
        <mesh position={[side * 0.49, 0.91, 0]} rotation={[0, 0, side * -0.3]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color={muscle} /></mesh>
      </group>)}
    </> : <>
      <mesh position={[0, 1.53, 0]}><sphereGeometry args={[0.17, 12, 10]} /><meshStandardMaterial color={bone} /></mesh>
      <Segment start={[0, 1.34, 0]} end={[0, 0.1, 0]} radius={0.045} color={bone} />
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 1.1 - i * 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.19 - i * 0.008, 0.018, 5, 14]} /><meshStandardMaterial color={bone} /></mesh>)}
      <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.25, 12, 10]} /><meshStandardMaterial color={bone} /></mesh>
      {[-1, 1].map((side) => <group key={side}>
        <Segment start={[side * 0.1, 1.18, 0]} end={[side * 0.46, 0.88, 0]} radius={0.045} color={bone} />
        <Segment start={[side * 0.46, 0.88, 0]} end={[side * 0.59, 0.42, 0]} radius={0.035} color={bone} />
        <Segment start={[side * 0.59, 0.42, 0]} end={[side * 0.67, -0.08, 0]} radius={0.025} color={bone} />
        <Segment start={[side * 0.16, 0.02, 0]} end={[side * 0.2, -0.75, 0]} radius={0.05} color={bone} />
        <Segment start={[side * 0.2, -0.75, 0]} end={[side * 0.22, -1.48, 0]} radius={0.035} color={bone} />
      </group>)}
    </>}
    {layer === "muscles" && <mesh position={[0, 1.1, 0]}><sphereGeometry args={[0.32, 14, 10]} /><meshStandardMaterial color={surface} roughness={0.8} /></mesh>}
  </group>;
}

export default function AnatomyScene() {
  const [layer, setLayer] = useState<"muscles" | "skeleton">("muscles");
  return <div className="relative h-[390px] w-full overflow-hidden rounded-[28px] border border-[#55D6D0]/20 bg-[radial-gradient(ellipse_at_50%_42%,#1b3b4a_0%,#101b2d_58%,#0b1422_100%)] sm:h-[470px]">
    <div className="absolute left-4 top-4 z-10">
      <p className="text-[9px] font-bold tracking-[.24em] text-[#55D6D0]">INTERACTIVE 3D MODEL</p>
      <p className="mt-1 text-[11px] text-slate-300">Drag to rotate · Pinch or scroll to zoom</p>
    </div>
    <div className="absolute right-4 top-4 z-10 flex rounded-xl border border-white/10 bg-[#0b1422]/80 p-1">
      <button type="button" onClick={() => setLayer("muscles")} aria-pressed={layer === "muscles"} className={`rounded-lg px-3 py-2 text-[10px] font-bold transition ${layer === "muscles" ? "bg-[#16B8A6] text-[#071923]" : "text-slate-300 hover:bg-white/10"}`}>Muscles</button>
      <button type="button" onClick={() => setLayer("skeleton")} aria-pressed={layer === "skeleton"} className={`rounded-lg px-3 py-2 text-[10px] font-bold transition ${layer === "skeleton" ? "bg-[#16B8A6] text-[#071923]" : "text-slate-300 hover:bg-white/10"}`}>Bones</button>
    </div>
    <Canvas
      dpr={[1, 1]}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      camera={{ position: [2.7, 0.45, 4.6], fov: 38 }}
      frameloop="demand"
      onCreated={({ gl }) => { gl.setClearColor("#101b2d", 0); }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 5, 4]} intensity={2} />
        <pointLight position={[-3, 1, -2]} intensity={0.8} color="#55D6D0" />
        <AnatomyFigure layer={layer} />
        <OrbitControls makeDefault enablePan={false} minDistance={3.2} maxDistance={7} minPolarAngle={0.45} maxPolarAngle={2.5} />
      </Suspense>
    </Canvas>
    <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-[10px] text-slate-300">Explore the body from every angle</div>
  </div>;
}
