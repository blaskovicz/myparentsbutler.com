import { createRouter, createWebHistory } from 'vue-router';
import HomeView from './views/HomeView.vue';

const HOME_TITLE = document.title;

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/legal', component: () => import('./views/LegalView.vue'), meta: { title: 'Terms and Privacy | My Parents’ Butler' } },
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
