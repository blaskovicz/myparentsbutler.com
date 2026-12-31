import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import App from './App.vue';
import { router } from './router';
import { theme } from './theme';
import { startAnalytics } from './analytics';
import './style.css';

// Staging and preview addresses should stay out of search results.
if (location.hostname.endsWith('.web.app')) {
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex';
  document.head.append(robots);
}

startAnalytics();

createApp(App)
  .use(router)
  .use(PrimeVue, { theme: { preset: theme, options: { darkModeSelector: '.never-dark' } } })
  .mount('#app');
