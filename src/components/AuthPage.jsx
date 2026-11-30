import { useEffect, useRef, useState } from "react";

export default function AuthPage({ mode, notice, onSubmit }) {
  const register = mode === "register";
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");

    try {
      await onSubmit(mode, values, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message);
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <main className="form-panel auth-page" aria-labelledby="auth-title">
      <h1 id="auth-title" tabIndex={-1}>{register ? "Register" : "Login"}</h1>
      <p>{register ? "Buat akun HikeMate untuk mengelola data gunung." : "Masuk untuk mengelola data gunung."}</p>
      {notice && <p role="status">{notice}</p>}
      <form className="auth-form" onSubmit={submit}>
        {register && (
          <label>
            Nama
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 8 : undefined}
            maxLength={72}
            aria-describedby={register ? "password-hint" : undefined}
            required
          />
        </label>
        {register && <p id="password-hint">Minimal 8 karakter dan maksimal 72 byte.</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Memproses…" : register ? "Buat akun" : "Masuk"}
        </button>
      </form>
      {register ? <p>Sudah punya akun? <a href="#login">Login</a></p> : <p>Belum punya akun? <a href="#register">Register</a></p>}
    </main>
  );
}
