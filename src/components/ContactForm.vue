<script setup lang="ts">
import { nextTick, reactive, ref, useTemplateRef } from 'vue';
import Button from 'primevue/button';
import Checkbox from 'primevue/checkbox';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import Textarea from 'primevue/textarea';
import { HELP_FOR, INTERESTS, parseContact } from '../../functions/src/contact';
import { track } from '../analytics';
import ContactEmail from './ContactEmail.vue';

const interests = defineModel<string[]>('interests', { required: true });

const fields = reactive({ name: '', email: '', phone: '', helpFor: '', message: '', website: '' });
const state = ref<'editing' | 'sending' | 'sent'>('editing');
const problem = ref('');
const problemField = ref('');
const thanks = useTemplateRef<HTMLElement>('thanks');

// Firebase and the spam check only load once someone starts filling in the form.
const loadSender = () => import('../send');
let warmedUp = false;
function warmUp() {
  if (warmedUp) return;
  warmedUp = true;
  loadSender().catch(() => {});
}

async function submit() {
  const data = { ...fields, interests: [...interests.value] };

  const checked = parseContact(data);
  if (checked.kind === 'invalid') {
    problem.value = checked.reason;
    problemField.value = checked.field;
    document.getElementById(checked.field)?.focus();
    return;
  }

  problem.value = '';
  problemField.value = '';
  state.value = 'sending';
  try {
    const { sendContactMessage } = await loadSender();
    await sendContactMessage(data);
    track('generate_lead');
    state.value = 'sent';
    await nextTick();
    thanks.value?.focus();
  } catch {
    problem.value = "Sorry, that didn’t send. Your message is still here, so please try again, or email us at the address below.";
    state.value = 'editing';
  }
}
</script>

<template>
  <div v-if="state === 'sent'" ref="thanks" class="panel sent" tabindex="-1">
    <h3>Thank you. We got your message.</h3>
    <p>We’ll write back to set up a time to talk.</p>
  </div>

  <form v-else class="panel" novalidate @submit.prevent="submit" @focusin="warmUp">
    <div class="field">
      <label for="name">Your name</label>
      <InputText id="name" v-model="fields.name" autocomplete="name" maxlength="100" required fluid :invalid="problemField === 'name'" aria-describedby="name-problem" />
      <small v-if="problemField === 'name'" id="name-problem" class="problem">{{ problem }}</small>
    </div>

    <div class="pair">
      <div class="field">
        <label for="email">Email</label>
        <InputText id="email" v-model="fields.email" type="email" autocomplete="email" maxlength="200" required fluid :invalid="problemField === 'email'" aria-describedby="email-problem" />
        <small v-if="problemField === 'email'" id="email-problem" class="problem">{{ problem }}</small>
      </div>
      <div class="field">
        <label for="phone">Phone <span>(optional)</span></label>
        <InputText id="phone" v-model="fields.phone" type="tel" autocomplete="tel" maxlength="40" fluid :invalid="problemField === 'phone'" />
      </div>
    </div>

    <div class="field">
      <label for="help-for">Who needs a hand?</label>
      <!-- A native select, so phones show their own picker. -->
      <select id="help-for" v-model="fields.helpFor" class="p-inputtext p-component p-inputtext-fluid">
        <option value="">Choose one</option>
        <option v-for="person in HELP_FOR" :key="person">{{ person }}</option>
      </select>
    </div>

    <fieldset>
      <legend>What would help most?</legend>
      <label v-for="interest in INTERESTS" :key="interest" class="chip">
        <Checkbox v-model="interests" :value="interest" name="interests" />{{ interest }}
      </label>
    </fieldset>

    <div class="field">
      <label for="message">What’s going on? <span>(optional)</span></label>
      <Textarea id="message" v-model="fields.message" rows="4" maxlength="3000" fluid />
    </div>

    <div class="trap" aria-hidden="true">
      <label for="website">Leave this empty</label>
      <input id="website" v-model="fields.website" tabindex="-1" autocomplete="off" />
    </div>

    <div aria-live="polite">
      <Message v-if="problem && !['name', 'email'].includes(problemField)" severity="error" :closable="false">{{ problem }}</Message>
    </div>

    <Button type="submit" class="cta" rounded :label="state === 'sending' ? 'Sending…' : 'Send message'" :disabled="state === 'sending'" />

    <p class="fine">
      We only use this to reply to you (<RouterLink to="/legal#privacy">privacy</RouterLink>). Or email <ContactEmail />.
    </p>
  </form>
</template>
