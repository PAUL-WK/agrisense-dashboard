import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore, getPortalType } from "@/stores/authStore";

// Auth
import Login from "@/pages/Login";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Layouts
import { InstitutionLayout } from "@/components/layout/InstitutionLayout";
import { FarmerLayout } from "@/components/layout/FarmerLayout";

// Institution Pages
import InstitutionDashboard from "@/pages/institution/Dashboard";
import MapsList from "@/pages/institution/MapsList";
import MapCanvas from "@/pages/institution/MapCanvas";
import Parcels from "@/pages/institution/land/Parcels";
import Farmers from "@/pages/institution/land/Farmers";
import InstitutionAlerts from "@/pages/institution/Alerts";
import InstitutionRecommendations from "@/pages/institution/Recommendations";
import HarvestPlanning from "@/pages/institution/HarvestPlanning";
import Reports from "@/pages/institution/Reports";
import InstitutionSettings from "@/pages/institution/Settings";
import InstitutionUsers from "@/pages/institution/Users";

// Farmer Pages
import FarmerDashboard from "@/pages/farmer/Dashboard";
import FarmerFields from "@/pages/farmer/Fields";
import FarmerMaps from "@/pages/farmer/Maps";
import FarmerAlerts from "@/pages/farmer/Alerts";
import FarmerInputs from "@/pages/farmer/Inputs";
import FarmerReports from "@/pages/farmer/Reports";
import FarmerSettings from "@/pages/farmer/Settings";

import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Home redirect based on auth status
const HomeRedirect = () => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const portal = getPortalType(user?.role);
  return <Navigate to={portal === 'institution' ? '/institution' : '/farmer'} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Home redirect */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Auth routes */}
          <Route path="/login" element={<Login />} />

          {/* Institution Portal */}
          <Route
            path="/institution"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <InstitutionDashboard />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/maps"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <MapsList />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/maps/:id"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <MapCanvas />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/land/parcels"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <Parcels />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/land/farmers"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <Farmers />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/alerts"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <InstitutionAlerts />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/recommendations"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <InstitutionRecommendations />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/harvest-planning"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <HarvestPlanning />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/reports"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <Reports />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/settings"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <InstitutionSettings />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/users"
            element={
              <ProtectedRoute allowedPortal="institution">
                <InstitutionLayout>
                  <InstitutionUsers />
                </InstitutionLayout>
              </ProtectedRoute>
            }
          />

          {/* Farmer Portal */}
          <Route
            path="/farmer"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerDashboard />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/fields"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerFields />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/maps"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerMaps />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/alerts"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerAlerts />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/inputs"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerInputs />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/reports"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerReports />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/settings"
            element={
              <ProtectedRoute allowedPortal="farmer">
                <FarmerLayout>
                  <FarmerSettings />
                </FarmerLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
