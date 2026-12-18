// Sliders family. Names use the W3C ARIA slider pattern and Android's slider docs: track, thumb, tick marks,
// continuous, discrete and range slider. Visual styles (how it looks) and functional variants (what it does) are kept apart.
import type { Family, Variation } from './library.ts';
import { ANDROID_SLIDER, APG_SLIDER } from './library-vocab.ts';

const KEEP = 'Keep it consistent with my existing colors and fonts.';
const BASE = `Behaviour: drag the thumb with mouse, touch or pen; a tap on the track moves the thumb there; the thumb's hit area is at least 44×44px even if it looks smaller.
Keyboard: arrow keys move one step, Page Up/Down ten steps, Home/End go to the ends; show a clear focus indicator on the thumb.
Accessibility: give the slider a visible label and announce its current value (role="slider" with aria-valuenow, or a native range input). ${KEEP}`;

type Extra = { keywords?: string[] };
const style = (id: string, name: string, summary: string, spec: string, x: Extra = {}): Variation => ({
  id, name, dimension: 'style', summary, aliases: [], keywords: x.keywords,
  demo: { slider: { look: id } },
  prompt: `Style my slider as a ${name.toLowerCase()} slider.\nLook: ${spec}\n${BASE}`,
});
const variant = (id: string, name: string, lead: string, summary: string, spec: string, x: Extra = {}): Variation => ({
  id, name, dimension: 'variant', summary, aliases: [], keywords: x.keywords,
  demo: { slider: { variant: id } },
  prompt: `${lead}\n${spec}\nUse my existing slider style.\n${BASE}`,
});

export const SLIDERS: Family = {
  slug: 'slider',
  name: 'Slider / Range',
  category: 'form',
  aliases: [],
  confused: [
    { name: 'Range Slider', href: '/library/components/range-slider', note: 'has two handles to pick a span, like a price range. This one has a single handle.' },
    { name: 'Progress bar', note: 'shows how far along something is. You can look at it but not drag it.' },
    { name: 'Scrollbar', note: 'moves the page up and down. It does not pick a number.' },
    { name: 'Carousel', note: 'a row of pictures you swipe through. Some people call it a “slider”, but it does not pick a number.' },
  ],
  keywords: ['slider', 'range input', 'volume control', 'drag to pick a number', 'choose a value', 'adjust amount'],
  summary: 'A bar with a handle you drag to pick an amount, like volume.',
  about: 'Use a slider when the feel matters more than the exact number, like volume or brightness. If the exact number matters, add a box to type it in.',
  sources: [APG_SLIDER, ANDROID_SLIDER, 'https://component.gallery/components/slider/'],
  variations: [
    /* ---------- visual styles ---------- */
    style('standard', 'Standard', 'A thin line with a round handle. The everyday look.',
      'a thin 4px rounded track in a light neutral, the active track (start to thumb) in my accent colour, and a 20px round thumb in the accent colour with a soft shadow.',
      { keywords: ['default slider', 'thin slider', 'round thumb'] }),
    style('thick', 'Thick track', 'A thick, rounded bar that fills up as you drag, like a phone’s volume.',
      'a tall 16px fully rounded track; the active track fills it in my accent colour; a small white thumb sits inside the bar near the end of the fill.',
      { keywords: ['fat slider', 'volume bar', 'big slider', 'filled bar'] }),
    style('bar', 'Bar thumb', 'The handle is a slim upright bar, with a small gap on each side.',
      'a 4px track; the thumb is a slim vertical bar (4px wide, 28px tall, rounded ends) in my accent colour, with a 6px gap in the track on each side of the thumb.',
      { keywords: ['line thumb', 'vertical handle', 'modern slider'] }),

    /* ---------- functional variants ---------- */
    variant('continuous', 'Continuous', 'Add a continuous slider to choose any value between 0 and 100.',
      'Slides smoothly to any amount, with no stops. Best when the feel matters.',
      'It moves smoothly to any value; show the current value in a small label while dragging.',
      { keywords: ['smooth slider', 'any value', 'free slider'] }),
    variant('discrete', 'Discrete', 'Add a discrete (stepped) slider from 0 to 100 in steps of 10.',
      'Jumps between set stops, shown by little marks. Best when only certain amounts make sense.',
      'While dragging, the thumb snaps to the nearest step; show a small tick mark at each step on the track.',
      { keywords: ['stepped slider', 'steps', 'snap', 'notches', 'tick marks'] }),
  ],
  boards: {
    anatomy: [
      { term: 'track', prompt: 'Make my slider’s track 4px tall, fully rounded, in a light neutral colour, spanning the full width of its container.' },
      { term: 'active-track', prompt: 'Fill my slider’s active track (from the start to the thumb) with my accent colour and keep the rest of the track a light neutral, so the chosen amount reads at a glance.' },
      { term: 'thumb', prompt: 'Make my slider’s thumb a 20px circle in my accent colour with a soft shadow, and grow it slightly while it’s dragged.' },
      { term: 'value-label', prompt: 'Show a value label above my slider’s thumb while it’s dragged or focused: a small rounded bubble with the current number, hidden at rest.' },
      { term: 'tick-marks', prompt: 'Add tick marks to my slider at every step (every 10): small dots on the track, in a contrasting colour where they sit on the active track.' },
      { term: 'hit-area', prompt: 'Make my slider’s thumb easier to grab on touch screens without changing how it looks: keep the visible thumb at its current size, but extend its hit area to at least 44×44px, centred on the thumb.' },
    ],
    states: [
      { term: 'enabled', prompt: 'Keep my slider’s enabled state simple: neutral track, accent active track and thumb. Then make hover, focus, dragged and disabled visible changes from it.' },
      { term: 'hover', prompt: 'Add a hover state to my slider’s thumb: a soft halo of the accent colour at about 12% opacity, about 36px across, and a grab cursor.' },
      { term: 'focus', prompt: 'When my slider is reached with the Tab key, show a focus indicator around the thumb (a 2px outline offset by 3px) and show the value label.' },
      { term: 'dragged', prompt: 'While my slider’s thumb is dragged, enlarge its halo to about 44px, show the value label above it, and use a grabbing cursor.' },
      { term: 'disabled-state', prompt: 'When the setting isn’t available, show my slider in a disabled state: grey track and thumb at about 40% opacity, no dragging, and a short hint explaining why.' },
    ],
    behavior: [
      { term: 'dragging', prompt: 'Make my slider’s thumb follow the pointer exactly while dragging with mouse, touch or pen, keep tracking even if the pointer leaves the slider, and let a tap on the track jump the thumb there.' },
      { term: 'snapping', prompt: 'Make my slider snap to steps of 10 between 0 and 100: while dragging, the thumb jumps to the nearest step, and tick marks show each step.' },
      { term: 'keyboard-increments', prompt: 'Make my slider keyboard accessible: arrow keys change the value by one step, Page Up/Page Down by ten steps, Home and End jump to the minimum and maximum, and the new value is announced to screen readers.' },
      { term: 'commit-on-release', prompt: 'Update the preview live while my slider moves, but only save the setting (and call the server) once the user releases the thumb.' },
    ],
  },
};
