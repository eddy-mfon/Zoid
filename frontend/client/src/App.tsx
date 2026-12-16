import React from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthModal } from "./components/prototype/AuthModal";
import {
  ZoidPrototypeProvider,
  useZoid,
} from "./contexts/ZoidPrototypeContext";
import { AppShellView, LandingView } from "./pages/prototype/Views";

const ZoidRoot: React.FC = () => {
  const { signed, toastMessage } = useZoid();

  return (
    <>
      {signed ? <AppShellView /> : <LandingView />}
      <AuthModal />
      {toastMessage && <div className="toast">{toastMessage}</div>}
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
