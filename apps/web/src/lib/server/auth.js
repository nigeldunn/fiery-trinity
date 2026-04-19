import { fail, redirect } from "@sveltejs/kit";
import { SESSION_COOKIE } from "../../hooks.server.js";
import {
  createWebSession,
  getAuthStoreInfo,
  resolveOrCreateUserFromIdentity,
  revokeWebSession
} from "@fiery-trinity/auth/store";
import {
  confirmForgotPassword,
  confirmSignUp,
  forgotPassword,
  signInWithPassword,
  signUpWithPassword
} from "@fiery-trinity/auth/cognito";

const DEFAULT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function cookieOptions() {
  return {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: DEFAULT_COOKIE_MAX_AGE_SECONDS
  };
}

function getClientAddress(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || null;
}

export async function getServerAuthInfo() {
  return getAuthStoreInfo();
}

export function requireUser(locals) {
  if (!locals.user) {
    throw redirect(303, "/login");
  }

  return locals.user;
}

function setSessionCookie(cookies, token) {
  cookies.set(SESSION_COOKIE, token, cookieOptions());
}

function clearSessionCookie(cookies) {
  cookies.delete(SESSION_COOKIE, { path: "/" });
}

export async function handleSignIn({ request, cookies }, formData = null) {
  formData ||= await request.formData();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return fail(400, {
      signInError: "Email and password are required.",
      email
    });
  }

  try {
    const result = await signInWithPassword({ email, password });
    const user = await resolveOrCreateUserFromIdentity({
      providerType: "cognito",
      providerSubject: result.claims.sub,
      email: result.claims.email || email,
      displayName: result.claims.name || result.claims.email || email,
      providerUsername: result.claims["cognito:username"] || email
    });
    const session = await createWebSession({
      userId: user.id,
      ipAddress: getClientAddress(request),
      userAgent: request.headers.get("user-agent")
    });

    setSessionCookie(cookies, session.token);
  } catch (error) {
    return fail(400, {
      signInError: error instanceof Error ? error.message : "Unable to sign in.",
      email
    });
  }

  throw redirect(303, "/");
}

export async function handleSignUp({ request }, formData = null) {
  formData ||= await request.formData();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const name = String(formData.get("name") || "").trim();

  if (!email || !password || !name) {
    return fail(400, {
      signUpError: "Name, email, and password are required.",
      signUpEmail: email,
      signUpName: name
    });
  }

  try {
    await signUpWithPassword({ email, password, name });
    return {
      signUpMessage: "Account created. Enter the verification code to continue.",
      signUpEmail: email
    };
  } catch (error) {
    return fail(400, {
      signUpError: error instanceof Error ? error.message : "Unable to sign up.",
      signUpEmail: email,
      signUpName: name
    });
  }
}

export async function handleConfirmSignUp({ request }, formData = null) {
  formData ||= await request.formData();
  const email = String(formData.get("email") || "").trim();
  const code = String(formData.get("code") || "").trim();

  if (!email || !code) {
    return fail(400, {
      confirmError: "Email and verification code are required.",
      confirmEmail: email
    });
  }

  try {
    await confirmSignUp({ email, code });
    return {
      confirmMessage: "Verification complete. You can sign in now.",
      confirmEmail: email
    };
  } catch (error) {
    return fail(400, {
      confirmError: error instanceof Error ? error.message : "Unable to verify account.",
      confirmEmail: email
    });
  }
}

export async function handleForgotPassword({ request }, formData = null) {
  formData ||= await request.formData();
  const email = String(formData.get("email") || "").trim();

  if (!email) {
    return fail(400, {
      forgotPasswordError: "Email is required.",
      forgotPasswordEmail: email
    });
  }

  try {
    await forgotPassword({ email });
    return {
      forgotPasswordMessage: "Password reset code sent.",
      forgotPasswordEmail: email
    };
  } catch (error) {
    return fail(400, {
      forgotPasswordError: error instanceof Error ? error.message : "Unable to start password reset.",
      forgotPasswordEmail: email
    });
  }
}

export async function handleResetPassword({ request }, formData = null) {
  formData ||= await request.formData();
  const email = String(formData.get("email") || "").trim();
  const code = String(formData.get("code") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !code || !password) {
    return fail(400, {
      resetPasswordError: "Email, reset code, and new password are required.",
      resetPasswordEmail: email
    });
  }

  try {
    await confirmForgotPassword({ email, code, password });
    return {
      resetPasswordMessage: "Password updated. You can sign in now.",
      resetPasswordEmail: email
    };
  } catch (error) {
    return fail(400, {
      resetPasswordError: error instanceof Error ? error.message : "Unable to reset password.",
      resetPasswordEmail: email
    });
  }
}

export async function handleLogout({ cookies }) {
  const token = cookies.get(SESSION_COOKIE);

  if (token) {
    await revokeWebSession(token);
  }

  clearSessionCookie(cookies);
  throw redirect(303, "/login");
}
