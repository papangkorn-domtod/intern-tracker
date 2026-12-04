import { BrowserRouter, Route, Routes } from "react-router";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";
import NewApplicationPage from "./pages/NewApplicationPage";
import NewCompanyPage from "./pages/NewCompanyPage";
import EditApplicationPage from "./pages/EditApplicationPage";

export default function App() {
  return (
    <BrowserRouter>
    <div className="px-4">
      <Routes>
        <Route path="/" element={
          <ProtectedRoute>
            <ApplicationsPage />
            </ProtectedRoute>
          }
          />
          <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminPage />
            </ProtectedRoute>
          }
          />
          <Route
          path="/applications/new"
          element={
            <ProtectedRoute>
              <NewApplicationPage />
            </ProtectedRoute>
          }
          />

          <Route
          path="/companies/new"
          element={
            <ProtectedRoute>
              <NewCompanyPage />
            </ProtectedRoute>
          }
          />

          <Route
          path="/applications/:id/edit"
          element={
            <ProtectedRoute>
              <EditApplicationPage />
            </ProtectedRoute>
          }
          />

        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute >} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </div>
    </BrowserRouter>
  );
}