const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const rootPackage = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const visited = new Map();
const unresolvedOptional = [];

function packagePath(name, fromDirectory) {
  let directory = fromDirectory;
  while (true) {
    const candidate = path.join(directory, "node_modules", ...name.split("/"), "package.json");
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
}

function visit(name, fromDirectory, optional = false) {
  const manifestPath = packagePath(name, fromDirectory);
  if (!manifestPath) {
    if (optional) unresolvedOptional.push(name);
    else throw new Error(`production dependency is not installed: ${name}`);
    return;
  }
  const realManifestPath = fs.realpathSync(manifestPath);
  const manifest = JSON.parse(fs.readFileSync(realManifestPath, "utf8"));
  const key = `${manifest.name}@${manifest.version}`;
  if (visited.has(key)) return;
  visited.set(key, {
    name: manifest.name,
    version: manifest.version,
    license: manifest.license ?? "UNDECLARED",
    homepage: manifest.homepage ?? manifest.repository?.url ?? "",
  });
  const packageDirectory = path.dirname(realManifestPath);
  for (const dependency of Object.keys(manifest.dependencies ?? {})) visit(dependency, packageDirectory);
  for (const dependency of Object.keys(manifest.optionalDependencies ?? {})) visit(dependency, packageDirectory, true);
}

for (const dependency of Object.keys(rootPackage.dependencies ?? {})) visit(dependency, root);

const packages = [...visited.values()].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
const undeclared = packages.filter((item) => item.license === "UNDECLARED");
console.log(JSON.stringify({ packages, unresolvedOptional: [...new Set(unresolvedOptional)].sort() }, null, 2));
if (undeclared.length) {
  console.error(`Dependencies with undeclared licenses: ${undeclared.map((item) => `${item.name}@${item.version}`).join(", ")}`);
  process.exit(1);
}
