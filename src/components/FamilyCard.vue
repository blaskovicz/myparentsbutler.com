<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

/** The example weekly update. It ticks itself off for Dad, then Mom, then the in-laws, and stops. */

const families = [
  {
    tab: 'Dad',
    headline: 'dad’s',
    tasks: [
      ['Book Dad’s yearly eye exam', 'We got him in with his eye doctor Thursday'],
      ['Stop missing the electric bill', 'We walked Dad through autopay'],
      ['Go through that pile of mail', 'Mostly junk, plus one form for Dad to sign'],
    ],
    needsYou: 'get Dad to sign the form',
    thenWe: ['Dad signed it.', 'We confirmed it arrived.'],
  },
  {
    tab: 'Mom',
    headline: 'mom’s',
    tasks: [
      ['Find a cheaper oil company', 'We got three oil quotes to compare'],
      ['Call the cable company (ugh)', 'We sat on hold. Her TV gets fixed Friday.'],
      ['Figure out grocery delivery', 'We walked Mom through her first order'],
    ],
    needsYou: 'pick an oil company with Mom',
    thenWe: ['Mom signed up.', 'We booked the delivery.'],
  },
  {
    tab: 'The in-laws',
    headline: 'in-laws’',
    tasks: [
      ['Stop all those catalogs', 'We called and canceled six catalogs'],
      ['Book both of their dental checkups', 'We booked their usual dentist for March 3'],
      ['Get the furnace checked', 'We booked the furnace guy for Tuesday'],
    ],
    needsYou: 'make sure they’re home Tuesday',
    thenWe: ['They’ll be home.', 'We confirmed the time.'],
  },
];

// How long each part stays up, in milliseconds. The countdown bar shows it running out.
const TO_DO_LIST = 8000;
const EACH_CHECK = 6000;
const YOUR_TURN = 10000;
const ALL_DONE = 14000;

const emit = defineEmits<{ family: [headline: string] }>();

const current = ref(0);
const ticked = ref(0);
const playing = ref(false);
const autoAdvance = ref(true);
const hovering = ref(false);
const pausedByHand = ref(false);
const started = ref(false);

const family = computed(() => families[current.value]!);
// Our tasks come first, then the one that needs you, then we finish that one too.
const yourTurn = computed(() => ticked.value > family.value.tasks.length);
const allDone = computed(() => ticked.value > family.value.tasks.length + 1);
const paused = computed(() => hovering.value || pausedByHand.value);

const wait = computed(() => {
  if (allDone.value) return ALL_DONE;
  if (yourTurn.value) return YOUR_TURN;
  return ticked.value === 0 ? TO_DO_LIST : EACH_CHECK;
});

const status = computed(() => {
  if (allDone.value) return 'All done this week.';
  if (yourTurn.value) return `We did ${family.value.tasks.length}. You do 1.`;
  return ticked.value === 0 ? 'Leave it with us.' : 'Your butler’s on it…';
});

const card = useTemplateRef<HTMLElement>('card');
let observer: IntersectionObserver | undefined;
const motionOff = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function show(index: number) {
  started.value = true;
  current.value = index;
  emit('family', families[index]!.headline);
  ticked.value = motionOff() ? 99 : 0;
  playing.value = !motionOff();
}

/** Runs when the countdown bar empties. The bar is the only timer, so pausing it pauses everything. */
function next() {
  if (!allDone.value) ticked.value += 1;
  else if (autoAdvance.value && current.value < families.length - 1) show(current.value + 1);
  else playing.value = false;
  if (allDone.value && !(autoAdvance.value && current.value < families.length - 1)) playing.value = false;
}

/** The skip button. Works while paused too, so people can click through at their own pace. */
function skip() {
  if (allDone.value) show((current.value + 1) % families.length);
  else next();
}

/** The rewind button. From the first step, it goes back to the end of the family before. */
function rewind() {
  if (ticked.value > 0) {
    ticked.value -= 1;
  } else {
    show((current.value + families.length - 1) % families.length);
    ticked.value = family.value.tasks.length + 2;
  }
  playing.value = true;
}

function playOrPause() {
  if (playing.value) {
    pausedByHand.value = !pausedByHand.value;
  } else {
    pausedByHand.value = false;
    hovering.value = false;
    show(current.value);
  }
}

function choose(index: number) {
  observer?.disconnect();
  autoAdvance.value = false;
  pausedByHand.value = false;
  // The mouse is already on the card, so let it play until they leave and come back.
  hovering.value = false;
  show(index);
}

const onEnter = (event: PointerEvent) => {
  if (event.pointerType === 'mouse') hovering.value = true;
};

onMounted(() => {
  if (motionOff()) {
    ticked.value = 99;
    return;
  }
  // On a phone the card starts below the fold, so wait until someone can see it.
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      observer?.disconnect();
      show(0);
    },
    { threshold: 0.4 }
  );
  if (card.value) observer.observe(card.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <figure ref="card" class="update" :class="{ paused }" @pointerenter="onEnter" @pointerleave="hovering = false">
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
    <div v-if="started" class="countdown">
      <div class="track" aria-hidden="true">
        <div v-if="playing" :key="`${current}-${ticked}`" class="bar" :style="{ animationDuration: `${wait}ms` }" @animationend="next"></div>
      </div>
      <button type="button" aria-label="Go back a step" @click="rewind">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 6.500v11l-7-5.500zM11 6.500v11l-7-5.500z" /></svg>
      </button>
      <button type="button" :aria-label="!playing ? 'Play it again' : pausedByHand ? 'Play the example' : 'Pause the example'" @click="playOrPause">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="paused || !playing ? 'M8 5.500v13l11-6.500z' : 'M8 5.500v13M16 5.500v13'" /></svg>
      </button>
      <button type="button" aria-label="Skip to the next step" @click="skip">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 6.500v11l7-5.500zM13 6.500v11l7-5.500z" /></svg>
      </button>
    </div>
  </figure>
</template>
