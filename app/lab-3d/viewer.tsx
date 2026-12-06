"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment } from "@react-three/drei";
import { Suspense, useMemo, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

type Muscle = {
  id: string;
  name: string;
  origin: string;
  insertion: string;
  action: string;
  innervation: string;
  position: [number, number, number];
};

const muscles: Muscle[] = [
  { id: "biceps", name: "Biceps brachii", origin: "Short head: coracoid process. Long head: supraglenoid tubercle of scapula.", insertion: "Radial tuberosity and bicipital aponeurosis.", action: "Flexes the elbow and supinates the forearm.", innervation: "Musculocutaneous nerve (C5–C6).", position: [-0.83, 0.45, 0.27] },
  { id: "deltoid", name: "Deltoid", origin: "Lateral third of clavicle, acromion and spine of scapula.", insertion: "Deltoid tuberosity of humerus.", action: "Abducts the arm; anterior fibres flex and medially rotate, posterior fibres extend and laterally rotate.", innervation: "Axillary nerve (C5–C6).", position: [-0.7, 1.05, 0.03] },
  { id: "quadriceps", name: "Quadriceps femoris", origin: "Rectus femoris: AIIS; vasti: femur (with distinct proximal attachments).", insertion: "Patella via quadriceps tendon, then tibial tuberosity via patellar ligament.", action: "Extends the knee; rectus femoris also flexes the hip.", innervation: "Femoral nerve (L2–L4).", position: [-0.28, -0.85, 0.18] },
  { id: "gastrocnemius", name: "Gastrocnemius", origin: "Medial and lateral femoral condyles.", insertion: "Posterior calcaneus via the calcaneal (Achilles) tendon.", action: "Plantarflexes the ankle and assists knee flexion.", innervation: "Tibial nerve (S1–S2).", position: [0.28, -1.48, -0.12] },
];

function Capsule({ a, b, radius, color, onClick }: { a: THREE.Vector3; b: THREE.Vector3; radius: number; color: string; onClick?: () => void }) {
  const mid = useMemo(() => a.clone().add(b).multiplyScalar(0.5), [a, b]);
  const length = useMemo(() => a.distanceTo(b), [a, b]);
  const quaternion = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), [a, b]);
  return <mesh position={mid} quaternion={quaternion} onClick={onClick} castShadow>
    <capsuleGeometry args={[radius, Math.max(0.01, length - radius * 2), 6, 12]} />
    <meshStandardMaterial color={color} roughness={0.68} />
  </mesh>;
}

