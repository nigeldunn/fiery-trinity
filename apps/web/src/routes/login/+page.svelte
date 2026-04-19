<script lang="ts">
  export let form;
</script>

<svelte:head>
  <title>Login | Fiery Trinity</title>
  <meta
    name="description"
    content="Custom Fiery Trinity login and account recovery screens backed by Cognito."
  />
</svelte:head>

<section class="shell">
  <div class="grid">
    <article class="panel hero">
      <p class="eyebrow">Fiery Trinity</p>
      <h1>Own the user experience. Keep the auth boundary sane.</h1>
      <p class="lede">
        This login is first-party UI. Cognito is only the identity provider behind it.
      </p>
    </article>

    <div class="stack">
      <article class="panel">
        <p class="eyebrow">Sign In</p>
        {#if form?.signInError}
          <p class="message error">{form.signInError}</p>
        {/if}
        <form method="POST">
          <input name="intent" type="hidden" value="signIn" />
          <label>
            <span>Email</span>
            <input name="email" type="email" value={form?.email ?? ""} />
          </label>
          <label>
            <span>Password</span>
            <input name="password" type="password" />
          </label>
          <button type="submit">Sign in</button>
        </form>
      </article>

      <article class="panel">
        <p class="eyebrow">Create Account</p>
        {#if form?.signUpError}
          <p class="message error">{form.signUpError}</p>
        {/if}
        {#if form?.signUpMessage}
          <p class="message success">{form.signUpMessage}</p>
        {/if}
        <form method="POST">
          <input name="intent" type="hidden" value="signUp" />
          <label>
            <span>Name</span>
            <input name="name" value={form?.signUpName ?? ""} />
          </label>
          <label>
            <span>Email</span>
            <input name="email" type="email" value={form?.signUpEmail ?? ""} />
          </label>
          <label>
            <span>Password</span>
            <input name="password" type="password" />
          </label>
          <button type="submit">Create account</button>
        </form>
      </article>

      <article class="panel two-up">
        <div>
          <p class="eyebrow">Verify Email</p>
          {#if form?.confirmError}
            <p class="message error">{form.confirmError}</p>
          {/if}
          {#if form?.confirmMessage}
            <p class="message success">{form.confirmMessage}</p>
          {/if}
          <form method="POST">
            <input name="intent" type="hidden" value="confirmSignUp" />
            <label>
              <span>Email</span>
              <input name="email" type="email" value={form?.confirmEmail ?? form?.signUpEmail ?? ""} />
            </label>
            <label>
              <span>Verification code</span>
              <input name="code" />
            </label>
            <button type="submit">Verify account</button>
          </form>
        </div>

        <div>
          <p class="eyebrow">Reset Password</p>
          {#if form?.forgotPasswordError}
            <p class="message error">{form.forgotPasswordError}</p>
          {/if}
          {#if form?.forgotPasswordMessage}
            <p class="message success">{form.forgotPasswordMessage}</p>
          {/if}
          {#if form?.resetPasswordError}
            <p class="message error">{form.resetPasswordError}</p>
          {/if}
          {#if form?.resetPasswordMessage}
            <p class="message success">{form.resetPasswordMessage}</p>
          {/if}
          <form method="POST">
            <input name="intent" type="hidden" value="forgotPassword" />
            <label>
              <span>Email</span>
              <input name="email" type="email" value={form?.forgotPasswordEmail ?? ""} />
            </label>
            <button type="submit">Send reset code</button>
          </form>
          <form method="POST">
            <input name="intent" type="hidden" value="resetPassword" />
            <label>
              <span>Email</span>
              <input name="email" type="email" value={form?.resetPasswordEmail ?? form?.forgotPasswordEmail ?? ""} />
            </label>
            <label>
              <span>Reset code</span>
              <input name="code" />
            </label>
            <label>
              <span>New password</span>
              <input name="password" type="password" />
            </label>
            <button type="submit">Update password</button>
          </form>
        </div>
      </article>
    </div>
  </div>
</section>

<style>
  :global(body) {
    margin: 0;
    min-height: 100vh;
    background:
      radial-gradient(circle at top, rgba(255, 196, 120, 0.45), transparent 30%),
      linear-gradient(160deg, #120f17 0%, #1d1b2c 45%, #0c2235 100%);
    color: #f4efe8;
    font-family: "Space Grotesk", "Avenir Next", sans-serif;
  }

  .shell {
    padding: 2rem;
  }

  .grid {
    display: grid;
    gap: 1.25rem;
    grid-template-columns: 1.1fr 1fr;
    align-items: start;
  }

  .stack {
    display: grid;
    gap: 1.25rem;
  }

  .panel {
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 1.5rem;
    padding: 1.5rem;
    background: rgba(10, 13, 20, 0.62);
    backdrop-filter: blur(14px);
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
  }

  .hero {
    min-height: calc(100vh - 4rem);
  }

  .eyebrow {
    margin: 0 0 0.5rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #f7be6f;
    font-size: 0.78rem;
  }

  h1 {
    margin: 0;
    font-size: clamp(2.4rem, 8vw, 5rem);
    line-height: 0.95;
  }

  .lede,
  .message {
    line-height: 1.6;
  }

  form {
    display: grid;
    gap: 0.75rem;
  }

  .two-up {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  label span {
    display: block;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(244, 239, 232, 0.62);
  }

  input,
  button {
    font: inherit;
  }

  input {
    margin-top: 0.4rem;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 0.75rem;
    padding: 0.75rem 0.85rem;
    color: inherit;
    background: rgba(5, 7, 12, 0.45);
  }

  button {
    border: 0;
    border-radius: 999px;
    padding: 0.8rem 1.1rem;
    background: #f7be6f;
    color: #1d1b2c;
    font-weight: 700;
    cursor: pointer;
  }

  .success {
    color: #9be7a7;
  }

  .error {
    color: #ff9d7d;
  }

  @media (max-width: 60rem) {
    .grid,
    .two-up {
      grid-template-columns: 1fr;
    }

    .hero {
      min-height: auto;
    }
  }
</style>
