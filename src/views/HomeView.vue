<script setup lang="ts">
import { ref } from 'vue';
import Accordion from 'primevue/accordion';
import AccordionContent from 'primevue/accordioncontent';
import AccordionHeader from 'primevue/accordionheader';
import AccordionPanel from 'primevue/accordionpanel';
import Button from 'primevue/button';
import ContactForm from '../components/ContactForm.vue';
import FamilyCard from '../components/FamilyCard.vue';
import MailGame from '../components/MailGame.vue';
import PlateGame from '../components/PlateGame.vue';
import { track } from '../analytics';

const interests = ref<string[]>([]);

const whose = ref('parents’');

function addInterests(picked: string[]) {
  interests.value = [...new Set([...interests.value, ...picked])];
}

function wantsMailPickup() {
  addInterests(['Weekly mail pickup']);
  track('mail_pickup_interest');
}

function handOff(picked: string[]) {
  addInterests(picked);
  track('plate_game_to_form');
}

function wantsMailHelp() {
  addInterests(['Mail and paperwork']);
  track('mail_game_to_form');
}

const services = [
  {
    title: 'Mail and paperwork',
    text: 'Send photos as mail comes in, or we’ll sort the big pile together on a visit. We tell you what matters and help you deal with it.',
    icon: 'M5.500 5.500h13A2.500 2.500 0 0 1 21 8v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16V8a2.500 2.500 0 0 1 2.500-2.500ZM4 7.500l8 6 8-6',
  },
  {
    title: 'Bills',
    text: "We track due dates, help set up autopay and question charges that look wrong. Payments always come from your parent’s own account.",
    icon: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9.500 8.500h5M9.500 12.500h5',
  },
  {
    title: 'Phone calls',
    text: 'Insurance, utilities, the cable company. We wait on hold and get an answer, then let you know what they said.',
    icon: 'M6.500 3.500 9.500 4l1.500 4-2 1.800a12 12 0 0 0 5.200 5.200l1.800-2 4 1.500.5 3c0 1.700-1.300 3-3 3A14.500 14.500 0 0 1 3.500 6.500c0-1.700 1.300-3 3-3Z',
  },
  {
    title: 'Booking appointments',
    text: "We book them, confirm them and gather the forms, so nobody finds out about Tuesday’s visit on Tuesday.",
    icon: 'M6 5h12a2.500 2.500 0 0 1 2.500 2.500V18a2.500 2.500 0 0 1-2.500 2.500H6A2.500 2.500 0 0 1 3.500 18V7.500A2.500 2.500 0 0 1 6 5ZM3.500 10h17M8 3v4M16 3v4M9 15l2 2 4-4',
  },
  {
    title: 'Oil, utilities and internet',
    text: 'Heating oil, propane, electric, internet, cable and phone. We get the quotes, explain two or three good options and line up the signup.',
    icon: 'M3.500 11 12 4l8.500 7M5.500 9.500V20h13V9.500M12 11.500c1.600 1.600 2.400 2.800 2.400 3.900a2.400 2.400 0 0 1-4.800 0c0-1.100.8-2.300 2.400-3.900Z',
  },
  {
    title: 'Groceries and deliveries',
    text: 'We help your parent set up their own account and walk them through the first order.',
    icon: 'M3 4h2.500l2.200 10.500h10.100L20 7.500H6.200M9.500 19.500a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM18 19.500a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  },
];

const questions = [
  {
    q: 'Do you provide care?',
    a: "No. We handle paperwork, calls and scheduling. We don’t provide medical care, personal care, cleaning or companionship. We book appointments, but we don’t drive or go along to them.",
  },
  {
    q: "Will you have access to my parent’s money?",
    a: "No. We don’t hold money, sign checks or make payments. We help set things up, and your family approves and pays from their own accounts.",
  },
  {
    q: 'Who signs up for things like oil or internet?',
    a: "Your parent, or someone with the authority to sign for them. We narrow it down and get everything ready, and the contract is between your family and the company you choose.",
  },
  {
    q: 'Do you need passwords?',
    a: "No, please don’t send us any. When something needs a login, your parent or someone in the family signs in while we walk them through it.",
  },
  {
    q: 'What if a doctor’s office asks for insurance?',
    a: "Offices your parent already goes to usually have it on file. A new office will ask, so we’ll set up the call and your parent or someone in the family can give them the details directly.",
  },
  {
    q: 'What does my parent need to agree to?',
    a: "We ask for written permission before we look at mail or make calls for someone. Doctors, insurers and utilities often have their own forms too, and we’ll help with those. Some will want your parent on the line the first time we call.",
  },
  {
    q: 'What if my parent has some memory trouble?',
    a: 'We can often still help, as long as your parent understands and agrees to the plan. If someone else has the legal authority to make decisions for them, we work with that person.',
  },
  {
    q: 'Do you give legal, medical or financial advice?',
    a: 'No. We can help you find the right questions and get the paperwork ready for the people who do.',
  },
];
</script>

<template>
  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <h1 aria-label="Your parents’ to-do list, off your plate.">
            <span aria-hidden="true">
              Your <Transition name="swap" mode="out-in"><span :key="whose" class="whose">{{ whose }}</span></Transition><br />
              to-do list,<br />
              off your plate.
            </span>
          </h1>
          <p class="lead">
            The mail, the bills, the hold music, booking the doctor. We take care of it for your mom, dad or <span class="keep">in-laws,</span>
            so the mental load stops landing on you.
          </p>
          <p class="actions">
            <Button as="router-link" :to="{ hash: '#contact' }" class="cta" rounded label="Let’s talk" />
            <RouterLink :to="{ hash: '#how' }">See how it works</RouterLink>
          </p>
          <p class="where">Serving Fairfield County, Connecticut. Mostly online, with visits when needed.</p>
        </div>

        <FamilyCard @family="whose = $event" />
      </div>
    </section>

    <section class="wrap" aria-labelledby="plate-title">
      <h2 id="plate-title">What’s on your plate?</h2>
      <p class="section-lead">Tap whatever you’d love to hand off.</p>
      <PlateGame @hand-off="handOff" />
    </section>

    <section class="wrap" aria-labelledby="help-title">
      <h2 id="help-title">How we help</h2>
      <div class="cards">
        <article v-for="service in services" :key="service.title" class="card">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="service.icon" /></svg>
          <h3>{{ service.title }}</h3>
          <p>{{ service.text }}</p>
        </article>
      </div>
      <p class="promise"><strong>We do the legwork. You make the choices.</strong> Running your own house too? We can help with both.</p>
    </section>

    <section class="wrap">
      <div class="band">
        <div>
          <h2>Junk, or keep it?</h2>
          <p>Your parents’ mail is full of tricks. See if you can spot them.</p>
          <p class="photo-offer">Once we’re working together, send us a photo of any letter. We’ll tell you what it is, whether it matters and what to do next.</p>
        </div>
        <MailGame @finished="track('mail_game_finished')" @wants-help="wantsMailHelp" />
      </div>
      <p class="promise">
        <strong>An idea we’re working on:</strong> a weekly mail run, where we’d pick up your parent’s important mail, scan
        it and text you what needs attention.
        <RouterLink :to="{ hash: '#contact' }" @click="wantsMailPickup">Tell us you’re interested</RouterLink>
      </p>
    </section>

    <section id="how" class="wrap" aria-labelledby="how-title">
      <h2 id="how-title">How it works</h2>
      <ol class="steps">
        <li>
          <h3>We talk</h3>
          <p>Tell us what’s going on and what’s piling up. The first call is free, and it’s fine if you don’t know where to start.</p>
        </li>
        <li>
          <h3>We get organized</h3>
          <p>We go through everything and give you one clear list, most important first. Then you choose what to hand off.</p>
        </li>
        <li>
          <h3>We keep it moving</h3>
          <p>We work through the list and send you a short update every week. You only hear about the things that need you.</p>
        </li>
      </ol>
    </section>

    <section id="rates" class="wrap" aria-labelledby="rates-title">
      <h2 id="rates-title">Introductory rates</h2>
      <p class="section-lead">Month to month, on weekdays. Weekends are extra. Change your hours when life does.</p>
      <div class="rates">
        <article class="rate">
          <h3>A little help</h3>
          <p class="price">$250 <span>a month</span></p>
          <p>5 hours. Good for keeping up with bills, calls and scheduling.</p>
        </article>
        <article class="rate">
          <h3>Steady help</h3>
          <p class="price">$475 <span>a month</span></p>
          <p>10 hours. Good when there’s a backlog, or a lot going on at once.</p>
        </article>
        <article class="rate">
          <h3>More than that</h3>
          <p class="price">Let’s talk</p>
          <p>Two parents, two houses or a complicated situation. <RouterLink :to="{ hash: '#contact' }">Contact us for pricing.</RouterLink></p>
        </article>
      </div>
    </section>

    <section class="wrap" aria-labelledby="trust-title">
      <div class="trust">
        <h2 id="trust-title">It’s a lot of trust. Here’s how we earn it.</h2>
        <p class="section-lead">We make sure you’re comfortable every step of the way.</p>
        <ul>
          <li>
            <h3>You meet us first</h3>
            <p>The first call is free. Ask us anything, and nothing starts until you say so.</p>
          </li>
          <li>
            <h3>Your parent has a say</h3>
            <p>We get written permission before we look at any mail or make a call for them.</p>
          </li>
          <li>
            <h3>You keep the checkbook</h3>
            <p>No passwords, no checks, no payments. Your family approves and pays for everything.</p>
          </li>
          <li>
            <h3>You always know what’s going on</h3>
            <p>You get a short update every week, from someone who knows your family. No call center.</p>
          </li>
        </ul>
      </div>
    </section>

    <section id="questions" class="wrap narrow" aria-labelledby="questions-title">
      <h2 id="questions-title">Questions people ask</h2>
      <Accordion class="faq" value="0">
        <AccordionPanel v-for="(item, index) in questions" :key="item.q" :value="String(index)">
          <AccordionHeader>{{ item.q }}</AccordionHeader>
          <AccordionContent>{{ item.a }}</AccordionContent>
        </AccordionPanel>
      </Accordion>
    </section>

    <section id="contact" class="contact" aria-labelledby="contact-title">
      <div class="wrap contact-grid">
        <div>
          <h2 id="contact-title">Tell us what’s on your plate</h2>
          <p>A sentence or two is plenty. We’ll write back to set up a free call.</p>
          <p class="safe">Please leave out account numbers, Social Security numbers and medical details.</p>
        </div>
        <ContactForm v-model:interests="interests" />
      </div>
    </section>
  </main>
</template>
