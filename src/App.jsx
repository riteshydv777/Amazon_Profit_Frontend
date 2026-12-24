import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Pricing from "./pages/Pricing";
import Services from "./pages/Services";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import GlobalSettingsPage from "./pages/GlobalSettingsPage";
import ProfitCalculator from "./pages/ProfitCalculator";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import SplashScreen from "./components/SplashScreen";
import MainAppLayout from "./components/layout/MainAppLayout";
import { warmUpBackend } from "./api/auth";

const ProductIqDashboardPage = lazy(() => import("./features/productiq/pages/ProductIqDashboardPage"));
const ProductDiscoveryPage = lazy(() => import("./features/productiq/pages/ProductDiscoveryPage"));
const ProductDatabasePage = lazy(() => import("./features/productiq/pages/ProductDatabasePage"));
const ProductDetailPage = lazy(() => import("./features/productiq/pages/ProductDetailPage"));
const KeywordVaultPage = lazy(() => import("./features/productiq/pages/KeywordVaultPage"));
const ProductComparisonPage = lazy(() => import("./features/productiq/pages/ProductComparisonPage"));
const ResearchReportsPage = lazy(() => import("./features/productiq/pages/ResearchReportsPage"));
const ProductIqSettingsPage = lazy(() => import("./features/productiq/pages/ProductIqSettingsPage"));
const ModuleQuickJumpPage = lazy(() => import("./features/productiq/pages/ModuleQuickJumpPage"));
const RitronWorkspacePage = lazy(() => import("./features/ritron/pages/RitronWorkspacePage"));
const SellerHubPage = lazy(() => import("./features/sellerhub/pages/SellerHubPage"));

const ProtectedShell = () => (
  <ProtectedRoute>
    <MainAppLayout />
  </ProtectedRoute>
);

const LazyModule = ({ label = "module", children }) => (
  <Suspense
    fallback={
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-medium text-slate-500">
        Loading {label}...
      </div>
    }
  >
    {children}
  </Suspense>
);

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    warmUpBackend();
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Unified Authenticated Application Shell (Persistent Left Sidebar + Global Header) */}
          <Route element={<ProtectedShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/workspace" element={<Dashboard workspaceMode />} />
            <Route path="/profit-calculator" element={<ProfitCalculator />} />
            <Route path="/productiq" element={<LazyModule label="ProductIQ"><ProductIqDashboardPage /></LazyModule>} />
            <Route path="/productiq/discovery" element={<LazyModule label="ProductIQ"><ProductDiscoveryPage /></LazyModule>} />
            <Route path="/productiq/products" element={<LazyModule label="ProductIQ"><ProductDatabasePage /></LazyModule>} />
            <Route path="/productiq/products/:id" element={<LazyModule label="ProductIQ"><ProductDetailPage /></LazyModule>} />
            <Route path="/productiq/market-research" element={<LazyModule label="ProductIQ"><ModuleQuickJumpPage moduleKey="market-research" /></LazyModule>} />
            <Route path="/productiq/competitors" element={<LazyModule label="ProductIQ"><ModuleQuickJumpPage moduleKey="competitors" /></LazyModule>} />
            <Route path="/productiq/keywords" element={<LazyModule label="ProductIQ"><ModuleQuickJumpPage moduleKey="keywords" /></LazyModule>} />
            <Route path="/productiq/keyword-vault" element={<LazyModule label="ProductIQ"><KeywordVaultPage /></LazyModule>} />
            <Route path="/productiq/acid-test" element={<LazyModule label="ProductIQ"><ModuleQuickJumpPage moduleKey="acid-test" /></LazyModule>} />
            <Route path="/productiq/suppliers" element={<LazyModule label="ProductIQ"><ModuleQuickJumpPage moduleKey="suppliers" /></LazyModule>} />
            <Route path="/productiq/compare" element={<LazyModule label="ProductIQ"><ProductComparisonPage /></LazyModule>} />
            <Route path="/productiq/reports" element={<LazyModule label="Reports"><ResearchReportsPage /></LazyModule>} />
            <Route path="/productiq/settings" element={<LazyModule label="ProductIQ Settings"><ProductIqSettingsPage /></LazyModule>} />
            <Route path="/reports" element={<LazyModule label="Reports"><ResearchReportsPage /></LazyModule>} />
            <Route path="/settings" element={<GlobalSettingsPage />} />
            <Route path="/ritron" element={<LazyModule label="RITRON AI"><RitronWorkspacePage /></LazyModule>} />
            <Route path="/seller-hub" element={<LazyModule label="Seller Hub"><SellerHubPage /></LazyModule>} />
          </Route>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  );
}
