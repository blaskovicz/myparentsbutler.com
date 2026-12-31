import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import type { HttpsCallable } from 'firebase/functions';

const env = import.meta.env;
let callable: HttpsCallable | undefined;

/** Starts Firebase and the spam check. Called when someone begins the form, not on every visit. */
export function prepareToSend(): HttpsCallable {
  if (callable) return callable;

  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  const functions = getFunctions(app, 'us-east1');

  if (env.VITE_USE_EMULATOR === 'true') {
    connectFunctionsEmulator(functions, 'localhost', 5055);
  } else {
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_SITE_KEY) });
  }

  callable = httpsCallable(functions, 'sendContactMessage', { timeout: 20_000 });
  return callable;
}
