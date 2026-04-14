const core = require("@actions/core");

function parseVersion(str) {
  const clean = str.replace(/^v/i, "");
  const [versionPart, prerelease] = clean.split("-", 2);
  const parts = versionPart.split(".").map(Number);
  return {
    major: parts[0] || 0,
    minor: parts[1] || 0,
    patch: parts[2] || 0,
    prerelease: prerelease || "",
  };
}

function compareVersions(a, b) {
  if (a.major !== b.major) return a.major > b.major ? 1 : -1;
  if (a.minor !== b.minor) return a.minor > b.minor ? 1 : -1;
  if (a.patch !== b.patch) return a.patch > b.patch ? 1 : -1;

  // Both have no prerelease = equal
  if (!a.prerelease && !b.prerelease) return 0;
  // No prerelease beats prerelease
  if (!a.prerelease && b.prerelease) return 1;
  if (a.prerelease && !b.prerelease) return -1;
  // Both have prerelease: lexicographic
  return a.prerelease < b.prerelease ? -1 : a.prerelease > b.prerelease ? 1 : 0;
}

async function run() {
  try {
    const currentStr = core.getInput("current", { required: true });
    const previousStr = core.getInput("previous", { required: true });

    const current = parseVersion(currentStr);
    const previous = parseVersion(previousStr);
    const cmp = compareVersions(current, previous);

    core.setOutput("current_major", String(current.major));
    core.setOutput("current_minor", String(current.minor));
    core.setOutput("current_patch", String(current.patch));
    core.setOutput("previous_major", String(previous.major));
    core.setOutput("previous_minor", String(previous.minor));
    core.setOutput("previous_patch", String(previous.patch));
    core.setOutput("is_prerelease", String(!!current.prerelease));
    core.setOutput("result", String(cmp));
    core.setOutput("bumped", String(cmp > 0));

    let diff = "none";
    if (cmp < 0) {
      diff = "downgrade";
    } else if (current.major !== previous.major) {
      diff = "major";
    } else if (current.minor !== previous.minor) {
      diff = "minor";
    } else if (current.patch !== previous.patch) {
      diff = "patch";
    } else if (current.prerelease !== previous.prerelease) {
      diff = "prerelease";
    }

    core.setOutput("diff", diff);
    core.setOutput("is_major", String(diff === "major"));
    core.setOutput("is_minor", String(diff === "minor"));
    core.setOutput("is_patch", String(diff === "patch"));

    core.info(`${previousStr} → ${currentStr}: ${diff} (${cmp > 0 ? "upgrade" : cmp < 0 ? "downgrade" : "equal"})`);
  } catch (error) {
    core.setFailed(error.message);
  }
}

run();
