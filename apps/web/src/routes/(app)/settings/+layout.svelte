<script>
  import { page } from "$app/state";

  let { children } = $props();

  const sections = [{ href: "/settings/api-keys", label: "API keys" }];
</script>

<div class="grid gap-10 md:grid-cols-[200px_1fr]">
  <aside class="md:pt-1">
    <p class="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted">Settings</p>
    <nav class="flex flex-col gap-1 text-sm">
      {#each sections as section}
        {@const active = page.url.pathname.startsWith(section.href)}
        <a
          href={section.href}
          class="rounded-md px-3 py-1.5 transition-colors {active
            ? 'bg-accent/10 text-accent'
            : 'text-muted hover:bg-surface hover:text-text'}"
        >
          {section.label}
        </a>
      {/each}
    </nav>
  </aside>

  <div class="min-w-0">
    {@render children()}
  </div>
</div>
