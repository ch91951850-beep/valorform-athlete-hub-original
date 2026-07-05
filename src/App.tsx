import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import { UserProfileProvider } from "@/hooks/useUserProfile";
import { SupportChat } from "@/components/SupportChat";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminRoute } from "@/components/AdminRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RouteNoindex } from "@/components/RouteNoindex";
import Index from "./pages/Index";
import ViewPlans from "./pages/ViewPlans";
import EliteAthletes from "./pages/EliteAthletes";
import NormalPeople from "./pages/NormalPeople";
import Reviews from "./pages/Reviews";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import Imprint from "./pages/Imprint";
import Terms from "./pages/Terms";
import Cookies from "./pages/Cookies";
import PerformanceDiagnostic from "./pages/services/PerformanceDiagnostic";
import GymTraining from "./pages/services/GymTraining";
import FootballTraining from "./pages/services/FootballTraining";
import Nutrition from "./pages/services/Nutrition";
import Psychology from "./pages/services/Psychology";
import LactateTest from "./pages/services/LactateTest";
import FatAnalysis from "./pages/services/FatAnalysis";
import FullBodyWeight from "./pages/services/FullBodyWeight";
import VO2Max from "./pages/services/VO2Max";
import Evaluation from "./pages/services/Evaluation";
import VO2MaxGuide from "./pages/guides/VO2MaxGuide";
import PersonalTrainerMunich from "./pages/PersonalTrainerMunich";
import NormalPeopleCategory from "./pages/categories/NormalPeopleCategory";
import EliteAthletesCategory from "./pages/categories/EliteAthletesCategory";
import FootballTrainingCategory from "./pages/categories/FootballTrainingCategory";
import AthleticTrainingCategory from "./pages/categories/AthleticTrainingCategory";
import WhatAreWeDoing from "./pages/WhatAreWeDoing";
import Checkout from "./pages/Checkout";
import MemberDashboard from "./pages/MemberDashboard";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import VerifyEmail from "./pages/VerifyEmail";
import ProfileSettings from "./pages/ProfileSettings";
import AdminDashboard from "./pages/AdminDashboard";
import AdminPayments from "./pages/AdminPayments";
import AdminCatalogHealth from "./pages/AdminCatalogHealth";
import AdminEmailLog from "./pages/AdminEmailLog";
import AdminOrdersLog from "./pages/AdminOrdersLog";
import AdminSelfTest from "./pages/AdminSelfTest";
import AdminPriceAudit from "./pages/AdminPriceAudit";
import AdminEmailHealth from "./pages/AdminEmailHealth";
import AdminSecurityEvents from "./pages/AdminSecurityEvents";
import Unsubscribe from "./pages/Unsubscribe";
import { CookieConsent } from "./components/CookieConsent";
import { QATranslationsPanel } from "./components/QATranslationsPanel";
import QATranslationsReport from "./pages/QATranslationsReport";
import { usePurchaseNotifications } from "@/hooks/usePurchaseNotifications";

const queryClient = new QueryClient();

// Global scroll to top on route change
const ScrollToTopOnRouteChange = () => {
  const { pathname } = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  
  return null;
};

// Live refund / cancellation / past-due notifier (runs inside UserProfileProvider)
const PurchaseNotificationBridge = () => {
  usePurchaseNotifications();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <UserProfileProvider>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <SupportChat />
          <PurchaseNotificationBridge />
          <BrowserRouter>
            <ScrollToTopOnRouteChange />
            <RouteNoindex />
            <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/view-plans" element={<ViewPlans />} />
              <Route path="/elite-athletes" element={<EliteAthletes />} />
              <Route path="/normal-people" element={<NormalPeople />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/case-study" element={<Reviews />} />
              <Route path="/login" element={<Login />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/imprint" element={<Imprint />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/services/performance-diagnostic" element={<PerformanceDiagnostic />} />
              <Route path="/services/gym-training" element={<GymTraining />} />
              <Route path="/services/football-training" element={<FootballTraining />} />
              <Route path="/services/nutrition" element={<Nutrition />} />
              <Route path="/services/psychology" element={<Psychology />} />
              <Route path="/services/lactate-test" element={<LactateTest />} />
              <Route path="/services/fat-analysis" element={<FatAnalysis />} />
              <Route path="/services/full-body-weight" element={<FullBodyWeight />} />
              <Route path="/services/vo2-max" element={<VO2Max />} />
              <Route path="/services/evaluation" element={<Evaluation />} />
              <Route path="/guides/vo2-max" element={<VO2MaxGuide />} />
              <Route path="/personal-trainer-munich" element={<PersonalTrainerMunich />} />
              <Route path="/personal-training-muenchen" element={<Navigate to="/personal-trainer-munich" replace />} />
              <Route path="/categories/normal-people" element={<NormalPeopleCategory />} />
              <Route path="/categories/elite-athletes" element={<EliteAthletesCategory />} />
              <Route path="/categories/football-training" element={<FootballTrainingCategory />} />
              <Route path="/categories/athletic-training" element={<AthleticTrainingCategory />} />
              <Route path="/areas-of-expertise" element={<WhatAreWeDoing />} />
              {/* Legacy URL: 301-style client-side redirect → /areas-of-expertise */}
              <Route path="/what-are-we-doing" element={<Navigate to="/areas-of-expertise" replace />} />
              {/* SEO alias service URLs — redirect to canonical service pages */}
              <Route path="/services/personal-training" element={<Navigate to="/services/gym-training" replace />} />
              <Route path="/services/sports-nutrition" element={<Navigate to="/services/nutrition" replace />} />
              <Route path="/services/athletic-performance" element={<Navigate to="/categories/athletic-training" replace />} />
              <Route path="/services/lactate-vo2-testing" element={<Navigate to="/services/vo2-max" replace />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/payment-failed" element={<PaymentFailed />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/dashboard" element={<ProtectedRoute><MemberDashboard /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/payments" element={<AdminRoute><AdminPayments /></AdminRoute>} />
              <Route path="/admin/catalog-health" element={<AdminRoute><AdminCatalogHealth /></AdminRoute>} />
              <Route path="/admin/email-log" element={<AdminRoute><AdminEmailLog /></AdminRoute>} />
              <Route path="/admin/email-health" element={<AdminRoute><AdminEmailHealth /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><AdminOrdersLog /></AdminRoute>} />
              <Route path="/admin/self-test" element={<AdminRoute><AdminSelfTest /></AdminRoute>} />
              <Route path="/admin/price-audit" element={<AdminRoute><AdminPriceAudit /></AdminRoute>} />
              <Route path="/admin/security-events" element={<AdminRoute><AdminSecurityEvents /></AdminRoute>} />
              <Route path="/unsubscribe" element={<Unsubscribe />} />
              <Route path="/qa-translations" element={<QATranslationsReport />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </ErrorBoundary>
            <CookieConsent />
            <QATranslationsPanel />
          </BrowserRouter>
        </TooltipProvider>
      </CartProvider>
    </UserProfileProvider>
  </QueryClientProvider>
);

export default App;
