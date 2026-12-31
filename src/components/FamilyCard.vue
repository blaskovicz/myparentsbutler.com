<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

/** The example weekly update. It ticks itself off for Dad, then Mom, then the in-laws, and stops. */

const families = [
  {
    tab: 'Dad',
    headline: 'dad’s',
    tasks: [
      ['Book the eye doctor', 'Eye doctor booked, Thursday at 10:30'],
      ['Stop missing the electric bill', 'Electric bill set up on autopay'],
      ['Open that pile of mail', 'Five letters came. Four were junk.'],
    ],
    needsYou: 'sign the insurance form by Friday',
  },
  {
    tab: 'Mom',
    headline: 'mom’s',
    tasks: [
      ['Find a cheaper oil company', 'Three oil quotes in, prices compared'],
      ['Call the cable company (ugh)', 'Cable fixed. We did the holding.'],
      ['Figure out grocery delivery', 'Groceries now come on Tuesdays'],
    ],
    needsYou: 'pick which oil company you like',
  },
  {
    tab: 'The in-laws',
    headline: 'in-laws’',
    tasks: [
      ['Ask about that phone bill', 'Wrong phone charge, disputed'],
      ['Sort out two checkups', 'Both checkups on the same day'],
      ['Find the insurance card', 'Card found, copies saved'],
    ],
    needsYou: 'who’s driving them on the 14th?',
  },
];

const emit = defineEmits<{ family: [headline: string] }>();

const current = ref(0);
const ticked = ref(0);
const family = computed(() => families[current.value]!);
const finished = computed(() => ticked.value > family.value.tasks.length);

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
    if (!finished.value) timer = setTimeout(step, 850);
    else if (keepGoing && index < families.length - 1) timer = setTimeout(() => play(index + 1, true), 3400);
  };
  timer = setTimeout(step, 900);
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
    <figcaption>An example weekly update</figcaption>
    <div class="tabs" role="group" aria-label="See an example for">
      <button v-for="(item, index) in families" :key="item.tab" type="button" :aria-pressed="index === current" @click="choose(index)">
        {{ item.tab }}
      </button>
    </div>
    <ul :key="current">
      <li v-for="([todo, done], index) in family.tasks" :key="todo" :class="{ done: index < ticked }">
        <Transition name="swap" mode="out-in">
          <span :key="index < ticked ? 'done' : 'todo'">{{ index < ticked ? done : todo }}</span>
        </Transition>
      </li>
      <li class="you" :class="{ shown: finished }"><strong>One needs you:</strong> {{ family.needsYou }}</li>
    </ul>
  </figure>
</template>