function Body({ selected, placed, onSelect, bonesVisible, musclesVisible }: {
  selected: string; placed: string[]; onSelect: (id: string) => void; bonesVisible: boolean; musclesVisible: boolean;
}) {
  const muscleColor = (id: string) => selected === id ? "#ffbd70" : placed.includes(id) ? "#e87955" : "#a94f55";
  const bone = "#d8d1bd";
  return <group position={[0, 0.05, 0]}>
    <mesh position={[0, 1.65, 0]} castShadow><sphereGeometry args={[0.22, 32, 32]} /><meshStandardMaterial color="#b98570" roughness={0.78} /></mesh>
    <mesh position={[0, 1.37, 0]} castShadow><cylinderGeometry args={[0.105, 0.13, 0.28, 24]} /><meshStandardMaterial color="#b98570" /></mesh>
    <mesh position={[0, 0.72, 0]} castShadow><capsuleGeometry args={[0.39, 0.75, 8, 24]} /><meshStandardMaterial color="#b98570" roughness={0.78} /></mesh>
    <mesh position={[0, 0.1, 0]} castShadow><sphereGeometry args={[0.34, 24, 20]} /><meshStandardMaterial color="#b98570" /></mesh>
    {[-1, 1].map((side) => <group key={side}>
      <Capsule a={new THREE.Vector3(side * 0.22, 0.02, 0)} b={new THREE.Vector3(side * 0.25, -0.83, 0)} radius={0.14} color="#b98570" />
      <Capsule a={new THREE.Vector3(side * 0.25, -0.83, 0)} b={new THREE.Vector3(side * 0.27, -1.57, 0)} radius={0.105} color="#b98570" />
      <mesh position={[side * 0.27, -1.68, 0.08]} rotation={[0, 0, side * -0.12]}><boxGeometry args={[0.17, 0.09, 0.34]} /><meshStandardMaterial color="#b98570" /></mesh>
      <Capsule a={new THREE.Vector3(side * 0.39, 1.18, 0)} b={new THREE.Vector3(side * 0.72, 0.55, 0)} radius={0.14} color="#b98570" />
      <Capsule a={new THREE.Vector3(side * 0.72, 0.55, 0)} b={new THREE.Vector3(side * 0.84, -0.05, 0)} radius={0.105} color="#b98570" />
      {musclesVisible && <>
        <mesh position={[side * 0.71, 0.82, 0.12]} rotation={[0, 0, side * -0.35]} onClick={() => onSelect("deltoid")} castShadow>
          <sphereGeometry args={[0.19, 24, 24]} /><meshStandardMaterial color={muscleColor("deltoid")} />
        </mesh>
        <mesh position={[side * 0.82, 0.36, 0.14]} rotation={[0, 0, side * -0.12]} onClick={() => onSelect("biceps")} castShadow>
          <capsuleGeometry args={[0.095, 0.35, 6, 12]} /><meshStandardMaterial color={muscleColor("biceps")} />
        </mesh>
        <mesh position={[side * 0.27, -0.46, 0.13]} onClick={() => onSelect("quadriceps")} castShadow>
          <capsuleGeometry args={[0.13, 0.48, 6, 12]} /><meshStandardMaterial color={muscleColor("quadriceps")} />
        </mesh>
        <mesh position={[side * 0.28, -1.23, -0.12]} onClick={() => onSelect("gastrocnemius")} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 6, 12]} /><meshStandardMaterial color={muscleColor("gastrocnemius")} />
        </mesh>
      </>}
      {bonesVisible && <group>
        <Capsule a={new THREE.Vector3(side * 0.22, 0.02, 0)} b={new THREE.Vector3(side * 0.25, -0.83, 0)} radius={0.045} color={bone} />
        <Capsule a={new THREE.Vector3(side * 0.25, -0.83, 0)} b={new THREE.Vector3(side * 0.27, -1.57, 0)} radius={0.035} color={bone} />
        <Capsule a={new THREE.Vector3(side * 0.39, 1.18, 0)} b={new THREE.Vector3(side * 0.72, 0.55, 0)} radius={0.045} color={bone} />
        <Capsule a={new THREE.Vector3(side * 0.72, 0.55, 0)} b={new THREE.Vector3(side * 0.84, -0.05, 0)} radius={0.032} color={bone} />
      </group>}
    </group>)}
    {bonesVisible && <group>
      <Capsule a={new THREE.Vector3(0, 1.35, 0)} b={new THREE.Vector3(0, 0.05, 0)} radius={0.045} color={bone} />
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 1.08 - i * 0.13, 0]}><torusGeometry args={[0.23 - i * 0.008, 0.018, 8, 24]} /><meshStandardMaterial color={bone} /></mesh>)}
      <mesh position={[0, 1.65, 0]}><sphereGeometry args={[0.16, 16, 16]} /><meshStandardMaterial color={bone} /></mesh>
    </group>}
  </group>;
}

