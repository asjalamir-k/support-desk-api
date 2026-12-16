import { createApiClient, ApiRequestError } from "./client.js";

// The one shared client for the whole app.
const api = createApiClient({ baseUrl: import.meta.env.VITE_API_URL });

export { api, ApiRequestError };
