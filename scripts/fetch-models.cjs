const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const tmpDir = path.join(__dirname, "tmp-models");
const targetDir = path.join(__dirname, "..", "public", "models");

function copyRecursive(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyRecursive(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

function main() {
  console.log("Fetching face-api.js models via git...");
  const git = spawnSync("git", ["--version"]);
  if (git.error) {
    console.error(
      "git not found in PATH. Please install git or download models manually as described in public/models/README.md",
    );
    process.exit(1);
  }

  // clone shallow
  const repo = "https://github.com/justadudewhohacks/face-api.js-models.git";
  if (fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  const res = spawnSync("git", ["clone", "--depth", "1", repo, tmpDir], {
    stdio: "inherit",
  });
  if (res.status !== 0) {
    console.error("git clone failed");
    process.exit(1);
  }

  try {
    if (!fs.existsSync(tmpDir)) throw new Error("tmp clone missing");
    copyRecursive(tmpDir, targetDir);
    console.log("Models copied to", targetDir);
  } catch (err) {
    console.error("Copy error", err);
    process.exit(1);
  } finally {
    // remove tmpDir
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch (e) {}
  }

  console.log(
    "Done. Start dev server and open /models/tiny_face_detector_model-weights_manifest.json to verify.",
  );
}

main();
