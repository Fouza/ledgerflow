import { render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { apiClient } from "@/shared/api/client";
import { AuthProvider } from "./AuthProvider";
import { getToken, setToken, setUser } from "./auth.storage";
import { RequireAuth } from "./RequireAuth";

function ProtectedPage() {
  useEffect(() => {
    apiClient("companies").catch(() => {});
  }, []);
  return <p>Protected page</p>;
}

function renderApp() {
  render(
    <AuthProvider>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<RequireAuth><ProtectedPage /></RequireAuth>} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

it("sends signed-out visitors to the login page", () => {
  renderApp();
  expect(screen.getByText("Login page")).toBeInTheDocument();
});

it("signs the user out when the API rejects their token", async () => {
  setToken("expired");
  setUser({ id: "user-demo", email: "demo@ledgerflow.example" });
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));

  renderApp();

  expect(await screen.findByText("Login page")).toBeInTheDocument();
  expect(getToken()).toBeNull();
});
