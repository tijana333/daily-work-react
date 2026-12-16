import { request } from "./request.js";

function account(response) {
  const user = response.data?.data;
  if (!response.ok || !user?._id || !user.email)
    throw new Error("Session unavailable");
  return { _id: user._id, email: user.email };
}
export async function currentUser() {
  const response = await request("auth/me");
  return response.status === 401 ? null : account(response);
}

export async function signIn(register, credentials) {
  const response = await request(
    register ? "auth/register" : "auth/login",
    "POST",
    credentials,
  );
  const messages = {
    400: "Check your email and password format.",
    401: "The email or password is incorrect.",
    409: "This email is already registered. Try signing in.",
    429: "Too many attempts. Please try again in 15 minutes.",
  };
  if (!response.ok)
    return {
      error:
        messages[response.status] || "Unable to sign in. Try again shortly.",
    };
  const expected = account(response);
  // A successful POST alone does not prove the browser accepted the cookie.
  const user = await currentUser();
  if (user?._id !== expected._id)
    return {
      error:
        (register ? "Account created. " : "") +
        "Could not verify your session. Allow cookies for this site and sign in again.",
    };
  return { user };
}
export async function signOut() {
  const response = await request("auth/logout", "POST", {});
  if (!response.ok || !response.data?.success)
    throw new Error("Sign out failed");
}
