import React, { useEffect, useState, type FC } from "react";
import AuthFrame from "./AuthFrame";
import { AuthAlert, AuthButton, AuthHeading, AuthText } from "./ui";
import {
  consumeOAuthLoginErrorFromLocation,
  type OAuthLoginError,
} from "./oauthLoginError";
import { buildOAuthAuthorizeUrl } from "./oauth";

const LoginPage: FC = () => {
  const authorizeUrl = buildOAuthAuthorizeUrl();
  const [oauthError, setOauthError] = useState<OAuthLoginError | null>(null);

  useEffect(() => {
    setOauthError(consumeOAuthLoginErrorFromLocation());
  }, []);

  const handleSignIn = () => {
    if (authorizeUrl) {
      window.location.href = authorizeUrl;
    }
  };

  return (
    <AuthFrame>
      <AuthHeading>Sign in</AuthHeading>
      <AuthText>
        Continue to the Controller sign-in flow. Identity and MFA are handled by
        your configured auth mode.
      </AuthText>

      {oauthError ? (
        <AuthAlert
          severity={oauthError.code === "login_required" ? "info" : "warning"}
        >
          {oauthError.message}
          {import.meta.env.DEV && oauthError.detail ? (
            <span className="mt-1 block text-xs opacity-85">
              {oauthError.detail}
            </span>
          ) : null}
        </AuthAlert>
      ) : null}

      {!authorizeUrl ? (
        <AuthAlert severity="error">
          OAuth sign-in is not configured. Check controller-config auth
          settings.
        </AuthAlert>
      ) : null}

      <AuthButton onClick={handleSignIn} disabled={!authorizeUrl}>
        Sign in
      </AuthButton>
    </AuthFrame>
  );
};

export default LoginPage;
