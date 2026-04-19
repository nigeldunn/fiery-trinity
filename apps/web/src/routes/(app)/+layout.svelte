<script>
  import { page } from "$app/state";

  let { data, children } = $props();

  const navLinks = [
    { href: "/", label: "Overview" },
    { href: "/settings/api-keys", label: "Settings" }
  ];

  function isActive(href) {
    if (href === "/") return page.url.pathname === "/";
    return page.url.pathname.startsWith(href);
  }
</script>

<div class="min-h-screen flex flex-col">
  <header
    class="sticky top-0 z-30 border-b border-border/80 bg-bg/70 backdrop-blur-md supports-[backdrop-filter]:bg-bg/60"
  >
    <div class="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-6">
      <a href="/" class="flex items-center gap-2 text-sm font-semibold tracking-tight">
        <span
          class="inline-block size-2 rounded-full bg-accent shadow-[0_0_12px_rgba(96,165,250,0.75)]"
          aria-hidden="true"
        ></span>
        <span>Fiery Trinity</span>
      </a>

      <nav class="flex items-center gap-1 text-sm">
        {#each navLinks as link}
          {@const active = isActive(link.href)}
          <a
            href={link.href}
            class="relative rounded-md px-3 py-1.5 transition-colors {active
              ? 'text-text'
              : 'text-muted hover:text-text'}"
          >
            {link.label}
            {#if active}
              <span
                class="absolute inset-x-3 -bottom-[13px] h-px bg-accent"
                aria-hidden="true"
              ></span>
            {/if}
          </a>
        {/each}
      </nav>

      <div class="ml-auto flex items-center gap-3 text-xs">
        <span class="hidden text-muted sm:inline">{data.user.email}</span>
        <form method="POST" action="/logout">
          <button
            type="submit"
            class="rounded-md border border-border px-3 py-1.5 text-muted transition hover:border-border-strong hover:text-text"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  </header>

  <main class="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
    {@render children()}
  </main>

  <footer class="border-t border-border/60 py-6 text-center text-xs text-muted">
    Fiery Trinity · authenticated control plane
  </footer>
</div>
