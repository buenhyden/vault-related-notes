// Cross-platform local LCOV threshold verifier mirroring .github/checks/check-coverage.sh.
// Enforces package.json `coverageFloors` per file and COVERAGE_THRESHOLD (default 90) on remaining files.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_THRESHOLD = 90;

function parseBoundedNumber(raw, label) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${label} must be a finite number within 0..100.`);
  }
  return value;
}

export function checkLcovCoverage(lcovText, floors, threshold = DEFAULT_THRESHOLD) {
  const minThreshold = parseBoundedNumber(threshold, "COVERAGE_THRESHOLD");
  const normalizedFloors = new Map();
  for (const [file, floor] of Object.entries(floors || {})) {
    normalizedFloors.set(
      file.replaceAll("\\", "/"),
      parseBoundedNumber(floor, `coverageFloors[${file}]`),
    );
  }

  let found = 0;
  let hit = 0;
  let records = 0;
  const measured = new Map();

  for (const record of lcovText.split(/^end_of_record\s*$/mu)) {
    const lines = record.split(/\r?\n/u);
    let lf;
    let lh;
    let sf = "";
    for (const line of lines) {
      if (line.startsWith("SF:")) sf = line.slice(3).trim().replaceAll("\\", "/");
      else if (line.startsWith("LF:")) {
        if (lf !== undefined) throw new Error("Duplicate LF entry in LCOV record.");
        lf = Number(line.slice(3));
      } else if (line.startsWith("LH:")) {
        if (lh !== undefined) throw new Error("Duplicate LH entry in LCOV record.");
        lh = Number(line.slice(3));
      }
    }
    if (lf === undefined && lh === undefined && !sf) continue;
    if (!Number.isInteger(lf) || !Number.isInteger(lh) || lf < 0 || lh < 0 || lh > lf) {
      throw new Error(`Invalid LF/LH counts in LCOV record for ${sf || "<unknown>"}.`);
    }
    records += 1;
    if (normalizedFloors.has(sf)) {
      if (measured.has(sf)) throw new Error(`${sf} must have exactly one LCOV record.`);
      measured.set(sf, { lf, lh });
    } else {
      found += lf;
      hit += lh;
    }
  }

  if (records === 0) throw new Error("LCOV report contains no measured records.");
  if (found === 0) throw new Error("LCOV must contain a positive number of non-floor lines.");

  const summary = [];
  for (const [file, floor] of normalizedFloors) {
    const counts = measured.get(file);
    if (!counts || counts.lf === 0) {
      throw new Error(`${file} has a coverage floor (${floor}%) but no measured lines.`);
    }
    const pct = (counts.lh * 100) / counts.lf;
    summary.push(`${file}: ${pct.toFixed(2)}% (floor ${floor}%)`);
    if (counts.lh * 100 < floor * counts.lf) {
      throw new Error(`${file} is below its ${floor}% coverage floor (${pct.toFixed(2)}%).`);
    }
  }

  const remainingPct = (hit * 100) / found;
  summary.push(`Remaining src: ${remainingPct.toFixed(2)}% (threshold ${minThreshold}%)`);
  if (hit * 100 < minThreshold * found) {
    throw new Error(
      `Remaining coverage ${remainingPct.toFixed(2)}% is below threshold ${minThreshold}%.`,
    );
  }
  return summary;
}

function main() {
  const repoRoot = path.resolve(import.meta.dirname, "../..");
  const lcovPath = path.resolve(repoRoot, process.argv[2] || "coverage/lcov.info");
  const pkgPath = path.resolve(repoRoot, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const lcov = readFileSync(lcovPath, "utf8");
  const threshold = process.env.COVERAGE_THRESHOLD || DEFAULT_THRESHOLD;
  const lines = checkLcovCoverage(lcov, pkg.coverageFloors, threshold);
  for (const line of lines) process.stdout.write(`${line}\n`);
  process.stdout.write("QUALITY CHECK PASSED: Local coverage meets all floors and threshold.\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`QUALITY CHECK FAILED: ${error.message}\n`);
    process.exitCode = 1;
  }
}
