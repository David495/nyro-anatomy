#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const modelPath = process.argv[2] ?? "public/models/upper-limb/upper-limb.glb";
const mapPath = process.argv[3];

if (!fs.existsSync(modelPath)) {
  console.error(`Model not found: ${modelPath}`);
  console.error("Add the original GLB after completing the asset intake and attribution checks.");
  process.exit(1);
}

const buffer = fs.readFileSync(modelPath);
if (buffer.length < 20 || buffer.toString("utf8", 0, 4) !== "glTF") {
  throw new Error("File is not a valid GLB container (missing glTF magic header).");
}

const version = buffer.readUInt32LE(4);
const declaredLength = buffer.readUInt32LE(8);
if (version !== 2) throw new Error(`Expected glTF 2.0, received version ${version}.`);
if (declaredLength !== buffer.length) {
  throw new Error(`GLB length mismatch: header says ${declaredLength}, file is ${buffer.length} bytes.`);
}

let offset = 12;
let document;
const chunks = [];
while (offset + 8 <= buffer.length) {
  const length = buffer.readUInt32LE(offset);
  const type = buffer.readUInt32LE(offset + 4);
  offset += 8;
  if (offset + length > buffer.length) throw new Error("GLB chunk extends beyond file boundary.");
  const chunk = buffer.subarray(offset, offset + length);
  chunks.push({ type, length });
  if (type === 0x4e4f534a) {
    document = JSON.parse(chunk.toString("utf8").replace(/\0+$/g, "").trim());
  }
  offset += length;
}

if (!document) throw new Error("GLB has no JSON document chunk.");

const nodes = document.nodes ?? [];
const meshes = document.meshes ?? [];
const namedNodes = nodes
  .map((node, index) => ({ index, name: node.name?.trim() ?? "", mesh: node.mesh }))
  .filter((node) => node.name);
const meshNodeNames = namedNodes.filter((node) => Number.isInteger(node.mesh));
const unnamedMeshNodes = nodes
  .map((node, index) => ({ index, name: node.name?.trim() ?? "", mesh: node.mesh }))
  .filter((node) => Number.isInteger(node.mesh) && !node.name);

const accessors = document.accessors ?? [];
let triangleCount = 0;
for (const mesh of meshes) {
  for (const primitive of mesh.primitives ?? []) {
    const mode = primitive.mode ?? 4;
    if (mode !== 4) continue;
    const indexAccessor = Number.isInteger(primitive.indices) ? accessors[primitive.indices] : null;
    const positionAccessor = accessors[primitive.attributes?.POSITION];
    const vertexCount = indexAccessor?.count ?? positionAccessor?.count ?? 0;
    triangleCount += Math.floor(vertexCount / 3);
  }
}

const extensionsRequired = document.extensionsRequired ?? [];
const extensionsUsed = document.extensionsUsed ?? [];
const report = {
  file: path.resolve(modelPath),
  bytes: buffer.length,
  megabytes: Number((buffer.length / 1024 / 1024).toFixed(2)),
  gltfVersion: version,
  nodes: nodes.length,
  namedNodes: namedNodes.length,
  meshNodes: meshNodeNames.length,
  unnamedMeshNodes: unnamedMeshNodes.length,
  meshes: meshes.length,
  materials: (document.materials ?? []).length,
  textures: (document.textures ?? []).length,
  images: (document.images ?? []).length,
  accessors: accessors.length,
  approximateTriangles: triangleCount,
  extensionsUsed,
  extensionsRequired,
  chunks,
};

console.log(JSON.stringify(report, null, 2));
console.log("\nNamed mesh nodes:");
for (const node of meshNodeNames) {
  console.log(`- [node ${node.index}] ${node.name} (mesh ${node.mesh})`);
}

if (mapPath) {
  const mapping = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  const entries = mapping.structures ?? [];
  const available = new Set(namedNodes.map((node) => node.name));
  const ids = new Set();
  const errors = [];

  for (const entry of entries) {
    if (!entry.id || ids.has(entry.id)) errors.push(`Missing or duplicate structure id: ${entry.id ?? "(empty)"}`);
    ids.add(entry.id);
    if (!Array.isArray(entry.nodeNames) || entry.nodeNames.length === 0) {
      errors.push(`${entry.id}: nodeNames must contain at least one exact GLB node name.`);
      continue;
    }
    for (const nodeName of entry.nodeNames) {
      if (!available.has(nodeName)) errors.push(`${entry.id}: source node not found: "${nodeName}"`);
    }
  }

  console.log(`\nStructure map: ${entries.length} entries, ${errors.length} error(s).`);
  for (const error of errors) console.error(`ERROR: ${error}`);
  if (errors.length) process.exitCode = 1;
}
