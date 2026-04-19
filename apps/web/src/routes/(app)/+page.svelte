<script>
  let { data } = $props();

  const firstName = $derived(data.user.displayName?.split(" ")[0] ?? "there");
</script>

<svelte:head>
  <title>Overview · Fiery Trinity</title>
</svelte:head>

<section class="space-y-10">
  <header class="space-y-3">
    <p class="text-xs font-medium uppercase tracking-[0.18em] text-accent">Overview</p>
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
      Welcome back, {firstName}.
    </h1>
    <p class="max-w-2xl text-sm text-muted">
      Your browser session terminates at the SvelteKit runtime, which calls the API server
      through a trusted first-party path. Programmatic clients authenticate with user-owned
      API keys.
    </p>
  </header>

  <div class="grid gap-4 md:grid-cols-3">
    <article
      class="relative overflow-hidden rounded-xl border border-border bg-surface p-5"
    >
      <p class="text-xs uppercase tracking-wider text-muted">Internal user</p>
      <p class="mt-3 break-all font-mono text-sm text-text">{data.user.id}</p>
      <span
        class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent"
      ></span>
    </article>

    <article
      class="relative overflow-hidden rounded-xl border border-border bg-surface p-5"
    >
      <p class="text-xs uppercase tracking-wider text-muted">Email</p>
      <p class="mt-3 break-all font-mono text-sm text-text">{data.user.email}</p>
      <span
        class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent"
      ></span>
    </article>

    <article
      class="relative overflow-hidden rounded-xl border border-border bg-surface p-5"
    >
      <p class="text-xs uppercase tracking-wider text-muted">Display name</p>
      <p class="mt-3 text-sm text-text">{data.user.displayName}</p>
      <span
        class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent"
      ></span>
    </article>
  </div>

  <section
    class="relative overflow-hidden rounded-2xl border border-border bg-surface-2 p-6 sm:p-8"
  >
    <div
      class="absolute -right-24 -top-24 size-64 rounded-full bg-accent/10 blur-3xl"
      aria-hidden="true"
    ></div>

    <div class="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div class="space-y-2">
        <p class="text-xs font-medium uppercase tracking-[0.18em] text-accent">
          Greeting API
        </p>
        <h2 class="font-mono text-lg text-text">GET /greeting</h2>
        <p class="text-sm text-muted">Routed through the web runtime to the internal API.</p>
      </div>

      <div
        class="rounded-xl border border-accent/30 bg-accent/5 px-5 py-4 font-mono text-lg text-text sm:text-xl"
      >
        {data.greeting ?? "—"}
      </div>
    </div>
  </section>

  <section class="grid gap-4 md:grid-cols-2">
    <a
      href="/settings/api-keys"
      class="group rounded-xl border border-border bg-surface p-5 transition hover:border-accent/50"
    >
      <p class="text-xs uppercase tracking-wider text-muted">Programmatic access</p>
      <h3 class="mt-2 text-lg font-medium text-text">Manage API keys →</h3>
      <p class="mt-2 text-sm text-muted">
        Issue and revoke user-scoped keys for MCP clients and automation.
      </p>
    </a>

    <div class="rounded-xl border border-dashed border-border bg-surface/50 p-5">
      <p class="text-xs uppercase tracking-wider text-muted">Coming soon</p>
      <h3 class="mt-2 text-lg font-medium text-text">Activity &amp; audit</h3>
      <p class="mt-2 text-sm text-muted">
        Visibility into recent session activity, key use, and auth events.
      </p>
    </div>
  </section>
</section>
