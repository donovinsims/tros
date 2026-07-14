// ============================================================================
// AUTH INTEGRATION SEAM — the ONLY place auth credentials live.
// Replace placeholders with real values (Google Cloud Console → OAuth client IDs).
// While placeholders are present, Google Sign-In completes with a clearly
// labeled TEST identity so flows stay testable end-to-end.
// Real path: expo-auth-session Google provider (Expo Go compatible).
// A future real backend will verify tokens server-side (JWT playbook applies there).
// ============================================================================
export const GOOGLE_OAUTH_CLIENT_ID = 'GOOGLE_OAUTH_CLIENT_ID_PLACEHOLDER';
export const GOOGLE_OAUTH_IOS_CLIENT_ID = 'GOOGLE_OAUTH_IOS_CLIENT_ID_PLACEHOLDER';

export const GOOGLE_AUTH_CONFIGURED = !GOOGLE_OAUTH_CLIENT_ID.includes('PLACEHOLDER');
