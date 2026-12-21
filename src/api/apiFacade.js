const BASE_URL = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "q4you-token";
const USER_KEY = "q4you-user";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getTokenData(token = getToken()) {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}
export function getSavedUser() {
  const token = getToken();
  const data = getTokenData(token);
  try {
    const user = JSON.parse(sessionStorage.getItem(USER_KEY));
    if (user && data && data.exp * 1000 > Date.now()) {
      return { ...user, token };
    }
  } catch {
    return null;
  }
  return null;
}

export function saveAuth({ token, clientName, role }) {
  const user = { clientName, role: role.toUpperCase() };
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  return { ...user, token };
}

export function logout() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function makeOptions(method, addToken = false, body) {
  const options = { method, headers: {} };

  if (addToken) {
    const token = getToken();
    if (!token) {
      const error = new Error("Please sign in first.");
      error.status = 401;
      throw error;
    }
    options.headers.Authorization = `Bearer ${token}`;
  }

  if (body) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  return options;
}

async function handleHttpErrors(response) {
  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status}).`;
    try {
      const data = await response.json();
      message = data.msg || data.message || message;
    } catch {
      message = `Request failed (HTTP ${response.status}).`;
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return response;
}

async function fetchData(path, options) {
  const response = await fetch(BASE_URL + path, options);
  return handleHttpErrors(response);
}

export async function login(credentials) {
  const response = await fetchData("/auth/login", makeOptions("POST", false, credentials));
  return response.json();
}

export async function register(credentials) {
  const response = await fetchData("/auth/register", makeOptions("POST", false, credentials));
  return response.json();
}

export async function generateVideo(category, authenticated, requestId) {
  const options = makeOptions("POST", authenticated);
  options.headers["Content-Type"] = "application/x-www-form-urlencoded";
  options.body = new URLSearchParams({ category, requestId });
  const path = authenticated ? "/video/generate-video" : "/video/generate-public";
  const response = await fetchData(path, options);
  const type = response.headers.get("Content-Type") || "";
  if (!type.includes("video/mp4")) {
    throw new Error("The server did not return an MP4 video.");
  }
  const id = response.headers.get("X-Video-Id");
  return {
    id: id ? Number(id) : null,
    guestToken: response.headers.get("X-Guest-Draft"),
    blob: await response.blob()
  };
}

export async function getGenerationProgress(requestId) {
  const response = await fetchData("/video/progress/" + requestId, makeOptions("GET"));
  return response.json();
}

export async function saveGuestVideo(token) {
  const options = makeOptions("POST", true);
  options.headers["Content-Type"] = "application/x-www-form-urlencoded";
  options.body = new URLSearchParams({ draft: token });
  const response = await fetchData("/video/save-guest", options);
  return response.json();
}

export async function getSavedVideos() {
  const response = await fetchData("/video/saved", makeOptions("GET", true));
  return response.json();
}

export async function saveVideo(id) {
  const response = await fetchData("/video/save/" + id, makeOptions("PUT", true));
  return response.json();
}

export async function getVideo(id) {
  const response = await fetchData("/video/saved/" + id + "/content", makeOptions("GET", true));
  return response.blob();
}

export async function updateVideo(id, title) {
  const options = makeOptions("PUT", true);
  options.headers["Content-Type"] = "application/x-www-form-urlencoded";
  options.body = new URLSearchParams({ title });
  const response = await fetchData("/video/saved/" + id, options);
  return response.json();
}

export async function deleteVideo(id) {
  await fetchData("/video/saved/" + id, makeOptions("DELETE", true));
}
