import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const dataDir = join(root, "data");

function githubConfig() {
  return {
    token: process.env.GITHUB_TOKEN,
    owner: process.env.GITHUB_OWNER || "sisino69",
    repo: process.env.GITHUB_REPO || "taxi-zilina",
  };
}

async function readGitHubFile(path) {
  const { token, owner, repo } = githubConfig();
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) throw new Error(`GitHub read failed: ${path}`);
  const data = await res.json();
  return { content: Buffer.from(data.content, "base64").toString("utf8"), sha: data.sha };
}

async function writeGitHubFile(path, content, message) {
  const { token, owner, repo } = githubConfig();
  let sha;
  try {
    const existing = await readGitHubFile(path);
    sha = existing.sha;
  } catch {
    sha = undefined;
  }
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({
      message,
      content: Buffer.from(content).toString("base64"),
      sha,
    }),
  });
  if (!res.ok) throw new Error(`GitHub write failed: ${await res.text()}`);
}

export function readLocalJson(name) {
  return JSON.parse(readFileSync(join(dataDir, name), "utf8"));
}

export async function saveJson(name, data, message) {
  const content = `${JSON.stringify(data, null, 2)}\n`;
  const { token } = githubConfig();
  if (token) {
    await writeGitHubFile(`data/${name}`, content, message);
    return {
      mode: "github",
      message: "Uložené do GitHubu. Vercel pregeneruje statické stránky do 1–2 min.",
    };
  }
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, name), content, "utf8");
  return {
    mode: "local",
    message: "Uložené lokálne. Spustite npm run generate a nasaďte znova.",
  };
}

export async function loadAllData() {
  const { token } = githubConfig();
  if (token) {
    try {
      const [locationsFile, tipsFile, configFile] = await Promise.all([
        readGitHubFile("data/locations.json"),
        readGitHubFile("data/trip-tips.json"),
        readGitHubFile("data/config.json"),
      ]);
      return {
        locations: JSON.parse(locationsFile.content),
        tripTips: JSON.parse(tipsFile.content),
        config: JSON.parse(configFile.content),
      };
    } catch (error) {
      console.warn("GitHub read failed, using bundled data:", error.message);
    }
  }

  return {
    locations: readLocalJson("locations.json"),
    tripTips: readLocalJson("trip-tips.json"),
    config: readLocalJson("config.json"),
  };
}
