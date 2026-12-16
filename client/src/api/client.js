// One place that talks to the backend. Every page uses this instead of fetch.
// - Keeps the access token in memory (not localStorage: XSS could read that).
// - Sends cookies (credentials: "include") so the refresh cookie reaches /auth.
// - On a 401, refreshes the access token ONCE and retries the request once.

class ApiRequestError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.errors = errors;
  }
}

// A 401 from these means "wrong credentials / no session", not "token expired",
// so they must never trigger a refresh.
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/signup",
  "/auth/refresh",
  "/auth/logout",
];

const createApiClient = ({
  baseUrl,
  fetchImpl = (...args) => fetch(...args),
}) => {
  let accessToken = null;
  let refreshPromise = null;
  let onSessionExpired = () => {};

  const send = async (path, { method = "GET", body } = {}) => {
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    const res = await fetchImpl(baseUrl + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "include",
    });
    const payload = await res.json().catch(() => null);

    return { res, payload };
  };

  // Single in-flight refresh: if 3 requests fail at once, they all wait for
  // the SAME refresh call. Two parallel refreshes would send the same refresh
  // token twice, and the backend would treat that as token theft.
  const refreshAccessToken = () => {
    if (!refreshPromise) {
      refreshPromise = send("/auth/refresh", { method: "POST" })
        .then(({ res, payload }) => {
          accessToken = res.ok ? payload.data.accessToken : null;
          return res.ok;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }
    return refreshPromise;
  };

  const request = async (path, options = {}) => {
    let { res, payload } = await send(path, options);

    if (res.status === 401 && !NO_REFRESH_PATHS.includes(path)) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        onSessionExpired();
        throw new ApiRequestError(
          401,
          "Your session has expired, please log in again"
        );
      }
      ({ res, payload } = await send(path, options));
    }

    if (!res.ok || !payload?.success) {
      throw new ApiRequestError(
        res.status,
        payload?.message ?? `Request failed (${res.status})`,
        payload?.errors ?? []
      );
    }

    return payload.data;
  };

  const login = async (email, password) => {
    const data = await request("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    accessToken = data.accessToken;
    return data.user;
  };

  const logout = async () => {
    try {
      await request("/auth/logout", { method: "POST" });
    } finally {
      accessToken = null;
    }
  };

  return {
    request,
    login,
    logout,
    refreshAccessToken,
    clearAccessToken: () => {
      accessToken = null;
    },
    setOnSessionExpired: (callback) => {
      onSessionExpired = callback;
    },
  };
};

export { createApiClient, ApiRequestError };
