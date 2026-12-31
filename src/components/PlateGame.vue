<script setup lang="ts">
import { computed, ref } from 'vue';
import Button from 'primevue/button';
import type { INTERESTS } from '../../functions/src/contact';

/** Tap things off the plate. What you hand off is filled in on the contact form. */

type Interest = (typeof INTERESTS)[number];

const worries: { label: string; interest: Interest }[] = [
  // In this order the short rows land at the top and bottom, where the plate is narrow.
  { label: 'Being on hold', interest: 'Phone calls' },
  { label: 'Booking the doctor', interest: 'Appointments' },
  { label: 'Bills', interest: 'Bills' },
  { label: 'Booking the house cleaner', interest: 'Appointments' },
  { label: 'The pile of mail', interest: 'Mail and paperwork' },
  { label: 'Groceries', interest: 'Grocery delivery' },
  { label: 'The oil company', interest: 'Oil, utilities and internet' },
  { label: 'That other thing', interest: 'Other' },
];

const emit = defineEmits<{ handOff: [interests: Interest[]] }>();

const handedOff = ref<string[]>([]);
const onPlate = computed(() => worries.filter((worry) => !handedOff.value.includes(worry.label)));
const ours = computed(() => worries.filter((worry) => handedOff.value.includes(worry.label)));

const toggle = (label: string) => {
  handedOff.value = handedOff.value.includes(label)
    ? handedOff.value.filter((item) => item !== label)
    : [...handedOff.value, label];
};

const cheer = computed(() => {
  const count = ours.value.length;
  if (count === 0) return 'Go on, tap something.';
  if (count === worries.length) return 'An empty plate. Imagine that.';
  if (count === 1) return 'One down. Feels good, right?';
  return `${count} things off your plate.`;
});
</script>

<template>
  <div class="plate-game">
    <div class="plate">
      <TransitionGroup name="worry" tag="div" class="plate-food">
        <button v-for="worry in onPlate" :key="worry.label" type="button" class="worry" @click="toggle(worry.label)">
          {{ worry.label }}
        </button>
      </TransitionGroup>
      <Transition name="fade">
        <p v-if="!onPlate.length" class="plate-empty">All clear.</p>
      </Transition>
    </div>

    <div class="ours">
      <p class="cheer" aria-live="polite">{{ cheer }}</p>
      <TransitionGroup name="worry" tag="div" class="ours-list">
        <button
          v-for="worry in ours"
          :key="worry.label"
          type="button"
          class="worry taken"
          :aria-label="`${worry.label}. Handed off. Put it back.`"
          @click="toggle(worry.label)"
        >
          {{ worry.label }}
        </button>
      </TransitionGroup>
      <Transition name="fade">
        <Button
          v-if="ours.length"
          as="router-link"
          :to="{ hash: '#contact' }"
          class="cta"
          rounded
          :label="ours.length === 1 ? 'Let’s talk about it' : `Let’s talk about these ${ours.length}`"
          @click="emit('handOff', ours.map((worry) => worry.interest))"
        />
      </Transition>
    </div>
  </div>
</template>
