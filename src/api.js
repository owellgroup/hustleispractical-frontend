function resolveApiBase() {
  const configured = (import.meta.env.VITE_API_URL || "").trim().replace(/\/$/, "");
  if (typeof location !== "undefined" && location.protocol === "https:" && configured.startsWith("http://")) return "";
  return configured;
}

const API_BASE = resolveApiBase();

let pending = 0;
const busyListeners = new Set();

function changeBusy(delta) {
  pending = Math.max(0, pending + delta);
  busyListeners.forEach((listener) => listener(pending));
}

export function subscribeBusy(listener) {
  busyListeners.add(listener);
  listener(pending);
  return () => busyListeners.delete(listener);
}

export function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("hustle_user") || "null");
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  localStorage.setItem("hustle_token", token);
  localStorage.setItem("hustle_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("hustle_token");
  localStorage.removeItem("hustle_user");
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = localStorage.getItem("hustle_token");
  if (token && options.auth !== false) headers.set("Authorization", "Bearer " + token);
  let body;
  if (options.form) body = options.form;
  else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }
  let response;
  changeBusy(1);
  try {
    try {
      response = await fetch(API_BASE + path, { method: options.method || "GET", headers, body });
    } catch {
      const error = new Error("The desk API is not running.");
      error.status = 0;
      throw error;
    }
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      const error = new Error("The desk API did not answer.");
      error.status = response.status;
      throw error;
    }
  }
  if (response.status === 401 && options.auth !== false && !location.pathname.startsWith("/login")) {
    clearSession();
    location.href = "/login?next=" + encodeURIComponent(location.pathname + location.search);
    const error = new Error("Sign in required");
    error.status = 401;
    throw error;
  }
  if (!response.ok) {
    const error = new Error((data && data.message) || "Request failed");
    error.status = response.status;
    error.fields = (data && data.fields) || {};
    throw error;
  }
  return data;
  } finally {
    changeBusy(-1);
  }
}

export async function apiBlob(path) {
  const headers = new Headers();
  const token = localStorage.getItem("hustle_token");
  if (token) headers.set("Authorization", "Bearer " + token);
  changeBusy(1);
  try {
    const response = await fetch(API_BASE + path, { headers });
    if (!response.ok) throw new Error("Could not open that file");
    return response.blob();
  } finally {
    changeBusy(-1);
  }
}

export function money(value) {
  if (value === null || value === undefined || value === "") return "";
  const number = Number(value);
  if (Number.isNaN(number)) return "";
  return "N$ " + number.toLocaleString("en-ZA", { maximumFractionDigits: 2 });
}

export function when(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

export function fieldMessage(error) {
  const fields = error.fields || {};
  const extra = Object.entries(fields).map(([key, value]) => key + ": " + value).join(" ");
  return extra ? error.message + " " + extra : error.message;
}

export function coverUrl(id) {
  return API_BASE + "/api/public/courses/" + id + "/cover";
}

export function topicUrl(courseId, topicId) {
  return API_BASE + "/api/public/courses/" + courseId + "/topics/" + topicId + "/image";
}
