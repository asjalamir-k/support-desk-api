import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

// Step 1 only proves the frontend can reach the API (CORS works).
// Real pages, login and the API helper come in the next steps.
const App = () => {
  const [health, setHealth] = useState({ state: "loading" });

  useEffect(() => {
    fetch(`${API_URL}/healthcheck`)
      .then((res) => res.json())
      .then((body) => setHealth({ state: "ok", body }))
      .catch((err) => setHealth({ state: "error", message: err.message }));
  }, []);

  return (
    <main className="container">
      <h1>Support Desk</h1>

      <section className="card">
        <h2>API connection</h2>
        <p className="muted">{API_URL}/healthcheck</p>

        {health.state === "loading" && <p>Checking…</p>}

        {health.state === "ok" && (
          <p className="ok">
            Connected: {health.body.message} (status {health.body.data?.status})
          </p>
        )}

        {health.state === "error" && (
          <p className="error">
            Cannot reach the API: {health.message}. Is the backend running (npm
            run dev in the project root)?
          </p>
        )}
      </section>
    </main>
  );
};

export { App };
