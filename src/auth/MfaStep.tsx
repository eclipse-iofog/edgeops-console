import React, { useState, type FC, type FormEvent } from "react";
import { AuthAlert, AuthButton, AuthField, AuthHeading, AuthText } from "./ui";

type MfaStepProps = {
  onSubmit: (code: string) => Promise<void>;
  onBack: () => void;
  loading?: boolean;
  error?: string | null;
};

const MfaStep: FC<MfaStepProps> = ({
  onSubmit,
  onBack,
  loading = false,
  error = null,
}) => {
  const [code, setCode] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed || loading) {
      return;
    }
    await onSubmit(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <AuthHeading as="h2">Two-factor authentication</AuthHeading>
      <AuthText>Enter the code from your authenticator app.</AuthText>

      {error ? <AuthAlert severity="error">{error}</AuthAlert> : null}

      <AuthField
        id="mfa-code"
        label="Verification code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        required
        autoComplete="one-time-code"
        autoFocus
        inputMode="numeric"
        pattern="[0-9]*"
        disabled={loading}
      />

      <AuthButton
        type="submit"
        loading={loading}
        disabled={!code.trim()}
        className="mb-2"
      >
        Verify
      </AuthButton>

      <AuthButton variant="ghost" onClick={onBack} disabled={loading}>
        Back to sign in
      </AuthButton>
    </form>
  );
};

export default MfaStep;
