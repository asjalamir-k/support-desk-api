import { useEffect, useState } from "react";
import { api } from "./api/index.js";

// TEMPORARY test panel for the API helper (step 2).
// Step 3 replaces this with real login/signup pages and routing.
const App = () => {
  const [health, setHealth] = useState("Checking…");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("asjal@example.com");
  const [password, setPassword] = useState("supersecret1");
  const [log, setLog] = useState([]);

  const addLog = (line) =>
    setLog((lines) => [
      `${new Date().toLocaleTimeString()}  ${line}`,
      ...lines,
    ]);

  // On page load: the access token is gone (it lived in memory), but the
  // refresh cookie may still be valid, so try to restore the session.
  useEffect(() => {
    api.setOnSessionExpired(() => {
      setUser(null);
      addLog("Session expired → would redirect to login");
    });

    api
      .request("/healthcheck")
      .then((data) => setHealth(`Connected (${data.status})`))
      .catch((err) => setHealth(`Cannot reach the API: ${err.message}`));

    api.refreshAccessToken().then(async (ok) => {
      if (!ok) return addLog("No session to restore");
      setUser(await api.request("/auth/me"));
      addLog("Session restored from refresh cookie");
    });
  }, []);

  const run = async (label, fn) => {
    try {
      const result = await fn();
      addLog(`${label}: OK ${result ?? ""}`);
    } catch (err) {
      addLog(`${label}: ${err.status} ${err.message}`);
    }
  };

  return (
    <main className="container">
      <h1>Support Desk</h1>
      <p className="muted">API: {health}</p>

      <section className="card">
        <h2>API helper test (temporary)</h2>
        <p>
          {user ? (
            <>
              Logged in as <strong>{user.email}</strong> ({user.role})
            </>
          ) : (
            "Not logged in"
          )}
        </p>

        {!user && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              run("Login", async () => {
                setUser(await api.login(email, password));
              });
            }}
          >
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button type="submit">Log in</button>
          </form>
        )}

        {user && (
          <div className="row">
            <button
              onClick={() =>
                run("GET /auth/me", async () => {
                  const me = await api.request("/auth/me");
                  return me.email;
                })
              }
            >
              Who am I?
            </button>
            <button
              className="secondary"
              onClick={() => {
                api.clearAccessToken();
                addLog("Access token forgotten (like after it expires)");
              }}
            >
              Forget access token
            </button>
            <button
              onClick={() =>
                run("3 requests at once", async () => {
                  await Promise.all([
                    api.request("/auth/me"),
                    api.request("/auth/me"),
                    api.request("/auth/me"),
                  ]);
                  return "(check Network tab: only ONE /auth/refresh)";
                })
              }
            >
              Fire 3 requests
            </button>
            <button
              className="secondary"
              onClick={() =>
                run("Logout", async () => {
                  await api.logout();
                  setUser(null);
                })
              }
            >
              Log out
            </button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Log</h2>
        {log.length === 0 && <p className="muted">Nothing yet.</p>}
        <pre className="log">{log.join("\n")}</pre>
      </section>
    </main>
  );
};

export { App };
