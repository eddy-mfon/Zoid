import React from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthModal } from "./components/prototype/AuthModal";
import { Toast } from "./components/prototype/Toast";
import {
  ZoidPrototypeProvider,
  useZoid,
} from "./contexts/ZoidPrototypeContext";
import { AppShellView, LandingView } from "./pages/prototype/Views";

const ZoidRoot: React.FC = () => {
  const { signed, authReady, toastData, toastLeaving } = useZoid();

  // Until the initial session restore settles we don't yet know if
  // this is a signed-in reload or a signed-out visit, so render
  // nothing instead of flashing the signed-out landing page.
  if (!authReady) return null;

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
