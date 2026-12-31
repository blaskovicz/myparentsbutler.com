import { createRouter, createWebHistory } from 'vue-router';
import HomeView from './views/HomeView.vue';
import LegalView from './views/LegalView.vue';

const HOME_TITLE = document.title;

export const router = createRouter({
  history: createWebHistory(),
  // Pages are imported up front. Each deploy removes the old files, so a page loaded
  // on demand would fail for anyone who already had the site open.
  routes: [
    { path: '/', component: HomeView },
    { path: '/legal', component: LegalView, meta: { title: 'Terms and Privacy | My Parents’ Butler' } },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, _from, saved) {
    if (saved) return saved;
    // Leave room for the sticky header.
    if (to.hash) return { el: to.hash, top: 90, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' };
    return { top: 0 };
  },
});

router.afterEach((to) => {
  document.title = (to.meta.title as string | undefined) ?? HOME_TITLE;
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://myparentsbutler.com${to.path}`);
});
