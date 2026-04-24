import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import FieldList from "./pages/FieldList";
import FieldForm from "./pages/FieldForm";
import FieldDetail from "./pages/FieldDetail";
import MyFields from "./pages/MyFields";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/fields"
              element={
                <ProtectedRoute adminOnly>
                  <FieldList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fields/new"
              element={
                <ProtectedRoute adminOnly>
                  <FieldForm />
                </ProtectedRoute>
              }
            />
            <Route path="/fields/:id" element={<FieldDetail />} />
            <Route
              path="/fields/:id/edit"
              element={
                <ProtectedRoute adminOnly>
                  <FieldForm />
                </ProtectedRoute>
              }
            />
            <Route path="/my-fields" element={<MyFields />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
