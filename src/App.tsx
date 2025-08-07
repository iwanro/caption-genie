import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import VideoDetails from "./pages/VideoDetails";
import PlaceholderPage from "./pages/PlaceholderPage";
import ProfilePage from "./pages/ProfilePage";
import ContactPage from "./pages/Contact";
import PricingPage from "./pages/PricingPage";
import { ThemeProvider } from "./components/ThemeProvider";
import ProtectedLayout from "./components/ProtectedLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/demo" element={<ContactPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route 
              path="/about" 
              element={<PlaceholderPage title="About Us" message="Content for this page is coming soon." />} 
            />
            <Route 
              path="/careers" 
              element={<PlaceholderPage title="Careers" message="We're hiring! Check back soon for open positions." />} 
            />
            <Route 
              path="/privacy" 
              element={<PlaceholderPage title="Privacy Policy" message="Content for this page is coming soon." />} 
            />
            <Route 
              path="/terms" 
              element={<PlaceholderPage title="Terms of Service" message="Content for this page is coming soon." />} 
            />

            {/* Protected Routes */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/video/:videoId" element={<VideoDetails />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/pricing" element={<PricingPage />} />
            </Route>
            
            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;