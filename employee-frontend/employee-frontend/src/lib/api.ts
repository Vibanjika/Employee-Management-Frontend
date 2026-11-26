const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
export interface Employee {
  id: string;
  name: string;
  employee_id: string;
  department: string;
  position: string;
  phone: string | null;
}
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    throw new Error(data.error || "Request failed");
  }
  return data as T;
}
