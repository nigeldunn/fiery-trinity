<script>
  let { form } = $props();

  function initialMode(f) {
    if (f?.signUpMessage || f?.confirmError) return "confirm";
    if (f?.forgotPasswordMessage || f?.resetPasswordError) return "reset";
    if (f?.confirmMessage || f?.resetPasswordMessage) return "signIn";
    if (f?.signUpError) return "signUp";
    return "signIn";
  }

  let mode = $state("signIn");

  $effect(() => {
    mode = initialMode(form);
  });

  const tabs = [
    { id: "signIn", label: "Sign in" },
    { id: "signUp", label: "Create account" }
  ];
</script>

<svelte:head>
  <title>Sign in · Fiery Trinity</title>
</svelte:head>

<div class="rounded-2xl border border-border bg-surface/80 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
  {#if mode === "signIn" || mode === "signUp"}
    <div class="mb-6 grid grid-cols-2 rounded-lg border border-border bg-bg p-1 text-sm">
      {#each tabs as tab}
        <button
          type="button"
          onclick={() => (mode = tab.id)}
          class="rounded-md py-1.5 font-medium transition {mode === tab.id
            ? 'bg-accent/15 text-accent'
            : 'text-muted hover:text-text'}"
        >
          {tab.label}
        </button>
      {/each}
    </div>
  {/if}

  {#if mode === "signIn"}
    <header class="mb-6 space-y-1">
      <h1 class="text-xl font-semibold tracking-tight text-text">Sign in</h1>
      <p class="text-sm text-muted">Enter your Fiery Trinity credentials to continue.</p>
    </header>

    {#if form?.confirmMessage}
      <p
        class="mb-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success"
      >
        {form.confirmMessage}
      </p>
    {/if}
    {#if form?.resetPasswordMessage}
      <p
        class="mb-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success"
      >
        {form.resetPasswordMessage}
      </p>
    {/if}
    {#if form?.signInError}
      <p
        class="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
      >
        {form.signInError}
      </p>
    {/if}

    <form method="POST" class="space-y-4">
      <input name="intent" type="hidden" value="signIn" />
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Email</span>
        <input
          name="email"
          type="email"
          autocomplete="username"
          value={form?.email ?? ""}
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </label>
      <label class="block space-y-1.5">
        <span class="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted">
          <span>Password</span>
          <button
            type="button"
            onclick={() => (mode = "forgot")}
            class="text-[10px] normal-case tracking-normal text-accent hover:underline"
          >
            Forgot?
          </button>
        </span>
        <input
          name="password"
          type="password"
          autocomplete="current-password"
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        class="w-full rounded-md bg-accent-strong py-2 text-sm font-medium text-white transition hover:bg-accent"
      >
        Sign in
      </button>
    </form>
  {/if}

  {#if mode === "signUp"}
    <header class="mb-6 space-y-1">
      <h1 class="text-xl font-semibold tracking-tight text-text">Create account</h1>
      <p class="text-sm text-muted">We'll send a verification code to your email.</p>
    </header>

    {#if form?.signUpError}
      <p
        class="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
      >
        {form.signUpError}
      </p>
    {/if}

    <form method="POST" class="space-y-4">
      <input name="intent" type="hidden" value="signUp" />
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Name</span>
        <input
          name="name"
          value={form?.signUpName ?? ""}
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Email</span>
        <input
          name="email"
          type="email"
          autocomplete="email"
          value={form?.signUpEmail ?? ""}
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Password</span>
        <input
          name="password"
          type="password"
          autocomplete="new-password"
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        class="w-full rounded-md bg-accent-strong py-2 text-sm font-medium text-white transition hover:bg-accent"
      >
        Create account
      </button>
    </form>
  {/if}

  {#if mode === "confirm"}
    <header class="mb-6 space-y-1">
      <h1 class="text-xl font-semibold tracking-tight text-text">Verify email</h1>
      <p class="text-sm text-muted">
        Paste the verification code we emailed to complete sign-up.
      </p>
    </header>

    {#if form?.signUpMessage}
      <p
        class="mb-4 rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-sm text-accent"
      >
        {form.signUpMessage}
      </p>
    {/if}
    {#if form?.confirmError}
      <p
        class="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
      >
        {form.confirmError}
      </p>
    {/if}

    <form method="POST" class="space-y-4">
      <input name="intent" type="hidden" value="confirmSignUp" />
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Email</span>
        <input
          name="email"
          type="email"
          value={form?.confirmEmail ?? form?.signUpEmail ?? ""}
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted"
          >Verification code</span
        >
        <input
          name="code"
          inputmode="numeric"
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm tracking-widest text-text focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        class="w-full rounded-md bg-accent-strong py-2 text-sm font-medium text-white transition hover:bg-accent"
      >
        Verify
      </button>
      <button
        type="button"
        onclick={() => (mode = "signIn")}
        class="w-full text-center text-xs text-muted hover:text-text"
      >
        Back to sign in
      </button>
    </form>
  {/if}

  {#if mode === "forgot"}
    <header class="mb-6 space-y-1">
      <h1 class="text-xl font-semibold tracking-tight text-text">Forgot password</h1>
      <p class="text-sm text-muted">We'll send a reset code to your email.</p>
    </header>

    {#if form?.forgotPasswordError}
      <p
        class="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
      >
        {form.forgotPasswordError}
      </p>
    {/if}

    <form method="POST" class="space-y-4">
      <input name="intent" type="hidden" value="forgotPassword" />
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Email</span>
        <input
          name="email"
          type="email"
          value={form?.forgotPasswordEmail ?? ""}
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        class="w-full rounded-md bg-accent-strong py-2 text-sm font-medium text-white transition hover:bg-accent"
      >
        Send reset code
      </button>
      <button
        type="button"
        onclick={() => (mode = "signIn")}
        class="w-full text-center text-xs text-muted hover:text-text"
      >
        Back to sign in
      </button>
    </form>
  {/if}

  {#if mode === "reset"}
    <header class="mb-6 space-y-1">
      <h1 class="text-xl font-semibold tracking-tight text-text">Reset password</h1>
      <p class="text-sm text-muted">
        Enter the reset code from your email and choose a new password.
      </p>
    </header>

    {#if form?.forgotPasswordMessage}
      <p
        class="mb-4 rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-sm text-accent"
      >
        {form.forgotPasswordMessage}
      </p>
    {/if}
    {#if form?.resetPasswordError}
      <p
        class="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
      >
        {form.resetPasswordError}
      </p>
    {/if}

    <form method="POST" class="space-y-4">
      <input name="intent" type="hidden" value="resetPassword" />
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted">Email</span>
        <input
          name="email"
          type="email"
          value={form?.resetPasswordEmail ?? form?.forgotPasswordEmail ?? ""}
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted"
          >Reset code</span
        >
        <input
          name="code"
          inputmode="numeric"
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm tracking-widest text-text focus:border-accent focus:outline-none"
        />
      </label>
      <label class="block space-y-1.5">
        <span class="text-xs font-medium uppercase tracking-wider text-muted"
          >New password</span
        >
        <input
          name="password"
          type="password"
          autocomplete="new-password"
          required
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        class="w-full rounded-md bg-accent-strong py-2 text-sm font-medium text-white transition hover:bg-accent"
      >
        Update password
      </button>
      <button
        type="button"
        onclick={() => (mode = "signIn")}
        class="w-full text-center text-xs text-muted hover:text-text"
      >
        Back to sign in
      </button>
    </form>
  {/if}
</div>

<p class="mt-6 text-center text-xs text-muted">
  Server-mediated Cognito authentication. Sessions are stored as httpOnly cookies.
</p>
