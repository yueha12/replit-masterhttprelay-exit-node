// MasterHttpRelay Exit Node for Replit
// Endpoint after run/deploy:
// https://YOUR-REPLIT-URL/relay
//
// Keep PSK exactly the same as config.json -> exit_node.psk

import express from "express";

const PSK = "MRAMIRVAHEDI";
const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json({
  limit: "250mb"
}));

const STRIP_HEADERS = new Set([
  "host",
  "connection",
  "content-length",
  "transfer-encoding",
  "proxy-connection",
  "proxy-authorization",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-forwarded-port",
  "x-real-ip",
  "forwarded",
  "via",
]);

function sanitizeHeaders(h) {
  const out = {};

  if (!h || typeof h !== "object") {
    return out;
  }

  for (const [k, v] of Object.entries(h)) {
    if (!k) continue;

    const key = k.toLowerCase();
    if (STRIP_HEADERS.has(key)) continue;

    out[k] = String(v ?? "");
  }

  return out;
}

function json(res, obj, status = 200) {
  res.status(status);
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
  res.setHeader("access-control-allow-headers", "content-type");
  res.send(JSON.stringify(obj));
}

app.options("*", (_req, res) => {
  json(res, { ok: true });
});

app.get("/", (_req, res) => {
  json(res, {
    ok: true,
    service: "MasterHttpRelay Replit Exit Node",
    endpoint: "/relay",
    hint: "Use POST /relay with JSON body for relay requests."
  });
});

app.get("/relay", (_req, res) => {
  json(res, {
    ok: true,
    service: "MasterHttpRelay Replit Exit Node",
    method: "GET",
    hint: "Use POST with JSON body for relay requests."
  });
});

app.post("/relay", async (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      return json(res, {
        e: "bad_json",
        detail: "body is not an object",
        from: "replit_exit_node"
      }, 400);
    }

    const k = String(body.k ?? "");
    const u = String(body.u ?? "");
    const m = String(body.m ?? "GET").toUpperCase();
    const h = sanitizeHeaders(body.h);
    const b64 = body.b;

    if (k !== PSK) {
      return json(res, { e: "unauthorized" }, 401);
    }

    if (!/^https?:\/\//i.test(u)) {
      return json(res, { e: "bad_url", u }, 400);
    }

    let payload = undefined;
    if (typeof b64 === "string" && b64.length > 0) {
      payload = Buffer.from(b64, "base64");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    let upstream;
    try {
      upstream = await fetch(u, {
        method: m,
        headers: h,
        body: payload,
        redirect: "manual",
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    const arr = Buffer.from(await upstream.arrayBuffer());

    const respHeaders = {};
    upstream.headers.forEach((value, key) => {
      respHeaders[key] = value;
    });

    return json(res, {
      s: upstream.status,
      h: respHeaders,
      b: arr.toString("base64")
    });
  } catch (err) {
    const message =
      err && err.name === "AbortError"
        ? "upstream_timeout_60s"
        : err && err.message
          ? err.message
          : String(err);

    return json(res, {
      e: message,
      from: "replit_exit_node"
    }, 500);
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MasterHttpRelay Replit Exit Node listening on ${PORT}`);
});
