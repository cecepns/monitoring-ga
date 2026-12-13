import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { LicensesPage } from "@/pages/LicensesPage";
import { ModuleCrudPage } from "@/pages/ModuleCrudPage";
import { UsersPage } from "@/pages/UsersPage";
import { SettingsPage } from "@/pages/SettingsPage";

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ga_user") || "null");
    } catch {
      return null;
    }
  });

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        <Route
          path="/login"
          element={
            user ? <Navigate to="/" replace /> : <LoginPage onLogin={setUser} />
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute user={user}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="tasks" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/housekeeping"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="housekeeping" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/licenses"
          element={
            <ProtectedRoute user={user}>
              <LicensesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/supplies"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="supplies" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchasing"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="purchasing" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="trips" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sop"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="sop" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/business-units"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="business_units" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/office-boys"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="office_boys" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendors"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="vendors" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="departments" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/items"
          element={
            <ProtectedRoute user={user}>
              <ModuleCrudPage moduleKey="items" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute user={user}>
              {user?.role === "Admin" ? <UsersPage /> : <Navigate to="/" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute user={user}>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
