import React from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthModal } from "./components/prototype/AuthModal";
import { Toast } from "./components/prototype/Toast";
import { LoadingBlock } from "./components/prototype/LoadingState";
import {
  ZoidPrototypeProvider,
  useZoid,
} from "./contexts/ZoidPrototypeContext";
import { AppShellView, LandingView } from "./pages/prototype/Views";

const ZoidRoot: React.FC = () => {
  const { signed, authReady, toastData, toastLeaving } = useZoid();

  // Until the initial session restore settles we don't yet know if
  // this is a signed-in reload or a signed-out visit. Show the shared
  // loading block (never the signed-out landing page) so a reload
  // stays on a neutral loading screen until the session resolves.
  if (!authReady) return <LoadingBlock label="Loading Zoid…" />;

  return (
    <>
      {signed ? <AppShellView /> : <LandingView />}
      <AuthModal />
      <Toast toast={toastData} leaving={toastLeaving} />
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <ZoidPrototypeProvider>
        <Switch>
          <Route path="/">{() => <ZoidRoot />}</Route>
          <Route>{() => <ZoidRoot />}</Route>
        </Switch>
      </ZoidPrototypeProvider>
    </ErrorBoundary>
  );
}

export default App;
