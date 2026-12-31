<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

/** The example weekly update. It ticks itself off for Dad, then Mom, then the in-laws, and stops. */

const families = [
  {
    tab: 'Dad',
    headline: 'dad’s',
    tasks: [
      ['Book the eye doctor', 'We booked the eye doctor for Thursday'],
      ['Stop missing the electric bill', 'We walked Dad through autopay'],
      ['Open that pile of mail', 'We checked the photos. One letter matters.'],
    ],
    needsYou: 'get Dad to sign the insurance form',
    thenWe: ['Dad signed it.', 'We made sure they got it.'],
  },
  {
    tab: 'Mom',
    headline: 'mom’s',
    tasks: [
      ['Find a cheaper oil company', 'We got three oil quotes to compare'],
      ['Call the cable company (ugh)', 'We sat on hold with the cable company'],
      ['Figure out grocery delivery', 'We walked Mom through her first order'],
    ],
    needsYou: 'pick an oil company with Mom',
    thenWe: ['Mom signed up.', 'We booked the delivery.'],
  },
  {
    tab: 'The in-laws',
    headline: 'in-laws’',
    tasks: [
      ['Ask about that phone bill', 'We disputed the wrong phone charge'],
      ['Sort out two checkups', 'We booked both checkups for one day'],
      ['Find the insurance card', 'We got a new insurance card sent'],
    ],
    needsYou: 'who’s driving them on the 14th?',
    thenWe: ['Uncle Mike’s driving.', 'We sent the details.'],
  },
];

// How long each part lasts, in milliseconds.
const BEFORE_FIRST_CHECK = 4000;
const BETWEEN_CHECKS = 3000;
const YOUR_TURN = 5000;
const READING_TIME = 7000;

const emit = defineEmits<{ family: [headline: string] }>();

const current = ref(0);
const ticked = ref(0);
const family = computed(() => families[current.value]!);
// Our tasks come first, then the one that needs you, then we finish that one too.
const yourTurn = computed(() => ticked.value > family.value.tasks.length);
const allDone = computed(() => ticked.value > family.value.tasks.length + 1);

const status = computed(() => {
  if (allDone.value) return 'All done this week.';
  if (yourTurn.value) return `We did ${family.value.tasks.length}. You do 1.`;
  return ticked.value === 0 ? 'Leave it with us.' : 'Your butler’s on it…';
});

const card = useTemplateRef<HTMLElement>('card');
let timer: ReturnType<typeof setTimeout> | undefined;
let observer: IntersectionObserver | undefined;

function play(index: number, keepGoing: boolean) {
  clearTimeout(timer);
  current.value = index;
  ticked.value = 0;
  emit('family', families[index]!.headline);

  const step = () => {
    ticked.value += 1;
    if (!yourTurn.value) timer = setTimeout(step, BETWEEN_CHECKS);
    else if (!allDone.value) timer = setTimeout(step, YOUR_TURN);
    else if (keepGoing && index < families.length - 1) timer = setTimeout(() => play(index + 1, true), READING_TIME);
  };
  timer = setTimeout(step, BEFORE_FIRST_CHECK);
}

function choose(index: number) {
  observer?.disconnect();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    current.value = index;
    ticked.value = 99;
    emit('family', families[index]!.headline);
  } else {
    play(index, false);
  }
}

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ticked.value = 99;
    return;
  }
  // On a phone the card starts below the fold, so wait until someone can see it.
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer?.disconnect();
      play(0, true);
    },
    { threshold: 0.4 }
  );
  if (card.value) observer.observe(card.value);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  observer?.disconnect();
});
</script>

<template>
  <figure ref="card" class="update">
    <figcaption>An example week</figcaption>
    <div class="tabs" role="group" aria-label="See an example for">
      <button v-for="(item, index) in families" :key="item.tab" type="button" :aria-pressed="index === current" @click="choose(index)">
        {{ item.tab }}
      </button>
    </div>
    <p class="butler">
      <img src="/favicon.svg" alt="" width="34" height="34" :class="{ busy: ticked > 0 && !yourTurn }" />
      <Transition name="swap" mode="out-in"><span :key="status">{{ status }}</span></Transition>
    </p>
    <ul :key="current">
      <li v-for="([todo, done], index) in family.tasks" :key="todo" :class="{ done: index < ticked }">
        <Transition name="swap" mode="out-in">
          <span :key="index < ticked ? 'done' : 'todo'">{{ index < ticked ? done : todo }}</span>
        </Transition>
      </li>
      <li class="you" :class="{ shown: yourTurn, closed: allDone }">
        <Transition name="swap" mode="out-in">
          <span v-if="allDone" key="closed">{{ family.thenWe[0] }} <strong>{{ family.thenWe[1] }}</strong></span>
          <span v-else key="open"><strong>For you:</strong> {{ family.needsYou }}</span>
        </Transition>
      </li>
    </ul>
  </figure>
</template>
