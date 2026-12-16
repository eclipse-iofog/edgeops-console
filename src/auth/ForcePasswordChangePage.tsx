import React, { useState, type FC, type FormEvent } from "react";
import AuthFrame from "./AuthFrame";
import { postChangePassword } from "./api";
import { useAuth } from "./AuthContext";
import { navigateToHashRoute } from "./postLoginRedirect";
import { generatePassword } from "@/lib/generatePassword";
import {
  AuthAlert,
  AuthButton,
  AuthHeading,
  AuthPasswordField,
  AuthText,
} from "./ui";

const ForcePasswordChangePage: FC = () => {
  const { token, signoutRedirect } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fieldsDisabled = loading || Boolean(success);

  const handleGenerateNewPassword = () => {
    const password = generatePassword();
    setNewPassword(password);
    setConfirmPassword(password);
    setShowNewPassword(true);
    setShowConfirmPassword(true);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading || !token) {
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await postChangePassword(token, {
        currentPassword,
        newPassword,
      });
      if (result.kind === "error") {
        setError(result.message);
        return;
      }

      setSuccess("Password updated. Sign in again with your new password.");
      setTimeout(() => {
        void signoutRedirect();
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame>
      <AuthHeading>Change your password</AuthHeading>
      <AuthText>You must set a new password before continuing.</AuthText>

      {error ? <AuthAlert severity="error">{error}</AuthAlert> : null}
      {success ? <AuthAlert severity="success">{success}</AuthAlert> : null}

      <form onSubmit={handleSubmit}>
        <AuthPasswordField
          id="current-password"
          label="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          autoComplete="current-password"
          autoFocus
          disabled={fieldsDisabled}
          shown={showCurrentPassword}
          onToggleShown={() => setShowCurrentPassword((visible) => !visible)}
        />

        <AuthPasswordField
          id="new-password"
          label="New password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          autoComplete="new-password"
          disabled={fieldsDisabled}
          shown={showNewPassword}
          onToggleShown={() => setShowNewPassword((visible) => !visible)}
          labelAction={
            <button
              type="button"
              className="ds-link text-sm"
              disabled={fieldsDisabled}
              onClick={handleGenerateNewPassword}
              aria-label="Generate random password"
            >
              Generate random
            </button>
          }
        />

        <AuthPasswordField
          id="confirm-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          autoComplete="new-password"
          disabled={fieldsDisabled}
          shown={showConfirmPassword}
          onToggleShown={() => setShowConfirmPassword((visible) => !visible)}
        />

        <AuthButton
          type="submit"
          loading={loading}
          disabled={
            Boolean(success) ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword
          }
          className="mb-2"
        >
          Update password
        </AuthButton>

        <AuthButton
          variant="ghost"
          disabled={loading}
          onClick={() => navigateToHashRoute("/login")}
        >
          Back to sign in
        </AuthButton>
      </form>
    </AuthFrame>
  );
};

export default ForcePasswordChangePage;
