const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...options.headers },
      ...options,
    });
    if (!res.ok) {
      let detail = `Request failed (${res.status})`;
      try {
        const body = await res.json();
        if (body?.detail) detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      } catch {
        // Ignore non-JSON error bodies and keep status message.
      }
      throw new Error(detail);
    }
    return await res.json();
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(`Cannot reach backend API at ${BASE_URL}. Ensure FastAPI is running.`);
    }
    throw err;
  }
}

export function fetchHealth() {
  return request("/health");
}

export function fetchPresets() {
  return request("/presets");
}

export function predictEvHealth(payload) {
  return request("/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
