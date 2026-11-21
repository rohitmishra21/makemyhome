import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/**
 * Single RTK Query API slice. Feature modules add their endpoints with
 * `api.injectEndpoints(...)` inside their own folder (src/features/<feature>).
 * Tag types follow API Design §15 (cache invalidation map).
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: [
    "Project",
    "Members",
    "Invitations",
    "Dashboard",
    "Timeline",
    "Expenses",
    "Materials",
    "Progress",
    "DailyUpdates",
    "Professionals",
    "Designs",
    "Files",
    "Trash",
  ],
  endpoints: () => ({}),
});