export default function AnatomyViewer() {
  const [selected, setSelected] = useState("biceps");
  const [placed, setPlaced] = useState<string[]>([]);
  const [bonesVisible, setBonesVisible] = useState(false);
  const [musclesVisible, setMusclesVisible] = useState(true);
  const [message, setMessage] = useState("Drag a muscle from the tray onto the body, or select a highlighted muscle.");
  const active = muscles.find((muscle) => muscle.id === selected) ?? muscles[0];

  function dropMuscle(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain");
    if (!muscles.some((muscle) => muscle.id === id)) return;
    setSelected(id);
    setPlaced((current) => current.includes(id) ? current : [...current, id]);
    setMessage(muscles.find((muscle) => muscle.id === id)?.name + " added to your anatomy build.");
  }

  return <main className="min-h-screen bg-[#0b1422] text-white">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8">
      <a href="/dashboard" className="text-sm font-bold text-[#55d6d0]">← Nyro Anatomy</a>
      <div className="text-right"><p className="text-[10px] font-bold tracking-[.22em] text-[#55d6d0]">INTERACTIVE LEARNING</p><h1 className="text-lg font-extrabold">3D Anatomy Lab</h1></div>
    </header>
    <div className="mx-auto grid max-w-[1440px] gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs text-slate-400">FOUNDATION PROTOTYPE</p><h2 className="mt-1 text-xl font-bold">Musculoskeletal explorer</h2></div>
          <div className="flex gap-2">
            <button onClick={() => setMusclesVisible(v => !v)} className="rounded-lg border border-white/15 px-3 py-2 text-xs">{musclesVisible ? "Hide muscles" : "Show muscles"}</button>
            <button onClick={() => setBonesVisible(v => !v)} className="rounded-lg border border-white/15 px-3 py-2 text-xs">{bonesVisible ? "Hide bones" : "Show bones"}</button>
          </div>
        </div>
        <div onDragOver={(event) => event.preventDefault()} onDrop={dropMuscle} className="relative h-[540px] overflow-hidden rounded-2xl border border-[#55d6d0]/20 bg-[radial-gradient(ellipse_at_50%_42%,#1b3b4a_0%,#101b2d_55%,#0b1422_100%)] sm:h-[650px]">
          <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[10px] tracking-widest text-[#9bded9]">DRAG TO ROTATE · SCROLL TO ZOOM</div>
          <Canvas shadows camera={{ position: [3.7, 1.1, 5.8], fov: 38 }} dpr={[1, 1.6]}>
            <Suspense fallback={null}>
              <ambientLight intensity={1.3} />
              <directionalLight position={[4, 7, 5]} intensity={2.2} castShadow />
              <pointLight position={[-4, 2, -3]} intensity={1.2} color="#55d6d0" />
              <Body selected={selected} placed={placed} onSelect={setSelected} bonesVisible={bonesVisible} musclesVisible={musclesVisible} />
              <ContactShadows position={[0, -1.78, 0]} opacity={0.35} scale={5} blur={2.5} />
              <Environment preset="city" />
              <OrbitControls makeDefault enablePan={false} minDistance={3.2} maxDistance={9} target={[0, 0, 0]} />
            </Suspense>
          </Canvas>
          <div className="absolute bottom-4 left-4 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-300">{message}</div>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-slate-500">Prototype visualization, not a validated anatomical model. Detailed segmented GLB assets will replace the simplified geometry as they are prepared and reviewed.</p>
      </section>
      <aside className="space-y-4">
        <section className="rounded-2xl border border-white/10 bg-[#142438] p-5">
          <p className="text-[10px] font-bold tracking-[.2em] text-[#55d6d0]">MUSCLE IDENTIFICATION</p>
          <h2 className="mt-2 text-xl font-extrabold">{active.name}</h2>
          <div className="mt-4 space-y-3 text-sm">
            {([["Origin", active.origin], ["Insertion", active.insertion], ["Action", active.action], ["Innervation", active.innervation]] as const).map(([label, value]) => <div key={label}><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p><p className="mt-1 leading-6 text-slate-200">{value}</p></div>)}
          </div>
        </section>
        <section className="rounded-2xl border border-white/10 bg-[#142438] p-5">
          <div className="flex items-center justify-between"><h2 className="font-bold">Build a muscle set</h2><span className="text-xs text-[#55d6d0]">{placed.length}/{muscles.length}</span></div>
          <p className="mt-1 text-xs leading-5 text-slate-400">Drag a muscle into the viewer to add it to your build.</p>
          <div className="mt-4 space-y-2">
            {muscles.map((muscle) => <div key={muscle.id} draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", muscle.id)} onClick={() => setSelected(muscle.id)} className={`flex cursor-grab items-center justify-between rounded-xl border px-3 py-3 text-left text-sm transition ${selected === muscle.id ? "border-[#55d6d0]/60 bg-[#16b8a6]/10 text-white" : "border-white/10 bg-[#0e1a2a] text-slate-300 hover:border-white/25"}`}><span>{muscle.name}</span><span className="text-xs text-[#55d6d0]">{placed.includes(muscle.id) ? "Added ✓" : "Drag ↗"}</span></div>)}
          </div>
          <button onClick={() => { setPlaced([]); setSelected("biceps"); setMessage("Build reset. Drag a muscle from the tray onto the body."); }} className="mt-4 w-full rounded-lg border border-white/15 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5">Reset build</button>
        </section>
        <section className="rounded-2xl border border-[#16b8a6]/20 bg-[#16b8a6]/[0.07] p-4">
          <p className="text-xs font-bold text-[#55d6d0]">NYRO PRO CONCEPT</p>
          <p className="mt-2 text-xs leading-5 text-slate-300">The full drag-and-drop muscle assembly experience is being prototyped now. During the launch period, all learning tools will be available free; plan restrictions can be introduced only after the initial two-month free period.</p>
        </section>
      </aside>
    </div>
  </main>;
}
