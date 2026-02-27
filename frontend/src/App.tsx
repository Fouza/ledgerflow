import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProviders } from "@/app/providers/AppProviders";
import { RequireAuth } from "@/features/auth/RequireAuth";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Entities from "./pages/Entities";
import EntityDetail from "./pages/EntityDetail";
import Reports from "./pages/Reports";
import Integrations from "./pages/Integrations";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";

const App = () => (
  <AppProviders>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <Index />
              </RequireAuth>
            }
          />
          <Route
            path="/entities"
            element={
              <RequireAuth>
                <Entities />
              </RequireAuth>
            }
          />
          <Route
            path="/entities/:id"
            element={
              <RequireAuth>
                <EntityDetail />
              </RequireAuth>
            }
          />
          <Route
            path="/reports"
            element={
              <RequireAuth>
                <Reports />
              </RequireAuth>
            }
          />
          <Route
            path="/integrations"
            element={
              <RequireAuth>
                <Integrations />
              </RequireAuth>
            }
          />
          <Route
            path="/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="*"
            element={
              <RequireAuth>
                <NotFound />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </AppProviders>
);

export default App;
