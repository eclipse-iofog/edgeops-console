import React, {
  useCallback,
  useEffect,
  useState,
  type FC,
  type FormEvent,
} from "react";
import { Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import AuthFrame from "./AuthFrame";
import {
  AuthAlert,
  AuthButton,
  AuthCheckbox,
  AuthField,
  AuthHeading,
  AuthPasswordField,
  AuthText,
} from "./ui";
import {
  getInteractionStatus,
  postInteractionChangePassword,
  postInteractionComplete,
  postInteractionConfirmEnroll,
  postInteractionEnroll,
  postInteractionLogin,
  postInteractionMfa,
  isInteractionError,
  type InteractionEnrollResponse,
  type InteractionStep,
} from "./interactionApi";
import { readStorageWithMigration } from "@/lib/storage/migrateKey";
import MfaEnrollQr from "./MfaEnrollQr";
import MfaStep from "./MfaStep";

const LEGACY_REMEMBER_USERNAME_KEY = "ecn-viewer.login.username";
const REMEMBER_USERNAME_KEY = "edgeops-console.login.username";

const OAuthInteractionPage: FC = () => {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get("interaction") || "";

  const [step, setStep] = useState<InteractionStep | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [enrollState, setEnrollState] =
    useState<InteractionEnrollResponse | null>(null);
  const [enrollCode, setEnrollCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const persistRememberedUsername = useCallback(
    (value: string) => {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_USERNAME_KEY, value);
      } else {
        localStorage.removeItem(REMEMBER_USERNAME_KEY);
      }
    },
    [rememberMe],
  );

  const loadEnroll = useCallback(async () => {
    if (!uid) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await postInteractionEnroll(uid);
      if (isInteractionError(result)) {
        setError(result.message);
        return;
      }
      setEnrollState(result);
      setStep(result.step);
    } finally {
      setLoading(false);
    }
  }, [uid]);

  const advanceFromStep = useCallback(
    async (nextStep: InteractionStep) => {
      setStep(nextStep);
      if (nextStep === "enroll") {
        await loadEnroll();
        return;
      }
      if (nextStep === "complete") {
        const complete = await postInteractionComplete(uid);
        if (isInteractionError(complete)) {
          setError(complete.message);
          return;
        }
        window.location.href = complete.redirectTo;
      }
    },
    [uid, loadEnroll],
  );

  useEffect(() => {
    const savedUsername = readStorageWithMigration(
      localStorage,
      REMEMBER_USERNAME_KEY,
      LEGACY_REMEMBER_USERNAME_KEY,
    );
    if (savedUsername) {
      setUsername(savedUsername);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (!uid) {
      return;
    }

    let cancelled = false;

    const loadStatus = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getInteractionStatus(uid);
        if (cancelled) {
          return;
        }
        if (isInteractionError(result)) {
          setError(result.message);
          return;
        }
        await advanceFromStep(result.step);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadStatus();

    return () => {
      cancelled = true;
    };
  }, [uid, advanceFromStep]);

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!uid || loading) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const trimmedUsername = username.trim();
      const result = await postInteractionLogin(uid, trimmedUsername, password);
      if (isInteractionError(result)) {
        setError(result.message);
        return;
      }
      persistRememberedUsername(trimmedUsername);
      await advanceFromStep(result.step);
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (code: string) => {
    if (!uid || loading) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await postInteractionMfa(uid, code);
      if (isInteractionError(result)) {
        setError(result.message);
        return;
      }
      await advanceFromStep(result.step);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmEnroll = async (event: FormEvent) => {
    event.preventDefault();
    if (!uid || loading || !enrollCode.trim()) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await postInteractionConfirmEnroll(uid, enrollCode.trim());
      if (isInteractionError(result)) {
        setError(result.message);
        return;
      }
      setRecoveryCodes(result.recoveryCodes);
      await advanceFromStep(result.step);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!uid || loading) {
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await postInteractionChangePassword(
        uid,
        currentPassword,
        newPassword,
      );
      if (isInteractionError(result)) {
        setError(result.message);
        return;
      }
      await advanceFromStep(result.step);
    } finally {
      setLoading(false);
    }
  };

  if (!uid) {
    return (
      <AuthFrame maxWidth={480}>
        <AuthAlert severity="error">
          Missing interaction id. Start sign-in again.
        </AuthAlert>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame maxWidth={480}>
      {error ? <AuthAlert severity="error">{error}</AuthAlert> : null}

      {step === null && loading ? (
        <div className="flex justify-center py-8" role="status">
          <Loader2
            className="size-8 animate-spin text-ds-accent"
            aria-hidden="true"
          />
          <span className="sr-only">Loading</span>
        </div>
      ) : null}

      {step === "login" ? (
        <form onSubmit={handleLoginSubmit}>
          <AuthHeading>Sign in</AuthHeading>
          <AuthText>Use your Controller account credentials.</AuthText>

          <AuthField
            id="username"
            label="Username or email"
            name="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            autoFocus
            disabled={loading}
          />

          <AuthPasswordField
            id="password"
            label="Password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            disabled={loading}
            shown={showPassword}
            onToggleShown={() => setShowPassword((visible) => !visible)}
          />

          <AuthCheckbox
            id="remember-me"
            label="Remember me"
            checked={rememberMe}
            disabled={loading}
            onChange={(checked) => {
              setRememberMe(checked);
              if (!checked) {
                localStorage.removeItem(REMEMBER_USERNAME_KEY);
              }
            }}
          />

          <AuthButton
            type="submit"
            loading={loading}
            disabled={!username.trim() || !password}
          >
            Continue
          </AuthButton>
        </form>
      ) : null}

      {step === "mfa" ? (
        <MfaStep
          onSubmit={handleMfaSubmit}
          onBack={() => setStep("login")}
          loading={loading}
          error={error}
        />
      ) : null}

      {step === "enroll" || step === "confirm-enroll" ? (
        <form onSubmit={handleConfirmEnroll}>
          <AuthHeading>Set up two-factor authentication</AuthHeading>
          <AuthText>
            Scan the QR code with your authenticator app, then enter the
            verification code.
          </AuthText>

          {enrollState?.otpauthUrl ? (
            <div className="mb-4 flex justify-center">
              <MfaEnrollQr otpauthUrl={enrollState.otpauthUrl} />
            </div>
          ) : null}

          {enrollState?.secret ? (
            <p className="mb-4 break-all font-mono text-xs text-ds-text-muted">
              Secret: {enrollState.secret}
            </p>
          ) : null}

          <AuthField
            id="enroll-code"
            label="Verification code"
            name="enroll-code"
            value={enrollCode}
            onChange={(e) => setEnrollCode(e.target.value)}
            required
            autoComplete="one-time-code"
            autoFocus
            inputMode="numeric"
            pattern="[0-9]*"
            disabled={loading}
          />

          <AuthButton type="submit" loading={loading}>
            Confirm MFA
          </AuthButton>
        </form>
      ) : null}

      {recoveryCodes.length > 0 ? (
        <div className="mt-4">
          <AuthAlert severity="success">
            Save these recovery codes: {recoveryCodes.join(", ")}
          </AuthAlert>
        </div>
      ) : null}

      {step === "change-password" ? (
        <form onSubmit={handleChangePassword}>
          <AuthHeading>Change password</AuthHeading>
          <AuthText>You must set a new password before continuing.</AuthText>

          <AuthField
            id="current-password"
            label="Current password"
            name="current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            autoComplete="current-password"
            disabled={loading}
          />
          <AuthField
            id="new-password"
            label="New password"
            name="new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            autoComplete="new-password"
            disabled={loading}
          />
          <AuthField
            id="confirm-password"
            label="Confirm new password"
            name="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            disabled={loading}
          />

          <AuthButton
            type="submit"
            loading={loading}
            disabled={!currentPassword || !newPassword || !confirmPassword}
          >
            Update password
          </AuthButton>
        </form>
      ) : null}
    </AuthFrame>
  );
};

export default OAuthInteractionPage;
