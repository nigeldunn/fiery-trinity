<script lang="ts">
  import { PUBLIC_API_BASE_URL } from "$env/static/public";
  import { onMount } from "svelte";
  import { loadGreeting, resolveApiBaseUrl } from "$lib/greeting.js";

  let greeting = "Loading greeting...";
  let errorMessage = "";
  let isLoading = true;

  onMount(async () => {
    try {
      greeting = await loadGreeting(fetch, PUBLIC_API_BASE_URL);
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : "Unknown error";
    } finally {
      isLoading = false;
    }
  });

  const apiBaseUrl = resolveApiBaseUrl(PUBLIC_API_BASE_URL);
</script>

<svelte:head>
  <title>Fiery Trinity</title>
  <meta
    name="description"
    content="Hello-world SvelteKit SPA wired to a Lambda-backed greeting API."
  />
</svelte:head>

<section class="shell">
  <div class="panel">
    <p class="eyebrow">Fiery Trinity</p>
    <h1>Static SvelteKit SPA</h1>
    <p class="lede">
      This page is intended for S3 and CloudFront hosting and fetches its greeting from the API
      server at runtime.
    </p>

    <div class="status">
      <span>API base URL</span>
      <code>{apiBaseUrl}</code>
    </div>

    {#if isLoading}
      <p class="message">Loading greeting...</p>
    {:else if errorMessage}
      <p class="message error">Unable to load greeting: {errorMessage}</p>
    {:else}
      <p class="message">{greeting}</p>
    {/if}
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
    width: min(42rem, 100%);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 1.5rem;
    padding: 2rem;
    background: rgba(10, 13, 20, 0.62);
    backdrop-filter: blur(14px);
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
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
    font-size: clamp(2.2rem, 8vw, 4.4rem);
    line-height: 0.95;
  }

  .lede {
    margin: 1.25rem 0 0;
    max-width: 34rem;
    color: rgba(244, 239, 232, 0.8);
    line-height: 1.6;
  }

  .status {
    display: grid;
    gap: 0.4rem;
    margin-top: 1.75rem;
    padding: 1rem 1.1rem;
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.06);
  }

  .status span {
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(244, 239, 232, 0.62);
  }

  code {
    word-break: break-all;
    color: #c6f0ff;
  }

  .message {
    margin: 1.75rem 0 0;
    font-size: 1.4rem;
    font-weight: 600;
  }

  .error {
    color: #ff9d7d;
  }
</style>
