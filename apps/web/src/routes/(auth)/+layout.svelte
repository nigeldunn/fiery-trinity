<script>
  let { children } = $props();
</script>

<div class="flex min-h-screen items-center justify-center px-6 py-16">
  <div class="w-full max-w-md">
    <a href="/" class="flex items-center justify-center gap-2 text-sm font-semibold tracking-tight">
      <span
        class="inline-block size-2 rounded-full bg-accent shadow-[0_0_12px_rgba(96,165,250,0.75)]"
        aria-hidden="true"
      ></span>
      <span>Fiery Trinity</span>
    </a>

    <div class="mt-8">
      {@render children()}
    </div>
  </div>
</div>
