import { checkAuth, json, unauthorized } from "../lib/auth.js";
import { loadAllData, saveJson } from "../lib/storage.js";

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  if (req.method === "GET") {
    return json(res, 200, await loadAllData());
  }

  if (!checkAuth(req)) return unauthorized(res);

  try {
    const body = await readBody(req);

    if (body.type === "ping") {
      return json(res, 200, { ok: true });
    }

    if (req.method === "PUT" && body.type === "locations") {
      const result = await saveJson("locations.json", body.data, "admin: update locations");
      return json(res, 200, { ok: true, ...result });
    }

    if (req.method === "PUT" && body.type === "tripTips") {
      const result = await saveJson("trip-tips.json", body.data, "admin: update trip tips");
      return json(res, 200, { ok: true, ...result });
    }

    if (req.method === "PUT" && body.type === "config") {
      const result = await saveJson("config.json", body.data, "admin: update config");
      return json(res, 200, { ok: true, ...result });
    }

    return json(res, 400, { error: "Neznámy typ požiadavky" });
  } catch (error) {
    return json(res, 500, { error: error.message || "Server error" });
  }
}
