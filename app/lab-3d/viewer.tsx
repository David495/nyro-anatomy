"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Suspense, useMemo, useState } from "react";
import * as THREE from "three";

type Layer = "bones" | "muscles" | "nerves" | "vessels";
type Structure = {
  id: string;
  name: string;
  layer: Layer;
  region: string;
  description: string;
  attachments?: string;
  action?: string;
  innervation?: string;
};

const structures: Structure[] = [
  { id: "clavicle", name: "Clavicle", layer: "bones", region: "Pectoral girdle", description: "An S-shaped long bone that connects the sternum to the scapula and acts as a strut to hold the upper limb away from the trunk.", attachments: "Medially: sternum. Laterally: acromion of scapula." },
  { id: "scapula", name: "Scapula", layer: "bones", region: "Pectoral girdle", description: "A flat triangular bone on the posterolateral thoracic wall. Its glenoid cavity articulates with the head of the humerus.", attachments: "Acromion, coracoid process, spine and glenoid cavity." },
  { id: "humerus", name: "Humerus", layer: "bones", region: "Arm", description: "The long bone of the arm. Its head articulates with the glenoid cavity; distally it contributes to the elbow joint.", attachments: "Proximal: glenoid cavity. Distal: radius and ulna." },
  { id: "radius", name: "Radius", layer: "bones", region: "Forearm", description: "The lateral forearm bone in anatomical position. It rotates around the ulna during pronation and supination.", attachments: "Proximally articulates with capitulum; distally with carpal bones." },
  { id: "ulna", name: "Ulna", layer: "bones", region: "Forearm", description: "The medial forearm bone in anatomical position. Its trochlear notch forms the major hinge articulation with the humerus.", attachments: "Proximal trochlear notch articulates with trochlea of humerus." },
  { id: "carpals", name: "Carpal bones", layer: "bones", region: "Wrist", description: "Eight short bones arranged in proximal and distal rows, forming the skeletal framework of the wrist.", attachments: "Proximal row: scaphoid, lunate, triquetrum, pisiform. Distal row: trapezium, trapezoid, capitate, hamate." },
  { id: "deltoid", name: "Deltoid", layer: "muscles", region: "Shoulder", description: "A thick triangular muscle covering the shoulder joint.", attachments: "Origin: lateral clavicle, acromion and spine of scapula. Insertion: deltoid tuberosity.", action: "Middle fibres abduct the arm; anterior fibres flex and medially rotate; posterior fibres extend and laterally rotate.", innervation: "Axillary nerve (C5–C6)." },
  { id: "biceps", name: "Biceps brachii", layer: "muscles", region: "Anterior arm", description: "A two-headed muscle in the anterior compartment of the arm.", attachments: "Long head: supraglenoid tubercle. Short head: coracoid process. Insertion: radial tuberosity and bicipital aponeurosis.", action: "Supinates the forearm and flexes the elbow; assists shoulder flexion.", innervation: "Musculocutaneous nerve (C5–C6)." },
  { id: "triceps", name: "Triceps brachii", layer: "muscles", region: "Posterior arm", description: "The principal muscle of the posterior compartment of the arm, with long, lateral and medial heads.", attachments: "Long head: infraglenoid tubercle. Lateral and medial heads: posterior humerus. Insertion: olecranon of ulna.", action: "Extends the elbow; long head also assists shoulder extension and adduction.", innervation: "Radial nerve (C6–C8)." },
  { id: "brachialis", name: "Brachialis", layer: "muscles", region: "Anterior arm", description: "A deep anterior arm muscle lying beneath biceps brachii and forming a powerful elbow flexor.", attachments: "Distal half of anterior humerus to coronoid process and ulnar tuberosity.", action: "Primary flexor of the elbow, regardless of forearm position.", innervation: "Musculocutaneous nerve (C5–C6), with a small radial contribution sometimes present." },
  { id: "brachioradialis", name: "Brachioradialis", layer: "muscles", region: "Lateral forearm", description: "A superficial muscle forming the lateral border of the cubital fossa.", attachments: "Lateral supracondylar ridge of humerus to distal radius near the styloid process.", action: "Flexes the elbow most effectively in the mid-prone position.", innervation: "Radial nerve (C5–C7)." },
  { id: "pronator", name: "Pronator teres", layer: "muscles", region: "Anterior forearm", description: "A superficial muscle that crosses the proximal forearm obliquely.", attachments: "Medial epicondyle and coronoid process to lateral midshaft of radius.", action: "Pronates the forearm and weakly assists elbow flexion.", innervation: "Median nerve (C6–C7)." },
  { id: "median", name: "Median nerve", layer: "nerves", region: "Arm and forearm", description: "Passes through the cubital fossa and enters the forearm between the heads of pronator teres. It supplies most anterior forearm flexors.", attachments: "Formed by lateral and medial roots of the brachial plexus (C5–T1)." },
  { id: "ulnar", name: "Ulnar nerve", layer: "nerves", region: "Medial arm and forearm", description: "Passes posterior to the medial epicondyle before entering the forearm between the heads of flexor carpi ulnaris.", attachments: "Mainly C8–T1, from the medial cord of the brachial plexus." },
  { id: "radial", name: "Radial nerve", layer: "nerves", region: "Posterior arm and forearm", description: "Travels in the radial groove of the humerus and supplies the extensor compartments of the arm and forearm.", attachments: "Posterior cord of brachial plexus (C5–T1)." },
  { id: "brachial-artery", name: "Brachial artery", layer: "vessels", region: "Arm", description: "The main arterial supply to the arm. It begins at the lower border of teres major and divides in the cubital fossa.", attachments: "Continuation of axillary artery; terminates as radial and ulnar arteries." },
];

