import { expect, it } from "vitest";
import { toggleTheme } from "./theme";

// The mocked system theme is light.
it("remembers a theme that differs from the system and forgets it on the way back", () => {
  const isDark = () => document.documentElement.classList.contains("dark");

  toggleTheme();
  expect(isDark()).toBe(true);
  expect(localStorage.getItem("color-scheme")).toBe("dark");

  toggleTheme();
  expect(isDark()).toBe(false);
  expect(localStorage.getItem("color-scheme")).toBeNull();
});
