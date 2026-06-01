import { OAuth2Client } from "google-auth-library";

export async function verifyGoogleCredential(credential) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    const error = new Error("Google login is not configured");
    error.statusCode = 500;
    throw error;
  }

  // Local Windows clocks can drift enough for Google ID tokens to fail with
  // "Token used too early". Keep this configurable and intended for dev only.
  const clockSkewSecs = Number(process.env.GOOGLE_CLOCK_SKEW_SECS || 1800);
  if (process.env.NODE_ENV !== "production" && Number.isFinite(clockSkewSecs)) {
    OAuth2Client.CLOCK_SKEW_SECS_ = Math.max(OAuth2Client.CLOCK_SKEW_SECS_, clockSkewSecs);
  }

  const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
  } catch (error) {
    const authError = new Error(
      error.message?.startsWith("Token used too early")
        ? "Google login failed because your computer clock is behind. Turn on automatic date/time sync in Windows, then try again."
        : "Google login failed. Please try again."
    );
    authError.statusCode = 401;
    throw authError;
  }

  const payload = ticket.getPayload();
  if (!payload?.email || !payload?.sub) {
    const error = new Error("Invalid Google account response");
    error.statusCode = 401;
    throw error;
  }

  return {
    googleId: payload.sub,
    email: payload.email,
    name: payload.name || payload.email.split("@")[0],
    avatar: payload.picture || ""
  };
}