function Segment({ start, end, radius, color, onClick, opacity = 1 }: {
  start: [number, number, number]; end: [number, number, number]; radius: number;
  color: string; onClick?: () => void; opacity?: number;
}) {
  const a = useMemo(() => new THREE.Vector3(...start), [start]);
  const b = useMemo(() => new THREE.Vector3(...end), [end]);
  const midpoint = useMemo(() => a.clone().add(b).multiplyScalar(0.5), [a, b]);
  const quaternion = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), [a, b]);
  return <mesh position={midpoint} quaternion={quaternion} onClick={onClick} castShadow>
    <capsuleGeometry args={[radius, Math.max(0.01, a.distanceTo(b) - radius * 2), 6, 12]} />
    <meshStandardMaterial color={color} roughness={0.66} transparent={opacity < 1} opacity={opacity} />
  </mesh>;
}

function AnatomyModel({ selected, visible, onSelect }: {
  selected: string; visible: Record<Layer, boolean>; onSelect: (id: string) => void;
}) {
  const bone = "#ded6c3";
  const muscle = "#a94f55";
  const active = "#f2b84b";
  const nerve = "#e8c65a";
  const vessel = "#d85c68";
  const color = (id: string, base: string) => selected === id ? active : base;
  return <group position={[0, 0.05, 0]}>
    {visible.bones && <>
      <mesh position={[-0.22, 1.03, 0]} rotation={[0, 0, -0.15]} onClick={() => onSelect("scapula")}><sphereGeometry args={[0.34, 20, 16]} /><meshStandardMaterial color={color("scapula", bone)} roughness={0.72} /></mesh>
      <Segment start={[-0.42, 1.36, 0]} end={[0.05, 1.24, 0]} radius={0.055} color={color("clavicle", bone)} onClick={() => onSelect("clavicle")} />
      <Segment start={[0.02, 1.2, 0]} end={[0.13, 0.15, 0]} radius={0.09} color={color("humerus", bone)} onClick={() => onSelect("humerus")} />
      <mesh position={[0.13, 0.13, 0]}><sphereGeometry args={[0.12, 18, 14]} /><meshStandardMaterial color={bone} /></mesh>
      <Segment start={[0.05, 0.08, 0.02]} end={[-0.09, -0.78, 0.02]} radius={0.043} color={color("ulna", bone)} onClick={() => onSelect("ulna")} />
      <Segment start={[0.21, 0.08, 0.08]} end={[0.29, -0.78, 0.08]} radius={0.04} color={color("radius", bone)} onClick={() => onSelect("radius")} />
      <mesh position={[0.1, -0.91, 0.04]} onClick={() => onSelect("carpals")}><boxGeometry args={[0.34, 0.19, 0.16]} /><meshStandardMaterial color={color("carpals", bone)} /></mesh>
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[0.02 + i * 0.075, -1.12, 0.04]}><capsuleGeometry args={[0.025, 0.23, 4, 6]} /><meshStandardMaterial color={bone} /></mesh>)}
    </>}
    {visible.muscles && <>
      <Segment start={[-0.06, 1.2, 0.14]} end={[0.19, 0.73, 0.19]} radius={0.18} color={color("deltoid", muscle)} onClick={() => onSelect("deltoid")} />
      <Segment start={[0.02, 1.05, 0.16]} end={[0.12, 0.19, 0.17]} radius={0.105} color={color("biceps", muscle)} onClick={() => onSelect("biceps")} />
      <Segment start={[-0.12, 1.04, -0.13]} end={[0.04, 0.19, -0.12]} radius={0.11} color={color("triceps", muscle)} onClick={() => onSelect("triceps")} />
      <Segment start={[0.12, 0.82, 0.22]} end={[0.13, 0.2, 0.2]} radius={0.075} color={color("brachialis", "#bd7167")} onClick={() => onSelect("brachialis")} />
      <Segment start={[0.19, 0.05, 0.2]} end={[0.32, -0.77, 0.18]} radius={0.075} color={color("brachioradialis", "#bd7167")} onClick={() => onSelect("brachioradialis")} />
      <Segment start={[-0.02, 0.02, 0.22]} end={[0.27, -0.48, 0.22]} radius={0.055} color={color("pronator", "#bd7167")} onClick={() => onSelect("pronator")} />
    </>}
    {visible.nerves && <>
      <Segment start={[-0.01, 1.12, 0.25]} end={[0.04, 0.12, 0.25]} radius={0.018} color={color("median", nerve)} onClick={() => onSelect("median")} />
      <Segment start={[-0.25, 1.12, -0.08]} end={[-0.14, 0.05, -0.05]} radius={0.018} color={color("ulnar", "#d9b74b")} onClick={() => onSelect("ulnar")} />
      <Segment start={[-0.1, 1.1, -0.2]} end={[0.24, 0.12, -0.12]} radius={0.02} color={color("radial", "#f0d77a")} onClick={() => onSelect("radial")} />
    </>}
    {visible.vessels && <Segment start={[0.08, 1.1, 0.28]} end={[0.13, 0.1, 0.28]} radius={0.025} color={color("brachial-artery", vessel)} onClick={() => onSelect("brachial-artery")} />}
  </group>;
}

