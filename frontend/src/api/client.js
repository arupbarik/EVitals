const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");

async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  try {
    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    if (!res.ok) {
      let detail = `Request failed (${res.status})`;
      try {
        const body = await res.json();
        if (Array.isArray(body?.detail)) {
          detail = body.detail
            .map((error) => `${(error.loc || []).slice(1).join(".") || "request"}: ${error.msg}`)
            .join("; ");
        } else if (body?.detail) {
          detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
        }
      } catch {
        // Non-JSON error body; keep the status message.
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
