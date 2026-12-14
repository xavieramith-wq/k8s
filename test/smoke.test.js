const { spawn } = require("node:child_process");
const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");

const port = 3100;
const baseUrl = `http://127.0.0.1:${port}`;

let app;

before(async () => {
  app = spawn(process.execPath, ["server.js"], {
    env: {
      ...process.env,
      PORT: String(port),
      APP_VERSION: "ci-test",
    },
    stdio: "ignore",
  });

  let ready = false;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (app.exitCode !== null) {
      throw new Error("Application stopped before becoming ready");
    }

    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // The server may need a moment to start.
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  if (!ready) {
    throw new Error("Application did not become ready");
  }
});

after(() => {
  if (app && app.exitCode === null) {
    app.kill();
  }
});

test("health endpoint returns HTTP 200", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
});

test("readiness endpoint returns HTTP 200", async () => {
  const response = await fetch(`${baseUrl}/ready`);
  assert.equal(response.status, 200);
});

test("version endpoint returns the configured version", async () => {
  const response = await fetch(`${baseUrl}/version`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { version: "ci-test" });
});

test("home page serves the pet website", async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Paws & Whiskers/);
  assert.match(html, /data-filter/);
});

test("guide page includes CI/CD and monitoring steps", async () => {
  const response = await fetch(`${baseUrl}/guide`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /GitHub Actions/);
  assert.match(html, /Prometheus/);
});
