<script lang="ts">
  export let data;
  export let form;
</script>

<svelte:head>
  <title>Fiery Trinity</title>
  <meta
    name="description"
    content="Server-backed Fiery Trinity app with custom auth, internal users, and API key management."
  />
</svelte:head>

<section class="shell">
  <div class="panel">
    <div class="hero">
      <div>
        <p class="eyebrow">Fiery Trinity</p>
        <h1>Product-authenticated control plane</h1>
      </div>
      <form method="POST" action="/logout">
        <button class="logout" type="submit">Sign out</button>
      </form>
    </div>

    <p class="lede">
      Signed in as <strong>{data.user.displayName}</strong>. Browser auth terminates at the web
      app, which calls the API server through a first-party trust path.
    </p>

    <div class="status-grid">
      <div class="status">
        <span>Internal user</span>
        <code>{data.user.id}</code>
      </div>
      <div class="status">
        <span>Email</span>
        <code>{data.user.email}</code>
      </div>
      <div class="status">
        <span>Greeting</span>
        <strong>{data.greeting}</strong>
      </div>
    </div>

    <section class="keys">
      <div class="keys-header">
        <div>
          <p class="eyebrow">Programmatic Access</p>
          <h2>API keys</h2>
        </div>
      </div>

      {#if form?.apiKeyError}
        <p class="message error">{form.apiKeyError}</p>
      {/if}

      {#if form?.apiKeyMessage}
        <p class="message success">{form.apiKeyMessage}</p>
      {/if}

      {#if form?.apiKeyCreated}
        <div class="secret">
          <span>Copy this key now. It is only shown once.</span>
          <code>{form.apiKeyCreated}</code>
        </div>
      {/if}

      <form class="create-key" method="POST">
        <input name="intent" type="hidden" value="createApiKey" />
        <label>
          <span>Key name</span>
          <input name="name" placeholder="Nigel's MCP install" />
        </label>
        <button type="submit">Create API key</button>
      </form>

      <div class="key-list">
        {#if data.apiKeys.length === 0}
          <p class="muted">No API keys created yet.</p>
        {:else}
          {#each data.apiKeys as apiKey}
            <form class="key-card" method="POST">
              <input name="intent" type="hidden" value="revokeApiKey" />
              <input type="hidden" name="apiKeyId" value={apiKey.id} />
              <div>
                <strong>{apiKey.name}</strong>
                <p><code>{apiKey.keyPrefix}</code></p>
                <p class="muted">Scopes: {apiKey.scopes.join(", ") || "none"}</p>
              </div>
              <div class="key-meta">
                <span>Created {new Date(apiKey.createdAt).toLocaleString()}</span>
                {#if apiKey.lastUsedAt}
                  <span>Last used {new Date(apiKey.lastUsedAt).toLocaleString()}</span>
                {/if}
                {#if apiKey.revokedAt}
                  <span class="revoked">Revoked</span>
                {:else}
                  <button type="submit">Revoke</button>
                {/if}
              </div>
            </form>
          {/each}
        {/if}
      </div>
    </section>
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
    display: grid;
    min-height: 100vh;
    place-items: center;
    padding: 2rem;
  }

  .panel {
    width: min(64rem, 100%);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 1.5rem;
    padding: 2rem;
    background: rgba(10, 13, 20, 0.62);
    backdrop-filter: blur(14px);
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
  }

  .hero,
  .keys-header,
  .key-card,
  .key-meta {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
  }

  .hero,
  .keys-header {
    align-items: center;
  }

  .eyebrow {
    margin: 0 0 0.5rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #f7be6f;
    font-size: 0.78rem;
  }

  h1,
  h2 {
    margin: 0;
    line-height: 0.95;
  }

  h1 {
    font-size: clamp(2.5rem, 8vw, 4.8rem);
  }

  h2 {
    font-size: 1.6rem;
  }

  .lede,
  .message,
  .muted {
    line-height: 1.6;
  }

  .status-grid,
  .key-list {
    display: grid;
    gap: 1rem;
  }

  .status-grid {
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    margin-top: 1.75rem;
  }

  .status,
  .key-card,
  .secret,
  .create-key {
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.06);
  }

  .status,
  .secret,
  .create-key {
    padding: 1rem 1.1rem;
  }

  .status span,
  .secret span,
  label span {
    display: block;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(244, 239, 232, 0.62);
  }

  .keys {
    margin-top: 2rem;
  }

  .secret,
  .create-key {
    margin-top: 1rem;
  }

  .create-key {
    display: grid;
    gap: 0.75rem;
  }

  input,
  button {
    font: inherit;
  }

  input {
    width: 100%;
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

  .key-card {
    align-items: flex-start;
    padding: 1rem 1.1rem;
  }

  .key-meta {
    flex-direction: column;
    align-items: flex-end;
    font-size: 0.9rem;
    color: rgba(244, 239, 232, 0.7);
  }

  .logout {
    background: rgba(255, 255, 255, 0.12);
    color: #f4efe8;
  }

  code {
    word-break: break-all;
    color: #c6f0ff;
  }

  .success {
    color: #9be7a7;
  }

  .error,
  .revoked {
    color: #ff9d7d;
  }

  @media (max-width: 40rem) {
    .hero,
    .keys-header,
    .key-card {
      flex-direction: column;
    }

    .key-meta {
      align-items: flex-start;
    }
  }
</style>
