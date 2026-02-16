const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function apiFetch(path, options = {}) {
  const headers = options.headers || {};
  const hasBody = options.body !== undefined;

  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export const authApi = {
  login: (payload) =>
    apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () => apiFetch("/auth/logout", { method: "POST" }),
  me: () => apiFetch("/auth/me"),
};

export const courseApi = {
  listAll: () => apiFetch("/courses"),
  listMine: () => apiFetch("/courses/mine"),
  listAvailable: () => apiFetch("/courses/available"),
  create: (payload) =>
    apiFetch("/courses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  enroll: (courseId) =>
    apiFetch(`/courses/${courseId}/enroll`, { method: "POST" }),
  drop: (courseId) =>
    apiFetch(`/courses/${courseId}/drop`, { method: "DELETE" }),
  switchSection: (payload) =>
    apiFetch("/courses/switch-section", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  studentsInCourse: (courseId) => apiFetch(`/courses/${courseId}/students`),
  listSections: (courseCode, semester) =>
    apiFetch(
      `/courses/sections?courseCode=${encodeURIComponent(
        courseCode,
      )}&semester=${encodeURIComponent(semester)}`,
    ),
};

export const studentApi = {
  create: (payload) =>
    apiFetch("/students", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listAll: () => apiFetch("/students"),
};
