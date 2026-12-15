const BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const getToken = () => {
  try {
    return localStorage.getItem("aso_token");
  } catch {
    return null;
  }
};

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("aso_user") || "null");
  } catch {
    return null;
  }
};

export const setSession = (token, user) => {
  localStorage.setItem("aso_token", token);
  localStorage.setItem("aso_user", JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem("aso_token");
  localStorage.removeItem("aso_user");
};

function messageFrom(data, status) {
  const d = data && data.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) {
    return d
      .map((e) => String(e.msg || "").replace(/^Value error, /, ""))
      .filter(Boolean)
      .join(". ");
  }
  return `Request failed (${status})`;
}

async function request(path, { method = "GET", body, auth = false, raw = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Cannot reach the AI backend at ${BASE}. Make sure the FastAPI server is running (uvicorn main:app --reload).`
    );
  }
  if (res.status === 401 && auth) {
    clearSession();
    if (typeof window !== "undefined") window.location.href = "/login";
  }
  if (!res.ok) {
    let data = null;
    try {
      data = await res.json();
    } catch {}
    throw new Error(messageFrom(data, res.status));
  }
  return raw ? res : res.json();
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  presets: () => request("/api/presets"),
  optimize: (config) => request("/api/optimize", { method: "POST", body: config }),
  saveCampaign: (payload) => request("/api/campaigns", { method: "POST", body: payload, auth: true }),
  listCampaigns: () => request("/api/campaigns", { auth: true }),
  getCampaign: (id) => request(`/api/campaigns/${id}`, { auth: true }),
  deleteCampaign: (id) => request(`/api/campaigns/${id}`, { method: "DELETE", auth: true }),
  stats: () => request("/api/dashboard/stats", { auth: true }),
 downloadReport: async (id, name = "campaign") => {
  const res = await request(`/api/reports/${id}/word`, { auth: true, raw: true });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `report_${name.replace(/[^a-z0-9]+/gi, "_")}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
},
};
