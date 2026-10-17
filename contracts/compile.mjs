import fs from "node:fs";
import path from "node:path";
import solc from "solc";

const root = path.resolve("contracts");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith(".sol") ? [full] : [];
  });
}

const files = walk(path.join(root, "src"));
const sources = Object.fromEntries(
  files.map((file) => [path.relative(root, file).replaceAll("\\", "/"), { content: fs.readFileSync(file, "utf8") }])
);

const input = {
  language: "Solidity",
  sources,
  settings: {
    optimizer: { enabled: true, runs: 200 },
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
  },
};

function findImports(importPath) {
  const resolved = importPath.startsWith("@")
    ? path.resolve("node_modules", importPath)
    : path.resolve(root, importPath);
  if (!fs.existsSync(resolved)) return { error: `File not found: ${importPath}` };
  return { contents: fs.readFileSync(resolved, "utf8") };
}

const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
const errors = output.errors || [];
const fatal = errors.filter((error) => error.severity === "error");
for (const error of errors) console.log(error.formattedMessage);
if (fatal.length) process.exit(1);

const outDir = path.join(root, "artifacts");
fs.mkdirSync(outDir, { recursive: true });
for (const contracts of Object.values(output.contracts)) {
  for (const [name, artifact] of Object.entries(contracts)) {
    if (!artifact.evm?.bytecode) continue;
    fs.writeFileSync(
      path.join(outDir, `${name}.json`),
      JSON.stringify({ contract: name, abi: artifact.abi, bytecode: artifact.evm.bytecode.object }, null, 2)
    );
    console.log(`compiled ${name}`);
  }
}
