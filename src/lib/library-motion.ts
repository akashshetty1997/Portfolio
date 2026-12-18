// Motion batch: the scroll, hover, entrance and ambient effects people most often describe as "that thing where…".
// Each names the timing words (Easing, Duration, Spring) its prompt uses, so the page can link to them.
import type { Pattern } from './library.ts';
import { KEEP } from './library-vocab.ts';

const MDN = (p: string) => `https://developer.mozilla.org/en-US/docs/Web/${p}`;
const REDUCED = MDN('CSS/@media/prefers-reduced-motion');
const at = (slug: string) => `/library/motion/${slug}`;

export const MOTION: Pattern[] = [
  /* ---------- scroll ---------- */
  {
    slug: 'scroll-reveal', name: 'Scroll Reveal', category: 'scroll', aliases: [], terms: ['easing', 'duration'],
    confused: [
      { name: 'Parallax', href: at('parallax'), note: 'the background and front keep moving at different speeds the whole time you scroll. A reveal plays just once, when something comes into view.' },
      { name: 'Stagger', href: at('stagger'), note: 'is the short wait between several items appearing. A scroll reveal often uses it, but it can also happen when a page first loads.' },
    ],
    keywords: ['fade in on scroll', 'animate on scroll', 'fade up', 'elements appear when scrolling', 'slide in when visible', 'aos', 'content floats up'],
    summary: 'Things fade in and slide up into place as you scroll down to them.',
    about: 'A scroll reveal makes each part of a page appear only when you reach it. It starts a little lower and faint, then floats up into place. It plays just once. Keep it quick and gentle. The content must still show if the effect breaks.',
    prompt: `Add a scroll reveal (fade-up) to the sections and cards on this page.
Behaviour: each element starts 24px lower and at 0 opacity. When at least 15% of it enters the screen, it moves up into place and fades in. Play it once per element; don't replay when scrolling back up.
Timing: 500ms, ease-out (cubic-bezier(.2,.7,.2,1)). Items that appear together are staggered by 80ms.
Performance: detect visibility with an intersection observer (not a scroll listener) and animate only opacity and transform.
Accessibility: with reduced motion, show everything in place with no movement. If scripts fail, content must still be visible. ${KEEP}`,
    sources: [MDN('API/Intersection_Observer_API'), 'https://www.nngroup.com/articles/scroll-animations/', REDUCED],
  },
  {
    slug: 'sticky-scroll', name: 'Sticky Scroll', category: 'scroll', aliases: [], terms: ['easing'],
    confused: [
      { name: 'Sticky header', note: 'only the top bar stays put. In sticky scroll, a whole panel stays put while the text moves past it.' },
      { name: 'Parallax', href: at('parallax'), note: 'every layer keeps moving at its own speed. In sticky scroll, one panel stops completely.' },
    ],
    keywords: ['scrollytelling', 'pinned section', 'image stays while text scrolls', 'sticky image', 'scroll storytelling', 'pin on scroll', 'apple product page'],
    summary: 'One panel stays in place while the text scrolls past it, and the panel changes with each step.',
    about: 'Sticky scroll keeps a picture or demo still on one side. Short bits of text scroll by on the other side. As each bit reaches the middle, the picture changes to match. It works well for product tours. On phones, put the picture above the text.',
    prompt: `Build a sticky scroll (scrollytelling) section for the product tour.
Layout: on wide screens, a visual panel on the right stays pinned (position: sticky, top 15vh) while 4 short text steps scroll past on the left. On phones, the panel sits above the steps and stays pinned at the top.
Behaviour: when a step reaches the middle of the screen, it becomes active (full opacity; others 40%) and the panel crossfades to that step's image in 300ms ease-out.
Performance: detect the active step with an intersection observer; don't hijack the scroll speed.
Accessibility: each step's image has its own text alternative; every step is readable without the animation; with reduced motion, switch images instantly. ${KEEP}`,
    sources: [MDN('CSS/position#sticky_positioning'), MDN('API/Intersection_Observer_API'), REDUCED],
  },
  {
    slug: 'scroll-progress', name: 'Scroll Progress Bar', category: 'scroll', aliases: [], terms: [],
    confused: [
      { name: 'Progress bar', href: '/library/components/progress-bar', note: 'shows how far a task has got, like an upload or a form. A scroll progress bar only shows how far you have read.' },
      { name: 'Scrollbar', note: 'the handle your browser gives you for scrolling. A scroll progress bar is a thin line, usually at the top, just for looks.' },
    ],
    keywords: ['reading progress', 'reading indicator', 'bar fills as you scroll', 'scroll indicator', 'line at the top of article', 'how far I have read'],
    summary: 'A thin line at the top of the page grows as you scroll, showing how much you have read.',
    about: 'A scroll progress bar is a thin line stuck to the top of a long article. It grows longer as you read down the page, like a bookmark that shows how far you are. It should never cover anything you need to read.',
    prompt: `Add a reading progress bar to my article pages.
Look: a 3px bar fixed to the very top of the screen, in my accent color, above the header; its width goes from 0% to 100% as the reader scrolls from the start to the end of the article (not the whole page, so the footer doesn't count).
Performance: update it once per animation frame using transform: scaleX (not width), or a scroll-driven animation where the browser supports it.
Accessibility: it's decorative; hide it from screen readers. It needs no reduced-motion change because it only follows the user's own scrolling. ${KEEP}`,
    sources: [MDN('CSS/CSS_scroll-driven_animations'), MDN('API/Window/requestAnimationFrame')],
  },
  /* ---------- hover ---------- */
  {
    slug: 'tilt', name: '3D Tilt', category: 'hover', aliases: [], terms: ['easing', 'spring'],
    confused: [
      { name: 'Magnetic button', href: at('magnetic-button'), note: 'slides toward the mouse without turning. A tilt card turns in 3D but stays where it is.' },
      { name: 'Hover lift', href: at('hover-lift'), note: 'rises straight up and gets a bigger shadow. A tilt leans toward wherever the mouse is.' },
    ],
    keywords: ['tilt card', 'card rotates with mouse', '3d hover', 'perspective hover', 'card follows cursor angle', 'holographic card', 'vanilla tilt'],
    summary: 'A card leans toward your mouse, as if you were tilting it in your hand.',
    about: 'A 3D tilt makes a card turn slightly toward wherever your mouse is on it. The closer edge looks a bit bigger. Keep the lean small. When the mouse leaves, the card should settle back flat with a soft bounce.',
    prompt: `Add a 3D tilt effect to these cards.
Behaviour: while the pointer is over a card, rotate it toward the pointer, up to 8° on each axis (rotateX from the vertical position, rotateY from the horizontal), with perspective of 800px on the parent. Add a soft white glare that follows the pointer at about 15% opacity. When the pointer leaves, return to flat with a gentle spring (about 400ms, slight overshoot).
Touch: tilt follows the finger while pressing and dragging on the card; a plain tap still opens it.
Performance: transform only; update once per animation frame.
Accessibility: keyboard focus shows a clear outline with no tilt needed; with reduced motion, turn the effect off. ${KEEP}`,
    sources: [MDN('CSS/transform-function/perspective'), 'https://micku7zu.github.io/vanilla-tilt.js/', REDUCED],
  },
  {
    slug: 'hover-lift', name: 'Hover Lift', category: 'hover', aliases: [], terms: ['easing', 'duration'],
    confused: [
      { name: '3D tilt', href: at('tilt'), note: 'leans toward the mouse in 3D. A lift only goes straight up.' },
      { name: 'Elevated button', href: '/library/components/button#elevated', note: 'a button style that always has a shadow. Hover lift is the movement of raising a card when you point at it.' },
    ],
    keywords: ['card rises on hover', 'card lifts up', 'shadow grows on hover', 'card pops up', 'raise on hover', 'float on hover'],
    summary: 'A card rises slightly and its shadow grows when you point at it, showing you can click it.',
    about: 'Hover lift raises a clickable card a tiny bit and makes its shadow deeper, as if it came closer to you. It quietly says “you can click this whole card”. People using the keyboard should see the same lift.',
    prompt: `Add a hover lift to the clickable cards.
Behaviour: on hover and on keyboard focus, the card moves up 4px and its shadow grows larger and softer; on press it settles back down 2px. The whole card is one link.
Timing: 200ms ease-out going up, 150ms coming back.
Accessibility: focus also shows a clear outline; with reduced motion, change only the shadow, without moving the card. ${KEEP}`,
    sources: [MDN('CSS/transition-duration'), MDN('CSS/box-shadow'), REDUCED],
  },
  {
    slug: 'underline-slide', name: 'Underline Slide', category: 'hover', aliases: [], terms: ['easing', 'duration'],
    confused: [
      { name: 'Tabs indicator', href: '/library/components/tabs', note: 'a bar that moves between tabs to show which one is picked. An underline slide only draws in under a link while you point at it.' },
    ],
    keywords: ['animated underline', 'underline grows on hover', 'link underline animation', 'line draws under link', 'nav hover underline'],
    summary: 'A line draws itself under a link, starting from one side, when you point at it.',
    about: 'An underline slide grows a line under a link from left to right when you point at it. It shrinks away when you move off. It is common in menus. Links inside paragraphs should keep their underline all the time, so people can spot them.',
    prompt: `Add an animated underline to the links in my navigation bar.
Behaviour: on hover and keyboard focus, a 2px line in my accent color grows from left to right under the link text; on leave, it shrinks back toward the right. The current page's link keeps its line.
Timing: 250ms ease-out, using transform: scaleX with transform-origin left (then right when leaving).
Accessibility: keyboard focus also shows a clear outline; with reduced motion, show the line instantly with no grow. Links in paragraphs stay underlined at rest. ${KEEP}`,
    sources: [MDN('CSS/transform-origin'), MDN('CSS/transform-function/scaleX'), REDUCED],
  },
  /* ---------- entrance ---------- */
  {
    slug: 'stagger', name: 'Stagger', category: 'entrance', aliases: [], terms: ['easing', 'duration'],
    confused: [
      { name: 'Scroll reveal', href: at('scroll-reveal'), note: 'is about when things appear, as you scroll to them. Stagger is about the short wait between several items appearing.' },
    ],
    keywords: ['one after another', 'cascade animation', 'items appear one by one', 'sequential fade in', 'list animates in', 'delay between items'],
    summary: 'Items in a list appear one after another, with a short wait between each.',
    about: 'Stagger makes each item appear the same way, but a moment after the one before. Your eye then reads the group in order, like dominoes falling. Keep each wait tiny and limit the total, so long lists do not make people wait.',
    prompt: `Animate this list in with a stagger when it first appears.
Behaviour: each item fades in and moves up 12px; each starts 60ms after the one before. Cap the delay so the last item starts within 400ms, however long the list is.
Timing: each item 350ms, ease-out.
Accessibility: content is readable at once if animation is off; with reduced motion, show all items together with a simple fade or none. ${KEEP}`,
    sources: [MDN('CSS/transition-delay'), 'https://m3.material.io/styles/motion/easing-and-duration', REDUCED],
  },
  {
    slug: 'count-up', name: 'Count-up Number', category: 'entrance', aliases: [], terms: ['easing', 'duration'],
    confused: [
      { name: 'Statistic card', href: '/library/components/statistic-card', note: 'the box that shows a key number. Count-up is the effect that runs the number up from zero.' },
      { name: 'Odometer', note: 'digits roll like a car’s mileage counter. A count-up just changes the number quickly.' },
    ],
    keywords: ['animated number', 'number counter', 'counting animation', 'numbers count up', 'stats animate', 'ticker', 'number goes up'],
    summary: 'A number quickly counts up from zero to its real value when it comes into view.',
    about: 'A count-up runs a number from zero to its real value in about a second, slowing down just before it stops. It draws the eye to a few big numbers. Tools that read the page aloud should say only the final number. The page should not jump around as the digits change.',
    prompt: `Animate the headline statistics with a count-up.
Behaviour: when each number first scrolls into view, it counts from 0 to its value (keeping its prefix, suffix and thousands separators, like "$12,400" or "98%"), then stops. Play once.
Timing: 1.2s, ease-out so it slows near the end; update once per animation frame.
Layout: use tabular (fixed-width) numerals and reserve the final width so nothing shifts.
Accessibility: screen readers get the final value only (don't announce every step); with reduced motion, show the final number at once. ${KEEP}`,
    sources: [MDN('API/Window/requestAnimationFrame'), MDN('CSS/font-variant-numeric'), REDUCED],
  },
  {
    slug: 'typewriter', name: 'Typewriter Text', category: 'entrance', aliases: [], terms: ['duration'],
    confused: [
      { name: 'Text scramble', note: 'random letters shuffle until they settle into the word. A typewriter adds one real letter at a time.' },
      { name: 'Streaming text', note: 'AI chat replies show up in pieces as they are written. A typewriter plays back a fixed text just for effect.' },
    ],
    keywords: ['typing animation', 'typing effect', 'text types itself', 'letters appear one by one', 'blinking cursor', 'auto typing headline'],
    summary: 'Text appears one letter at a time beside a blinking line, as if someone is typing it.',
    about: 'A typewriter effect shows a short line one letter at a time. It can swap the ending, like “Build faster” then “Build smarter”. Use it for one short headline only. Tools that read the page aloud should get the whole text at once. The line should not change size and push the page around.',
    prompt: `Add a typewriter effect to the hero headline.
Behaviour: after the page loads, type the last word one character at a time behind a blinking cursor, then pause 1.5s, delete it, and type the next word from this list: [design, build, ship]. Stop after one full cycle and leave the first word showing.
Timing: about 70ms per character typed, 40ms per character deleted; the cursor blinks every 500ms.
Layout: reserve the width of the longest word so nothing shifts.
Accessibility: screen readers get the complete headline once (the animated part is hidden from them); with reduced motion, show the full headline at once with no cursor. ${KEEP}`,
    sources: [MDN('CSS/easing-function#steps_easing_function'), MDN('CSS/@keyframes'), REDUCED],
  },
  /* ---------- ambient ---------- */
  {
    slug: 'marquee', name: 'Marquee', category: 'ambient', aliases: [], terms: ['duration'],
    confused: [
      { name: 'Carousel', href: '/library/components/carousel', note: 'shows one slide at a time and you move between them. A marquee slides a long strip all by itself.' },
      { name: 'Logo cloud', href: '/library/components/logo-cloud', note: 'a still grid of client logos. A marquee is one way to make it move.' },
    ],
    keywords: ['infinite scroll logos', 'scrolling logos', 'logo ticker', 'moving text strip', 'endless scroll banner', 'ticker tape', 'auto scrolling row'],
    summary: 'A strip of logos or text slides sideways forever, looping with no gap.',
    about: 'A marquee is like the news ticker at the bottom of a TV screen. The same content is repeated side by side and slides slowly, so it loops with no jump. Anything that moves for several seconds needs a way to pause it. It should also pause when someone points at it.',
    prompt: `Turn the client logo row into an infinite marquee.
Behaviour: duplicate the logos so the strip is twice as long, and slide it left at a constant speed (one full loop in about 30s, linear) so it repeats with no visible jump. Fade both edges into the background.
Control: pause while hovered or while any logo has keyboard focus, and add a visible Pause/Play button (it moves for more than 5 seconds).
Performance: animate transform only; stop the animation while it's off screen.
Accessibility: the duplicate copy is hidden from screen readers; with reduced motion, show a still, wrapped row of logos instead. ${KEEP}`,
    sources: ['https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', MDN('CSS/animation-play-state'), REDUCED],
  },
];
