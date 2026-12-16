import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import { useLayoutEffect, useEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ShopProvider } from "./contexts/ShopContext";
import { AuthProvider } from "./contexts/AuthContext";
import AuthModal from "./components/AuthModal";
import GlobalSearchModal from "./components/GlobalSearchModal";
import SavedDrawer from "./components/SavedDrawer";
import Community from "./pages/Community";
import Archives from "./pages/Archives";
import Events from "./pages/Events";
import Connect from "./pages/Connect";
import Auth from "./pages/Auth";

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function ScrollToTop() {
  const [location] = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location]);

  useEffect(() => {
    const timer = setTimeout(() => {
      window.scrollTo(0, 0);
    }, 10);
    return () => clearTimeout(timer);
  }, [location]);

  return null;
}

function Router() {
  const [location] = useLocation();

  return (
    <>
      <ScrollToTop />
      <Switch location={location}>
        <Route path={"/"} component={Community} />
        <Route path={"/community"} component={Community} />
        <Route path={"/archives"} component={Archives} />
        <Route path={"/events"} component={Events} />
        <Route path={"/connect"} component={Connect} />
        <Route path={"/auth"} component={Auth} />
        <Route path={"/login"} component={Auth} />
        <Route path={"/signup"} component={Auth} />
        <Route component={Community} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Toaster />
          <AuthProvider>
            <ShopProvider>
              <Router />
              <AuthModal />
              <GlobalSearchModal />
              <SavedDrawer />
            </ShopProvider>
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
