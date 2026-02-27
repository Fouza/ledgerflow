import { ApiError } from "./errors";

const baseUrl = import.meta.env.VITE_API_URL ?? "";

function getToken(): string | null {
  return localStorage.getItem("token");
}

export interface RequestOptions extends RequestInit {
  signal?: AbortSignal;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");

  if (!response.ok) {
    let message = response.statusText;
    let details: unknown;
    try {
      if (isJson) {
        const body = await response.json();
        details = body;
        if (body?.error && typeof body.error === "string") message = body.error;
      } else {
        message = await response.text();
      }
    } catch {
      // use message as-is
    }
    throw new ApiError(message, response.status, details);
  }

  if (response.status === 204) return undefined as T;
  if (!isJson) return (await response.text()) as unknown as T;
  return response.json();
}

export async function apiClient<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  let body = options.body;
  if (typeof body === "object" && body !== null && !(body instanceof FormData) && !(body instanceof URLSearchParams)) {
    (headers as Record<string, string>)["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const url = path.startsWith("http") ? path : `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  const response = await fetch(url, {
    ...options,
    headers,
    body,
  });
  return handleResponse<T>(response);
}
