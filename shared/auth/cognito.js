import { verifyCognitoIdToken } from "./jwt.js";

function trim(input) {
  return typeof input === "string" ? input.trim() : "";
}

function getCognitoConfig() {
  const issuer = trim(process.env.COGNITO_ISSUER || process.env.PUBLIC_OIDC_ISSUER);
  const clientId = trim(process.env.COGNITO_CLIENT_ID || process.env.PUBLIC_OIDC_CLIENT_ID);

  if (!issuer) {
    throw new Error("Missing COGNITO_ISSUER");
  }

  if (!clientId) {
    throw new Error("Missing COGNITO_CLIENT_ID");
  }

  const issuerUrl = new URL(issuer);
  const region = issuerUrl.hostname.split(".")[1];

  if (!region) {
    throw new Error("Unable to derive Cognito region from issuer");
  }

  return {
    issuer,
    clientId,
    endpoint: `https://cognito-idp.${region}.amazonaws.com/`
  };
}

async function callCognito(target, payload) {
  const config = getCognitoConfig();
  const response = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/x-amz-json-1.1",
      "x-amz-target": `AWSCognitoIdentityProviderService.${target}`
    },
    body: JSON.stringify({
      ClientId: config.clientId,
      ...payload
    })
  });
  const data = await response.json();

  if (!response.ok) {
    const message = data.message || data.__type || "Cognito request failed";
    throw new Error(message.replace(/^.*#/, ""));
  }

  return data;
}

export async function signInWithPassword({ email, password }) {
  const config = getCognitoConfig();
  const data = await callCognito("InitiateAuth", {
    AuthFlow: "USER_PASSWORD_AUTH",
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password
    }
  });

  if (data.ChallengeName) {
    throw new Error(`Unsupported Cognito challenge: ${data.ChallengeName}`);
  }

  const idToken = data.AuthenticationResult?.IdToken;

  if (!idToken) {
    throw new Error("Cognito did not return an ID token");
  }

  const claims = await verifyCognitoIdToken(idToken, {
    issuer: config.issuer,
    clientId: config.clientId
  });

  return {
    tokens: data.AuthenticationResult,
    claims
  };
}

export async function signUpWithPassword({ email, password, name }) {
  return callCognito("SignUp", {
    Username: email,
    Password: password,
    UserAttributes: [
      { Name: "email", Value: email },
      ...(name?.trim() ? [{ Name: "name", Value: name.trim() }] : [])
    ]
  });
}

export async function confirmSignUp({ email, code }) {
  return callCognito("ConfirmSignUp", {
    Username: email,
    ConfirmationCode: code
  });
}

export async function forgotPassword({ email }) {
  return callCognito("ForgotPassword", {
    Username: email
  });
}

export async function confirmForgotPassword({ email, code, password }) {
  return callCognito("ConfirmForgotPassword", {
    Username: email,
    ConfirmationCode: code,
    Password: password
  });
}
