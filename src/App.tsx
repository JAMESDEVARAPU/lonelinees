import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import { ROUTES } from "./utils/constants";

// Pages
import SplashScreen from "./pages/SplashScreen";
import LoginScreen from "./pages/auth/LoginScreen";
import RegisterScreen from "./pages/auth/RegisterScreen";
import ForgotPasswordScreen from "./pages/auth/ForgotPasswordScreen";
import WelcomeScreen from "./pages/onboarding/WelcomeScreen";
import PermissionsScreen from "./pages/onboarding/PermissionsScreen";
import MoodAssessmentScreen from "./pages/onboarding/MoodAssessmentScreen";
import DashboardScreen from "./pages/DashboardScreen";
import MoodCheckScreen from "./pages/mood/MoodCheckScreen";
import MoodHistoryScreen from "./pages/mood/MoodHistoryScreen";
import RecommendationsHub from "./pages/recommendations/RecommendationsHub";
import GoalsScreen from "./pages/goals/GoalsScreen";
import ProgressScreen from "./pages/ProgressScreen";
import ProfileScreen from "./pages/ProfileScreen";
import SettingsScreen from "./pages/SettingsScreen";
import HelpScreen from "./pages/HelpScreen";
import CrisisScreen from "./pages/CrisisScreen";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            
            {/* Auth Routes */}
            <Route path={ROUTES.LOGIN} element={<LoginScreen />} />
            <Route path={ROUTES.REGISTER} element={<RegisterScreen />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordScreen />} />
            
            {/* Onboarding Routes */}
            <Route path={ROUTES.ONBOARDING.WELCOME} element={<WelcomeScreen />} />
            <Route path={ROUTES.ONBOARDING.PERMISSIONS} element={<PermissionsScreen />} />
            <Route path={ROUTES.ONBOARDING.MOOD_ASSESSMENT} element={<MoodAssessmentScreen />} />
            
            {/* Main App Routes */}
            <Route path={ROUTES.DASHBOARD} element={<DashboardScreen />} />
            
            {/* Mood Routes */}
            <Route path={ROUTES.MOOD.CHECK} element={<MoodCheckScreen />} />
            <Route path={ROUTES.MOOD.HISTORY} element={<MoodHistoryScreen />} />
            
            {/* Recommendations */}
            <Route path={ROUTES.RECOMMENDATIONS.HUB} element={<RecommendationsHub />} />
            
            {/* Goals */}
            <Route path={ROUTES.GOALS.LIST} element={<GoalsScreen />} />
            
            {/* Progress & Profile */}
            <Route path={ROUTES.PROGRESS} element={<ProgressScreen />} />
            <Route path={ROUTES.PROFILE} element={<ProfileScreen />} />
            
            {/* Settings & Support */}
            <Route path={ROUTES.SETTINGS.MAIN} element={<SettingsScreen />} />
            <Route path={ROUTES.HELP} element={<HelpScreen />} />
            <Route path={ROUTES.CRISIS} element={<CrisisScreen />} />
            
            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
