import { HTML5Backend } from "react-dnd-html5-backend";
import { DndProvider } from "react-dnd";
import React, { useEffect, useRef } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  ControllerProvider,
  DataProvider,
  TerminalProvider,
  LogViewerProvider,
  FeedbackProvider,
  PollingConfigProvider,
  ResourceStoreProvider,
} from "@/app/providers";
import { NetworkTopologyProvider } from "@/app/providers/NetworkTopologyProvider";
import AppLayout from "@/components/layout/AppLayout";
import "./App.scss";

import "./styles/tailwind.css";
import {
  capturePostLoginRedirect,
  consumePostLoginRedirect,
  getHashRoute,
  resolveSessionStartRoute,
} from "./auth/postLoginRedirect";
import {
  AuthProvider,
  LoginPage,
  OAuthInteractionPage,
  tryConsumeOAuthCallbackFromLocation,
  useAuth,
} from "./auth";
import "@xterm/xterm/css/xterm.css";

function LoginShell() {
  useEffect(() => {
    capturePostLoginRedirect();
    if (tryConsumeOAuthCallbackFromLocation()) {
      return;
    }
    if (getHashRoute() !== "/login" && getHashRoute() !== "/login/oauth") {
      window.location.hash = "#/login";
    }
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/oauth" element={<OAuthInteractionPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </HashRouter>
  );
}

function AppShell() {
  const { user } = useAuth();
  const pendingRef = useRef<string | null>(null);
  const redirectedRef = useRef(false);

  useEffect(() => {
    pendingRef.current = consumePostLoginRedirect();
  }, []);

  useEffect(() => {
    if (redirectedRef.current || !user?.profile) {
      return;
    }
    redirectedRef.current = true;
    const current = getHashRoute();
    const target = resolveSessionStartRoute(
      user.profile,
      pendingRef.current,
      current,
    );
    if (current !== target) {
      window.location.hash = `#${target.replace(/^\//, "")}`;
    }
  }, [user?.profile]);

  return (
    <DndProvider backend={HTML5Backend}>
      <FeedbackProvider>
        <ControllerProvider>
          <PollingConfigProvider>
            <ResourceStoreProvider>
              <NetworkTopologyProvider>
                <DataProvider>
                  <TerminalProvider>
                    <LogViewerProvider>
                      <AppLayout />
                    </LogViewerProvider>
                  </TerminalProvider>
                </DataProvider>
              </NetworkTopologyProvider>
            </ResourceStoreProvider>
          </PollingConfigProvider>
        </ControllerProvider>
      </FeedbackProvider>
    </DndProvider>
  );
}

function AuthenticatedGate() {
  const { isAuthenticated, isSessionValidating } = useAuth();

  if (isAuthenticated && isSessionValidating) {
    return null;
  }

  return isAuthenticated ? <AppShell /> : <LoginShell />;
}

function App() {
  return (
    <AuthProvider>
      <AuthenticatedGate />
    </AuthProvider>
  );
}

export default App;
