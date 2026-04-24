import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./contexts/AuthProvider"; // Changed from AuthContext
import { AuthContext } from "./contexts/AuthContext";
import { useContext } from "react";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import FieldsPage from "./pages/FieldsPage";
import FieldDetailPage from "./pages/FieldDetailPage";
import FieldCreatePage from "./pages/FieldCreatePage";
import FieldEditPage from "./pages/FieldEditPage";
import MyFieldsPage from "./pages/MyFieldsPage";
import NotFoundPage from "./pages/NotFoundPage";
import Spinner from "./components/ui/Spinner";

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { user, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: "10px",
              background: "#333",
              color: "#fff",
              fontSize: "14px",
            },
          }}
        />
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/fields"
              element={
                <ProtectedRoute adminOnly>
                  <FieldsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fields/new"
              element={
                <ProtectedRoute adminOnly>
                  <FieldCreatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fields/:id/edit"
              element={
                <ProtectedRoute adminOnly>
                  <FieldEditPage />
                </ProtectedRoute>
              }
            />
            <Route path="/fields/:id" element={<FieldDetailPage />} />
            <Route path="/my-fields" element={<MyFieldsPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
