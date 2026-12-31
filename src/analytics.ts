/** Google Analytics. Runs on the live site only, and never receives anything typed into the form. */
const LIVE_HOSTS = ['myparentsbutler.com', 'www.myparentsbutler.com'];

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function gtag(..._args: unknown[]) {
  // gtag.js expects the arguments object itself, not an array.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
}

export function startAnalytics() {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!id || !LIVE_HOSTS.includes(location.hostname)) return;

  window.dataLayer = [];
  gtag('js', new Date());
  gtag('config', id);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
}

type TrackedEvent =
  | 'generate_lead'
  | 'mail_pickup_interest'
  | 'plate_game_to_form'
  | 'mail_game_finished'
  | 'mail_game_to_form';

export function track(event: TrackedEvent) {
  gtag('event', event);
}
