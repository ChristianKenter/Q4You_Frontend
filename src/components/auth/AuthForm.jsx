import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import * as api from "../../api/apiFacade";
import ErrorBanner from "../ErrorBanner";
import styles from "./AuthForm.module.css";

function AuthForm({ register = false, user, onAuthenticated, message }) {
  const [credentials, setCredentials] = useState({ clientName: "", clientPassword: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();

  function handleChange(event) {
    const { name, value } = event.target;
    setCredentials(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!credentials.clientName.trim() || !credentials.clientPassword) {
      setError("Enter your username and password.");
      return;
    }
    setSubmitting(true);

    try {
      const body = { ...credentials, clientName: credentials.clientName.trim() };
      const data = register ? await api.register(body) : await api.login(body);
      if (!data.token || !data.clientName || !data.role) {
        throw new Error("The server returned an invalid login response.");
      }
      onAuthenticated(data);
    } catch (err) {
      setError(err.status === 401 ? "Invalid username or password." : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (user) {
    const from = location.state?.from;
    return <Navigate to={from?.startsWith("/studio") ? from : "/studio"} replace />;
  }

  return (
    <section className={styles.authLayout}>
      <div className={styles.card}>
      <h1>{register ? "Create account" : "Log in"}</h1>
      {message && <p className={styles.message} role="status">{message}</p>}
      <form className={styles.form} onSubmit={handleSubmit}>
        <label htmlFor="clientName">Username</label>
        <input id="clientName" name="clientName" autoComplete="username" value={credentials.clientName}
          onChange={handleChange} required placeholder="Your username" minLength={register ? 3 : undefined}
          maxLength={register ? 18 : 50} pattern={register ? "[A-Za-z0-9_.\\-]{3,18}" : undefined} />
        {register && <small className="muted">3–18 characters</small>}
        <label htmlFor="clientPassword">Password</label>
        <input id="clientPassword" name="clientPassword" type="password"
          autoComplete={register ? "new-password" : "current-password"} value={credentials.clientPassword}
          onChange={handleChange} required placeholder="Your password" minLength={register ? 8 : undefined} />
        {register && <small className="muted">At least 8 characters.</small>}
        <ErrorBanner message={error} />
        <button className="accent" type="submit" disabled={submitting}>
          {submitting ? "Please wait…" : register ? "Create account" : "Log in"}
        </button>
      </form>
      <p className={styles.switch}>{register ? "Already have an account?" : "Don't have an account?"}{" "}
        <Link to={register ? "/login" : "/register"} state={location.state}>{register ? "Log in" : "Sign up"}</Link>
      </p>
      </div>
    </section>
  );
}

export default AuthForm;