export default function AnatomyViewer() {
  const [selected, setSelected] = useState("biceps");
  const [visible, setVisible] = useState<Record<Layer, boolean>>({ bones: true, muscles: true, nerves: false, vessels: false });
  const active = structures.find((item) => item.id === selected) ?? structures[0];
  const layers: { id: Layer; label: string; color: string }[] = [
    { id: "bones", label: "Bones", color: "#ded6c3" },
    { id: "muscles", label: "Muscles", color: "#bd7167" },
    { id: "nerves", label: "Nerves", color: "#e8c65a" },
    { id: "vessels", label: "Arteries", color: "#d85c68" },
  ];
  const grouped = layers.map((layer) => ({ ...layer, items: structures.filter((item) => item.layer === layer.id) }));

  return <main className="min-h-screen bg-[#0b1422] text-white">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8">
      <a href="/dashboard" className="text-sm font-bold text-[#55d6d0]">← Nyro Anatomy</a>
      <div className="text-right"><p className="text-[10px] font-bold tracking-[.22em] text-[#55d6d0]">INTERACTIVE LEARNING</p><h1 className="text-lg font-extrabold">Upper Limb Anatomy Lab</h1></div>
    </header>
    <div className="mx-auto grid max-w-[1480px] gap-5 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="min-w-0">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs text-slate-400">REGION 01 / PECTORAL GIRDLE TO HAND</p><h2 className="mt-1 text-xl font-bold">Explore the upper limb</h2></div>
          <button type="button" onClick={() => setVisible({ bones: true, muscles: true, nerves: false, vessels: false })} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300 hover:bg-white/5">Reset layers</button>
        </div>
        <div className="mb-3 flex flex-wrap gap-2">
          {layers.map((layer) => <button key={layer.id} type="button" aria-pressed={visible[layer.id]} onClick={() => setVisible((current) => ({ ...current, [layer.id]: !current[layer.id] }))} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition ${visible[layer.id] ? "border-[#55d6d0]/50 bg-[#16b8a6]/10 text-white" : "border-white/10 text-slate-400"}`}><span className="h-2 w-2 rounded-full" style={{ background: layer.color }} />{layer.label}<span className="text-[10px]">{visible[layer.id] ? "ON" : "OFF"}</span></button>)}
        </div>
        <div className="relative h-[560px] overflow-hidden rounded-2xl border border-[#55d6d0]/20 bg-[radial-gradient(ellipse_at_50%_42%,#1b3b4a_0%,#101b2d_55%,#0b1422_100%)] sm:h-[680px]">
          <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[10px] tracking-widest text-[#9bded9]">DRAG TO ROTATE · SCROLL TO ZOOM</div>
          <Canvas shadows camera={{ position: [2.9, 0.35, 4.8], fov: 39 }} dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: "low-power" }}>
            <Suspense fallback={null}>
              <ambientLight intensity={1.25} />
              <directionalLight position={[4, 7, 5]} intensity={2} castShadow />
              <pointLight position={[-4, 2, -3]} intensity={1.1} color="#55d6d0" />
              <AnatomyModel selected={selected} visible={visible} onSelect={setSelected} />
              <ContactShadows position={[0, -1.28, 0]} opacity={0.3} scale={4} blur={2.5} />
              <OrbitControls makeDefault enablePan={false} minDistance={2.8} maxDistance={8} target={[0, 0.15, 0]} />
            </Suspense>
          </Canvas>
          <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-300">Select a visible structure to study it</div>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-slate-500">Learning schematic only. This prototype uses simplified geometry and is not a validated anatomical model. Detailed, anatomically reviewed segmented 3D assets will replace these shapes as they are sourced.</p>
      </section>
      <aside className="space-y-4">
        <section className="rounded-2xl border border-white/10 bg-[#142438] p-5">
          <p className="text-[10px] font-bold tracking-[.2em] text-[#55d6d0]">{active.region.toUpperCase()} / {active.layer.toUpperCase()}</p>
          <h2 className="mt-2 text-xl font-extrabold">{active.name}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">{active.description}</p>
          {active.attachments && <div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Attachments / course notes</p><p className="mt-1 text-sm leading-6 text-slate-200">{active.attachments}</p></div>}
          {active.action && <div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Action</p><p className="mt-1 text-sm leading-6 text-slate-200">{active.action}</p></div>}
          {active.innervation && <div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Innervation</p><p className="mt-1 text-sm leading-6 text-slate-200">{active.innervation}</p></div>}
        </section>
        <section className="rounded-2xl border border-white/10 bg-[#142438] p-5">
          <h2 className="font-bold">Structure index</h2>
          <p className="mt-1 text-xs leading-5 text-slate-400">Choose a structure here or select it directly on the model.</p>
          <div className="mt-4 space-y-4">
            {grouped.map((group) => <div key={group.id}>
              <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{group.label}</span><span className="text-[10px] text-slate-500">{group.items.length}</span></div>
              <div className="grid grid-cols-2 gap-2">
                {group.items.map((item) => <button key={item.id} type="button" disabled={!visible[item.layer]} onClick={() => setSelected(item.id)} className={`rounded-lg border px-2.5 py-2 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-35 ${selected === item.id ? "border-[#55d6d0]/60 bg-[#16b8a6]/10 text-white" : "border-white/10 bg-[#0e1a2a] text-slate-300 hover:border-white/25"}`}>{item.name}</button>)}
              </div>
            </div>)}
          </div>
        </section>
      </aside>
    </div>
  </main>;
}
