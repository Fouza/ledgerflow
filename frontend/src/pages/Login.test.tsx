import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { getToken } from "@/features/auth/auth.storage";
import Login from "./Login";

const session = { token: "signed-token", user: { id: "user-demo", email: "demo@ledgerflow.example" } };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Answers the sign-in request with `reply`; the wake-up call to /health always succeeds. */
function mockApi(reply: () => Promise<Response>) {
  const fetchMock = vi.fn((url: string, _init?: RequestInit) =>
    url.endsWith("/health") ? Promise.resolve(json({ status: "ok" })) : reply()
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderLogin() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/entities" element={<p>Companies page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Login", () => {
  it("opens the demo in one click", async () => {
    const fetchMock = mockApi(async () => json(session));
    renderLogin();

    fireEvent.click(screen.getByRole("button", { name: "Try the demo" }));

    expect(await screen.findByText("Companies page")).toBeInTheDocument();
    expect(getToken()).toBe("signed-token");
    expect(fetchMock.mock.calls.at(-1)?.[0]).toMatch(/auth\/demo$/);
  });

  it("sends the typed email and password", async () => {
    const fetchMock = mockApi(async () => json(session));
    renderLogin();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await screen.findByText("Companies page");
    expect(fetchMock.mock.calls.at(-1)?.[1]?.body).toBe(
      JSON.stringify({ email: "a@b.co", password: "secret" })
    );
  });

  it("explains when the server can't be reached and lets the visitor retry", async () => {
    mockApi(() => Promise.reject(new TypeError("Failed to fetch")));
    renderLogin();

    fireEvent.click(screen.getByRole("button", { name: "Try the demo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Can't reach the server");
    expect(screen.getByRole("button", { name: "Try the demo" })).toBeEnabled();
  });

  it("says the server is waking up when sign-in is slow", async () => {
    vi.useFakeTimers();
    mockApi(() => new Promise(() => {}));
    renderLogin();

    fireEvent.click(screen.getByRole("button", { name: "Try the demo" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByRole("status")).toHaveTextContent("Waking it can take up to a minute");
  });
});
