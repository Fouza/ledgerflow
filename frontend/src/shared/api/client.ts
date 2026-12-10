import { ApiError } from "./errors";

const baseUrl = import.meta.env.VITE_API_URL ?? "";

function getToken(): string | null {
  return localStorage.getItem("token");
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  /** Plain objects are sent as JSON. */
  body?: unknown;
}

/** Long enough for a sleeping free-tier server to wake up. */
const TIMEOUT_MS = 90_000;

let onSessionExpired: (() => void) | null = null;

/** Called when the API rejects a token we sent, for example because it expired. */
export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

async function request(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, TIMEOUT_MS);
  init.signal?.addEventListener("abort", abort);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (init.signal?.aborted) throw err;
    throw new ApiError("Can't reach the server. Please try again in a minute.", 0);
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener("abort", abort);
  }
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

  let body: BodyInit | undefined;
  if (options.body !== undefined) {
    (headers as Record<string, string>)["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const url = path.startsWith("http") ? path : `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  const response = await request(url, { ...options, headers, body });
  if (response.status === 401 && token) onSessionExpired?.();
  return handleResponse<T>(response);
}
