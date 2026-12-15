import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
  Play,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import dawn from "../assets/dawn.webp";
import "./AuthPage.css";

export default function AuthPage({ register }) {
  const { authenticate, tryDemo, error, notice } = useAuth();
  const { state } = useLocation();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState(
    /** @type {{form?:string,email?:string,password?:string}} */ ({
      form: error,
    }),
  );
  const action = register ? "Create account" : "Sign in";
  useEffect(() => {
    document.title = action + " · Daily Work";
    return () => {
      document.title = "Daily Work";
    };
  }, [action]);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const { email, password } = event.currentTarget.elements;
    const invalid = {};
    if (
      !email.value.trim() ||
      !email.validity.valid ||
      !email.value.includes(".", email.value.indexOf("@"))
    )
      invalid.email = "Enter a valid email address.";
    if (password.value.length < 15 || password.value.length > 128)
      invalid.password = "Use 15 to 128 characters.";
    setErrors(invalid);
    if (invalid.email || invalid.password) {
      (invalid.email ? email : password).focus();
      return;
    }
    setBusy(true);
    try {
      const message = await authenticate(register, {
        email: email.value.trim(),
        password: password.value,
      });
      if (message) setErrors({ form: message });
    } catch {
      setErrors({
        form: "We couldn’t reach Daily Work. Check your connection and try again.",
      });
    } finally {
      setBusy(false);
    }
  }
  function field(name) {
    return {
      id: name,
      name,
      required: true,
      disabled: busy,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name]
        ? name + "-error"
        : name === "password" && register
          ? "password-hint"
          : undefined,
      onChange: () => setErrors({ ...errors, [name]: null, form: null }),
    };
  }
  function demo() {
    try {
      tryDemo();
    } catch {
      setErrors({ form: "Allow site storage to use the demo in this tab." });
    }
  }
  return (
    <main className="auth-page">
      <div className="auth-shell panel">
        <section className="auth-intro" aria-label="Daily Work">
          <div className="brand">
            <img width="32" height="32" alt="" src="/favicon.svg" />
            Daily Work
          </div>
          <div className="auth-caption">
            <h2>
              Make time for
              <br />
              reflection.
            </h2>
            <p>
              Track your hours, capture the day’s challenges and see how your
              effort adds up.
            </p>
          </div>
          <img
            className="auth-dawn"
            src={dawn}
            width="1080"
            height="360"
            alt=""
          />
        </section>
        <div className="auth-content">
          <h1>{register ? "Create your account" : "Welcome back"}</h1>
          <p>
            {register
              ? "Start a private journal for your workdays."
              : "Sign in to your Daily Work journal."}
          </p>
          <form onSubmit={submit} noValidate>
            <div>
              <label htmlFor="email">Email address</label>
              <div className="auth-input">
                <Mail />
                <input
                  {...field("email")}
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="username"
                  maxLength={254}
                />
              </div>
              {errors.email && (
                <p role="alert" className="error-text" id="email-error">
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="password">Password</label>
              <div className="auth-input">
                <LockKeyhole />
                <input
                  {...field("password")}
                  type={visible ? "text" : "password"}
                  placeholder={
                    register ? "Create a password" : "Enter your password"
                  }
                  autoComplete={register ? "new-password" : "current-password"}
                />
                <button
                  className="icon-button"
                  type="button"
                  disabled={busy}
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {errors.password ? (
                <p role="alert" className="error-text" id="password-error">
                  {errors.password}
                </p>
              ) : (
                register && <p id="password-hint">Use 15 to 128 characters.</p>
              )}
            </div>
            {errors.form ? (
              <p role="alert" className="auth-feedback">
                <CircleAlert />
                {errors.form}
              </p>
            ) : (
              notice && (
                <p role="status" className="auth-feedback">
                  <CircleCheck />
                  {notice}
                </p>
              )
            )}
            <button type="submit" disabled={busy} className="button primary">
              {busy ? (
                <>
                  <LoaderCircle className="spinner" />
                  {register ? "Creating account…" : "Signing in…"}
                </>
              ) : (
                <>
                  {action}
                  <ArrowRight />
                </>
              )}
            </button>
          </form>
          <p className="auth-switch">
            {register ? "Already have an account?" : "New to Daily Work?"}{" "}
            {busy ? null : (
              <Link
                to={register ? "/login" : "/register"}
                state={state}
                replace
              >
                {register ? "Sign in" : "Create an account"}
              </Link>
            )}
          </p>
          <div className="auth-or">or</div>
          <button
            className="button"
            type="button"
            disabled={busy}
            onClick={demo}
          >
            <Play />
            Try Demo
          </button>
          <p className="auth-foot">
            Saved in this tab only. Exit the demo to clear it.
          </p>
        </div>
      </div>
    </main>
  );
}
