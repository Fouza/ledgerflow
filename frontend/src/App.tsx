import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProviders } from "@/app/providers/AppProviders";
import { AdminLayout } from "@/components/AdminLayout";
import { Toaster } from "@/components/ui/sonner";
import { RequireAuth } from "@/features/auth/RequireAuth";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Entities from "./pages/Entities";
import EntityDetail from "./pages/EntityDetail";
import NotFound from "./pages/NotFound";

const App = () => (
  <AppProviders>
    <Toaster />
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<Index />} />
          <Route path="/entities" element={<Entities />} />
          <Route path="/entities/:id" element={<EntityDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AppProviders>
);

export default App;
