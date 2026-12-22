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
import ProfitCalculator from "./pages/ProfitCalculator";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import SplashScreen from "./components/SplashScreen";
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

const ProductIqRoute = ({ children }) => (
  <ProtectedRoute>
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">
          Loading ProductIQ...
        </div>
      }
    >
      {children}
    </Suspense>
  </ProtectedRoute>
);

const RitronRoute = ({ children }) => (
  <ProtectedRoute>
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">
          Loading RITRON AI...
        </div>
      }
    >
      {children}
    </Suspense>
  </ProtectedRoute>
);

const SellerHubRoute = ({ children }) => (
  <ProtectedRoute>
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">
          Loading Seller Hub...
        </div>
      }
    >
      {children}
    </Suspense>
  </ProtectedRoute>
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
          <Route
            path="/profit-calculator"
            element={
              <ProtectedRoute>
                <ProfitCalculator />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/productiq" element={<ProductIqRoute><ProductIqDashboardPage /></ProductIqRoute>} />
          <Route path="/productiq/discovery" element={<ProductIqRoute><ProductDiscoveryPage /></ProductIqRoute>} />
          <Route path="/productiq/products" element={<ProductIqRoute><ProductDatabasePage /></ProductIqRoute>} />
          <Route path="/productiq/products/:id" element={<ProductIqRoute><ProductDetailPage /></ProductIqRoute>} />
          <Route path="/productiq/market-research" element={<ProductIqRoute><ModuleQuickJumpPage moduleKey="market-research" /></ProductIqRoute>} />
          <Route path="/productiq/competitors" element={<ProductIqRoute><ModuleQuickJumpPage moduleKey="competitors" /></ProductIqRoute>} />
          <Route path="/productiq/keywords" element={<ProductIqRoute><ModuleQuickJumpPage moduleKey="keywords" /></ProductIqRoute>} />
          <Route path="/productiq/keyword-vault" element={<ProductIqRoute><KeywordVaultPage /></ProductIqRoute>} />
          <Route path="/productiq/acid-test" element={<ProductIqRoute><ModuleQuickJumpPage moduleKey="acid-test" /></ProductIqRoute>} />
          <Route path="/productiq/suppliers" element={<ProductIqRoute><ModuleQuickJumpPage moduleKey="suppliers" /></ProductIqRoute>} />
          <Route path="/productiq/compare" element={<ProductIqRoute><ProductComparisonPage /></ProductIqRoute>} />
          <Route path="/productiq/reports" element={<ProductIqRoute><ResearchReportsPage /></ProductIqRoute>} />
          <Route path="/productiq/settings" element={<ProductIqRoute><ProductIqSettingsPage /></ProductIqRoute>} />
          <Route path="/ritron" element={<RitronRoute><RitronWorkspacePage /></RitronRoute>} />
          <Route path="/seller-hub" element={<SellerHubRoute><SellerHubPage /></SellerHubRoute>} />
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
