import { LogOut, Menu, Moon, Sun } from "lucide-react";
import { useAuth } from "@/features/auth/useAuth";
import { toggleTheme, useTheme } from "@/shared/theme";

const iconButton =
  "rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

interface TopBarProps {
  mobileMenuOpen: boolean;
  onMobileMenuOpen: () => void;
}

export function TopBar({ mobileMenuOpen, onMobileMenuOpen }: TopBarProps) {
  const { logout } = useAuth();
  const theme = useTheme();
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-topbar-border bg-topbar px-4">
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={onMobileMenuOpen}
          className={iconButton}
          aria-label="Open menu"
          aria-expanded={mobileMenuOpen}
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <span className="text-sm font-semibold text-topbar-foreground">LedgerFlow</span>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={toggleTheme}
          className={iconButton}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          <ThemeIcon className="h-4 w-4" aria-hidden />
        </button>
        {/* RequireAuth opens the login page once the session is cleared. */}
        <button type="button" onClick={logout} className={iconButton} aria-label="Log out">
          <LogOut className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </header>
  );
}
