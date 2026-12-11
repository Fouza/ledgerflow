import { Building2, ChevronLeft, LayoutDashboard, X } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Companies", url: "/entities", icon: Building2 },
];

function Brand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
        aria-hidden
      >
        LF
      </div>
      {!collapsed && (
        <span className="truncate text-sm font-semibold text-sidebar-primary">LedgerFlow</span>
      )}
    </div>
  );
}

function MainNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main" className="flex-1 px-2 py-3">
      <ul className="space-y-1">
        {navItems.map((item) => (
          <li key={item.url}>
            <NavLink
              to={item.url}
              end={item.url === "/"}
              title={collapsed ? item.title : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                collapsed && "justify-center px-0"
              )}
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
              onClick={onNavigate}
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className={cn(collapsed && "sr-only")}>{item.title}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AppSidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: AppSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <ModalDialog
          aria-label="Menu"
          closeOnOutsideClick
          onClose={onMobileClose}
          className="nav-drawer !m-0 h-dvh max-h-none w-72 max-w-[80vw] bg-sidebar lg:hidden"
        >
          <div className="flex h-full flex-col">
            <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
              <Brand />
              <button
                type="button"
                data-autofocus
                onClick={onMobileClose}
                aria-label="Close menu"
                className="rounded-md p-2 text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <MainNav onNavigate={onMobileClose} />
          </div>
        </ModalDialog>
      )}

      <aside
        className={cn(
          "hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 motion-reduce:transition-none lg:flex",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <Brand collapsed={collapsed} />
        </div>
        <MainNav collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggle}
          aria-label="Collapse sidebar"
          aria-pressed={collapsed}
          className="flex h-10 items-center justify-center border-t border-sidebar-border text-sidebar-foreground transition-colors hover:text-sidebar-accent-foreground"
        >
          <ChevronLeft
            className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")}
            aria-hidden
          />
        </button>
      </aside>
    </>
  );
}
