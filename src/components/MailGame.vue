<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import Button from 'primevue/button';

/** Junk or keep? Five letters that are easy to get wrong. */

const letters = [
  { from: 'Vehicle Services Dept.', text: 'FINAL NOTICE: your warranty is about to expire', keep: false, why: 'It’s an ad dressed up as a warning.' },
  { from: 'Your health plan', text: 'THIS IS NOT A BILL', keep: true, why: 'It shows what the doctor charged, so mistakes get caught here.' },
  { from: 'Property Records Office', text: 'Deed processing notice. $129 due.', keep: false, why: 'It looks official, but it’s a company selling you a copy of your own deed.' },
  { from: 'Your oil company', text: 'A few updates to your service plan', keep: true, why: 'Boring envelope, but it could change what’s covered when the heat goes out.' },
  { from: 'Prize Department', text: 'You may already be a winner!', keep: false, why: 'Nobody won anything. Sorry.' },
];

const emit = defineEmits<{ finished: []; wantsHelp: [] }>();

const index = ref(0);
const score = ref(0);
const answer = ref<boolean | null>(null);
const nextButton = useTemplateRef<HTMLButtonElement>('nextButton');

const letter = computed(() => letters[index.value]);
const right = computed(() => answer.value === letter.value?.keep);
const last = computed(() => index.value === letters.length - 1);

async function sort(keep: boolean) {
  answer.value = keep;
  if (right.value) score.value += 1;
  await nextTick();
  nextButton.value?.focus({ preventScroll: true });
}

function next() {
  index.value += 1;
  answer.value = null;
  if (index.value === letters.length) emit('finished');
}

function again() {
  index.value = 0;
  score.value = 0;
  answer.value = null;
}
</script>

<template>
  <div class="mail-game">
    <template v-if="letter">
      <p class="count">Letter {{ index + 1 }} of {{ letters.length }}</p>
      <div class="pile">
        <Transition name="letter" mode="out-in">
          <div :key="index" class="letter" :class="answer === null ? '' : letter.keep ? 'kept' : 'junked'">
            <span class="from">{{ letter.from }}</span>
            <span class="stamp" aria-hidden="true"></span>
            <strong>{{ letter.text }}</strong>
          </div>
        </Transition>
      </div>

      <div v-if="answer === null" class="choices">
        <button type="button" class="choice" @click="sort(false)">Junk it</button>
        <button type="button" class="choice" @click="sort(true)">Keep it</button>
      </div>
      <div v-else class="result" aria-live="polite">
        <p><strong>{{ right ? 'Right.' : letter.keep ? 'Careful, keep that one.' : 'Gotcha. That’s junk.' }}</strong> {{ letter.why }}</p>
        <button ref="nextButton" type="button" class="choice" @click="next">{{ last ? 'How did I do?' : 'Next letter' }}</button>
      </div>
    </template>

    <div v-else class="score" aria-live="polite">
      <p class="tally">{{ score }} of {{ letters.length }}</p>
      <p>{{ score === letters.length ? 'You’re good at this.' : 'They make it tricky on purpose.' }} Now picture doing it every week, for two houses.</p>
      <Button as="router-link" :to="{ hash: '#contact' }" class="cta" rounded label="Help me with the mail" @click="emit('wantsHelp')" />
      <button type="button" class="again" @click="again">Play again</button>
    </div>
  </div>
</template>
