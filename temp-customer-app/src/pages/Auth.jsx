
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const GREEN = "#388C5B";
const DARK_GREEN = "#174B35";
const LIGHT_GREEN = "#E8F2D8";
const BACKGROUND = "#F8FBF2";
const BORDER = "#D1E5AB";
const MUTED = "#55705D";

const DEMO_EMAIL = "hod.demo@pinjrapole-demo.com";
const DEMO_PASSWORD = "PjHOD!Demo#82Farm";

export default function Auth() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function fillDemoCredentials() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setMessage("Demo credentials filled. Click Sign In to continue.");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!supabase) {
      setError("Supabase is not configured. Please check your .env file.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error: signupError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                full_name: name.trim(),
              },
            },
          });

        if (signupError) throw signupError;

        if (data.session) {
          setMessage("Account created successfully!");
          navigate("/");
        } else {
          setMessage(
            "Account created. Check your email for the confirmation link, then sign in."
          );
          setMode("login");
        }
      } else {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) throw loginError;

        setMessage("Login successful!");
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="flex min-h-[80vh] items-center justify-center px-4 py-12"
      style={{ backgroundColor: BACKGROUND }}
    >
      <section
        className="w-full max-w-md rounded-3xl border bg-white p-6 shadow-sm sm:p-9"
        style={{ borderColor: BORDER }}
      >
        <div className="mb-6 text-center">
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl"
            style={{ backgroundColor: LIGHT_GREEN }}
          >
            🐄
          </div>

          <h1
            className="mt-4 text-3xl font-bold"
            style={{ color: DARK_GREEN }}
          >
            {mode === "signup" ? "Create Account" : "Welcome Back"}
          </h1>

          <p className="mt-2 text-sm" style={{ color: MUTED }}>
            {mode === "signup"
              ? "Join the Pinjrapole Gaushala community."
              : "Sign in to access your account and orders."}
          </p>
        </div>

        <div
          className="mb-6 grid grid-cols-2 rounded-xl p-1"
          style={{ backgroundColor: LIGHT_GREEN }}
        >
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setMessage("");
              setError("");
            }}
            className="rounded-lg px-3 py-2 font-semibold"
            style={{
              backgroundColor: mode === "login" ? "white" : "transparent",
              color: DARK_GREEN,
            }}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setMessage("");
              setError("");
            }}
            className="rounded-lg px-3 py-2 font-semibold"
            style={{
              backgroundColor: mode === "signup" ? "white" : "transparent",
              color: DARK_GREEN,
            }}
          >
            Sign Up
          </button>
        </div>

        {mode === "login" && (
          <div
            className="mb-6 rounded-xl border p-4"
            style={{
              backgroundColor: BACKGROUND,
              borderColor: BORDER,
            }}
          >
            <h2
              className="font-bold"
              style={{ color: DARK_GREEN }}
            >
              HOD Demo Login
            </h2>

            <p className="mt-1 text-sm" style={{ color: MUTED }}>
              Use the demo account to explore the Pinjrapole Customer App.
            </p>

            <div className="mt-3 space-y-2 text-sm">
              <p style={{ color: DARK_GREEN }}>
                <strong>Email:</strong> {DEMO_EMAIL}
              </p>

              <p style={{ color: DARK_GREEN }}>
                <strong>Password:</strong> {DEMO_PASSWORD}
              </p>
            </div>

            <button
              type="button"
              onClick={fillDemoCredentials}
              className="mt-4 w-full rounded-lg px-4 py-2.5 font-semibold text-white"
              style={{ backgroundColor: GREEN }}
            >
              Use Demo Credentials
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-2 block text-sm font-semibold"
                style={{ color: DARK_GREEN }}
              >
                Full Name
              </label>

              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                required
                className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2"
                style={{ borderColor: BORDER }}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-2 block text-sm font-semibold"
              style={{ color: DARK_GREEN }}
            >
              Email Address
            </label>

            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2"
              style={{ borderColor: BORDER }}
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-2 block text-sm font-semibold"
              style={{ color: DARK_GREEN }}
            >
              Password
            </label>

            <input
              id="auth-password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
              className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2"
              style={{ borderColor: BORDER }}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-xl p-3 text-sm"
              style={{
                backgroundColor: LIGHT_GREEN,
                color: DARK_GREEN,
              }}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl px-5 py-3 font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
            style={{ backgroundColor: GREEN }}
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm" style={{ color: MUTED }}>
          By continuing, you agree to use the website responsibly.
        </p>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="text-sm font-semibold hover:underline"
            style={{ color: GREEN }}
          >
            ← Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
