import { redirect } from "@sveltejs/kit";
import {
  handleConfirmSignUp,
  handleForgotPassword,
  handleResetPassword,
  handleSignIn,
  handleSignUp
} from "$lib/server/auth.js";

export function load({ locals }) {
  if (locals.user) {
    throw redirect(303, "/");
  }
}

const handlers = {
  signIn: handleSignIn,
  signUp: handleSignUp,
  confirmSignUp: handleConfirmSignUp,
  forgotPassword: handleForgotPassword,
  resetPassword: handleResetPassword
};

export const actions = {
  default: async (event) => {
    const formData = await event.request.formData();
    const intent = String(formData.get("intent") || "");
    const handler = handlers[intent];

    if (!handler) {
      return {
        signInError: "Unknown form submission."
      };
    }

    return handler(event, formData);
  }
};
