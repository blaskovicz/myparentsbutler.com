<script setup lang="ts">
import Button from 'primevue/button';

const year = new Date().getFullYear();
const revision = import.meta.env.VITE_GIT_COMMIT_HASH;
</script>

<template>
  <a class="skip" href="#main">Skip to content</a>

  <header class="top">
    <div class="wrap top-row">
      <RouterLink class="brand" to="/"><img src="/favicon.svg" alt="" width="40" height="40" />My Parents’ Butler</RouterLink>
      <nav aria-label="Main">
        <RouterLink to="/#how">How it works</RouterLink>
        <RouterLink to="/#rates">Rates</RouterLink>
        <RouterLink to="/#questions">Questions</RouterLink>
      </nav>
      <Button as="router-link" to="/#contact" class="cta small" rounded label="Let’s talk" />
    </div>
  </header>

  <RouterView />

  <footer>
    <div class="wrap">
      <p>
        &copy; {{ year }} My Parents’ Butler <span aria-hidden="true">|</span> Fairfield County, Connecticut
        <span aria-hidden="true">|</span> <RouterLink to="/legal">Terms and Privacy</RouterLink>
      </p>
      <p v-if="revision" class="revision">
        <a :href="`https://github.com/blaskovicz/myparentsbutler.com/commit/${revision}`" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.500" /><path d="M3 12h5.500M15.500 12H21" /></svg>
          rev: {{ revision.slice(0, 7) }}
        </a>
      </p>
    </div>
  </footer>
</template>
