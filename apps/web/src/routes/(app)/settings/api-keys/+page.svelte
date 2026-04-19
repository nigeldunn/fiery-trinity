<script>
  let { data, form } = $props();

  function formatDate(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  async function copySecret(secret) {
    try {
      await navigator.clipboard?.writeText(secret);
    } catch {
      // noop — clipboard unavailable
    }
  }
</script>

<svelte:head>
  <title>API keys · Fiery Trinity</title>
</svelte:head>

<section class="space-y-8">
  <header class="flex flex-col gap-2">
    <h1 class="text-2xl font-semibold tracking-tight">API keys</h1>
    <p class="max-w-2xl text-sm text-muted">
      User-scoped credentials for programmatic API access. Use these to authenticate MCP
      clients and other automation against <code class="text-text">/greeting</code> and future
      endpoints.
    </p>
  </header>

  {#if form?.apiKeyCreated}
    <div
      class="relative overflow-hidden rounded-xl border border-accent/40 bg-accent/5 p-5"
    >
      <p class="text-xs font-medium uppercase tracking-wider text-accent">
        Copy this key now — it is only shown once
      </p>
      <div class="mt-3 flex items-center gap-2">
        <code
          class="flex-1 overflow-x-auto whitespace-nowrap rounded-md border border-border bg-bg px-3 py-2 text-sm text-text"
        >
          {form.apiKeyCreated}
        </code>
        <button
          type="button"
          onclick={() => copySecret(form.apiKeyCreated)}
          class="rounded-md border border-border-strong bg-surface px-3 py-2 text-xs text-text transition hover:border-accent/50 hover:text-accent"
        >
          Copy
        </button>
      </div>
    </div>
  {/if}

  {#if form?.apiKeyMessage && !form?.apiKeyCreated}
    <p
      class="rounded-md border border-success/30 bg-success/5 px-4 py-2 text-sm text-success"
    >
      {form.apiKeyMessage}
    </p>
  {/if}

  {#if form?.apiKeyError}
    <p class="rounded-md border border-danger/30 bg-danger/5 px-4 py-2 text-sm text-danger">
      {form.apiKeyError}
    </p>
  {/if}

  <div class="rounded-xl border border-border bg-surface p-5">
    <div class="flex flex-col gap-2">
      <h2 class="text-sm font-medium text-text">Create a new key</h2>
      <p class="text-xs text-muted">
        Give the key a recognizable name — it will be scoped to <code
          class="text-text">mcp:connect</code
        >.
      </p>
    </div>

    <form
      method="POST"
      class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-2"
    >
      <input name="intent" type="hidden" value="createApiKey" />
      <label class="flex-1">
        <span class="sr-only">Key name</span>
        <input
          name="name"
          placeholder="e.g. Nigel's MCP install"
          class="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        class="rounded-md bg-accent-strong px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-accent"
      >
        Create key
      </button>
    </form>
  </div>

  <div class="overflow-hidden rounded-xl border border-border bg-surface">
    <div class="flex items-center justify-between border-b border-border px-5 py-3">
      <h2 class="text-sm font-medium text-text">Existing keys</h2>
      <span class="text-xs text-muted">{data.apiKeys.length} total</span>
    </div>

    {#if data.apiKeys.length === 0}
      <p class="px-5 py-10 text-center text-sm text-muted">
        No API keys created yet.
      </p>
    {:else}
      <div class="divide-y divide-border">
        {#each data.apiKeys as key}
          <article
            class="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="min-w-0 space-y-1">
              <div class="flex items-center gap-2">
                <h3 class="truncate text-sm font-medium text-text">{key.name}</h3>
                {#if key.revokedAt}
                  <span
                    class="rounded-full border border-danger/40 bg-danger/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-danger"
                  >
                    Revoked
                  </span>
                {:else}
                  <span
                    class="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent"
                  >
                    Active
                  </span>
                {/if}
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                <code class="font-mono text-text">{key.keyPrefix}…</code>
                <span>scopes: {key.scopes.join(", ") || "—"}</span>
                <span>created {formatDate(key.createdAt)}</span>
                <span>last used {formatDate(key.lastUsedAt)}</span>
              </div>
            </div>

            {#if !key.revokedAt}
              <form method="POST">
                <input name="intent" type="hidden" value="revokeApiKey" />
                <input name="apiKeyId" type="hidden" value={key.id} />
                <button
                  type="submit"
                  class="rounded-md border border-border px-3 py-1.5 text-xs text-muted transition hover:border-danger/50 hover:text-danger"
                >
                  Revoke
                </button>
              </form>
            {/if}
          </article>
        {/each}
      </div>
    {/if}
  </div>
</section>
