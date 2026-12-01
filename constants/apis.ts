export const APIS = {
  server: {
    health: "/health",
    users: "/api/v1/users",
    organisations: "/api/v1/organisations",
  },
  // Add Zoho endpoint keys here when the integration is implemented.
  zoho: {},
} as const;
