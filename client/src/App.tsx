import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { PublicLayout } from "./routes/PublicLayout";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import { PrivateLayout } from "./routes/PrivateLayout";
import Dashboard from "./pages/private/Dashboard";
import Analytics from "./pages/private/Analytics";
import { Toaster } from "sonner";
import AuthInitializer from "./routes/AuthInitializer";

function App() {
  return (
    <BrowserRouter>
      <AuthInitializer>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route index element={<LoginPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            {/* fallback for public area */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Route>

          {/* Private routes */}
          <Route element={<PrivateLayout />}>
            <Route path="app">
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="analytics" element={<Analytics />} />

              {/* fallback inside /app */}
              <Route
                path="*"
                element={<Navigate to="/app/dashboard" replace />}
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthInitializer>

      <Toaster richColors position="bottom-center" />
    </BrowserRouter>
  );
}

export default App;
