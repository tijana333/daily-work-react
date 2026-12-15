import { useState } from "react";
import { LogOut, LoaderCircle, FlaskConical } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Profile() {
  const { mode, user, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const demo = mode === "demo";
  const label = demo ? "Exit demo" : "Sign out";
  async function leave() {
    setBusy(true);
    setError(false);
    try {
      await logout();
    } catch {
      setBusy(false);
      setError(true);
    }
  }
  return (
    <div className="profile">
      <div className="profile-info" title={user?.email}>
        <div className="avatar" aria-hidden="true">
          {demo ? <FlaskConical /> : user.email[0].toUpperCase()}
        </div>
        <span>
          {demo ? "Demo workspace" : "Personal journal"}
          <small>{demo ? "This tab only" : user.email}</small>
        </span>
      </div>
      <button title={label} aria-label={label} onClick={leave} disabled={busy}>
        {busy ? <LoaderCircle className="spinner" /> : <LogOut />}
        <span>{busy ? "Leaving…" : label}</span>
      </button>
      {error && <p role="alert">Couldn’t leave. Try again.</p>}
    </div>
  );
}
