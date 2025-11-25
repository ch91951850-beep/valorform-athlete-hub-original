import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import { SupportChat } from "@/components/SupportChat";
import Index from "./pages/Index";
import ViewPlans from "./pages/ViewPlans";
import EliteAthletes from "./pages/EliteAthletes";
import NormalPeople from "./pages/NormalPeople";
import Reviews from "./pages/Reviews";
import Login from "./pages/Login";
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
import PrivateTraining from "./pages/services/PrivateTraining";
import TeamTraining from "./pages/services/TeamTraining";
import VO2Max from "./pages/services/VO2Max";
import NormalPeopleCategory from "./pages/categories/NormalPeopleCategory";
import EliteAthletesCategory from "./pages/categories/EliteAthletesCategory";
import FootballTrainingCategory from "./pages/categories/FootballTrainingCategory";
import WhatAreWeDoing from "./pages/WhatAreWeDoing";
import Checkout from "./pages/Checkout";
import MemberDashboard from "./pages/MemberDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CartProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <SupportChat />
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/view-plans" element={<ViewPlans />} />
          <Route path="/elite-athletes" element={<EliteAthletes />} />
          <Route path="/normal-people" element={<NormalPeople />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/login" element={<Login />} />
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
          <Route path="/services/private-training" element={<PrivateTraining />} />
          <Route path="/services/team-training" element={<TeamTraining />} />
          <Route path="/services/vo2-max" element={<VO2Max />} />
          <Route path="/categories/normal-people" element={<NormalPeopleCategory />} />
          <Route path="/categories/elite-athletes" element={<EliteAthletesCategory />} />
          <Route path="/categories/football-training" element={<FootballTrainingCategory />} />
          <Route path="/what-are-we-doing" element={<WhatAreWeDoing />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/dashboard" element={<MemberDashboard />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </CartProvider>
  </QueryClientProvider>
);

export default App;
