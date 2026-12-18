// Button family: the reference family for the category → family → variation architecture.
// Terms follow Material Design 3 where it has one (filled, tonal, outlined, text, elevated). States and parts live on the vocabulary boards.
import type { Family, Ref, Variation } from './library.ts';
import { KEEP } from './library-vocab.ts';

const ANDROID = 'https://developer.android.com/develop/ui/compose/components/button';
const STATES = 'States: hover lays a faint overlay of the text colour over the button (about 8% opacity); keyboard focus shows a 2–3px outline offset from the edge; pressed deepens the overlay to about 12%; disabled drops to about 40% opacity and blocks clicks.';
const BASE = `Size: at least 44px tall (48px on touch screens), 16–24px side padding, label in sentence case with a clear verb ("Save changes", not "OK").
${STATES}
Accessibility: use a real button element (a link only if it goes to another page), keep text contrast at least 4.5:1, and don't rely on colour alone. ${KEEP}`;

type Extra = { aliases?: Variation['aliases']; refs?: Ref[]; keywords?: string[] };

const style = (id: string, name: string, summary: string, spec: string, x: Extra = {}): Variation => ({
  id, name, dimension: 'style', summary, aliases: x.aliases ?? [], refs: x.refs, keywords: x.keywords,
  demo: { button: { look: id } },
  prompt: `Style my main button as a ${name.toLowerCase()} button.\nLook: ${spec}\n${BASE}`,
});
const variant = (id: string, name: string, lead: string, summary: string, spec: string, x: Extra = {}): Variation => ({
  id, name, dimension: 'variant', summary, aliases: x.aliases ?? [], refs: x.refs, keywords: x.keywords,
  demo: { button: { variant: id } },
  prompt: `${lead}\n${spec}\nUse my existing primary button style.\n${BASE}`,
});
const shape = (id: string, name: string, summary: string, spec: string, x: Extra = {}): Variation => ({
  id, name, dimension: 'shape', summary, aliases: x.aliases ?? [], keywords: x.keywords,
  demo: { button: { shape: id } },
  prompt: `Give my buttons a ${name.toLowerCase()} shape.\nShape: ${spec}\nApply it to every button style so they match, and keep the same height and padding.\n${BASE}`,
});
const anim = (id: string, name: string, summary: string, spec: string, x: Extra = {}): Variation => ({
  id, name, dimension: 'animation', summary, aliases: x.aliases ?? [], refs: x.refs, keywords: x.keywords,
  demo: { button: { anim: id } },
  prompt: `Add a ${name.toLowerCase()} animation to my buttons.\n${spec}\nPerformance: animate transform and opacity only.\nAccessibility: the button works the same without the animation; with reduced motion, turn the movement off. ${KEEP}`,
});

export const BUTTONS: Family = {
  slug: 'button',
  name: 'Button',
  category: 'basic',
  aliases: [],
  confused: [
    { name: 'Link', note: 'takes you to another page. A button does something right here, like save, send or delete.' },
    { name: 'Icon button', href: '/library/components/icon-button', note: 'a button with only a small picture on it and no words.' },
    { name: 'Button group', href: '/library/components/button-group', note: 'a few related buttons stuck together in one row.' },
    { name: 'Floating action button', note: 'a big, round button that floats over the page. It is for the one main action.' },
    { name: 'Chip', note: 'a small rounded label you tap to pick a filter or tag. Chips pick things; buttons do things.' },
  ],
  keywords: ['button', 'cta', 'call to action', 'click', 'press', 'submit', 'action'],
  summary: 'Something you press to make something happen, like save, send or buy.',
  about: 'A button has a look, a job, and ways it reacts when you touch it. You can mix any look with any job. Each mix still needs to react well when hovered, pressed or switched off.',
  sources: [ANDROID, 'https://github.com/material-components/material-web/blob/main/docs/components/button.md', 'https://component.gallery/components/button/', 'https://ant.design/components/button', 'https://chakra-ui.com/docs/components/button', 'https://getbootstrap.com/docs/5.3/components/buttons/'],
  variations: [
    /* ---------- visual styles ---------- */
    style('solid', 'Solid', 'Filled with a bold colour. Use it for the one most important action.',
      'filled background in my accent colour, white or high-contrast text, no border, no shadow. It has the most emphasis, so use one per screen or section.',
      { aliases: [{ name: 'Filled button', source: ANDROID }], keywords: ['filled', 'primary', 'main button', 'colored button'] }),
    style('tonal', 'Tonal', 'A soft, pale colour fill. Important, but calmer than solid.',
      'a soft tinted background (my accent colour at about 15% over the surface) with dark accent-coloured text, no border. Less loud than solid, louder than outline; good for important secondary actions like "Next".',
      { aliases: [{ name: 'Filled tonal button', source: ANDROID }], keywords: ['soft button', 'tinted', 'pastel', 'secondary'] }),
    style('outline', 'Outline', 'Just an outline with nothing inside. Good for Cancel or Back.',
      'transparent background, a 1.5px border in a muted version of the text colour, accent-coloured text. Medium emphasis, for secondary actions like Cancel or Back.',
      { aliases: [{ name: 'Outlined button', source: ANDROID }], keywords: ['border button', 'bordered', 'stroke', 'secondary', 'hollow'] }),
    style('ghost', 'Ghost', 'Plain text until you point at it. The quietest button, for small actions.',
      'no background and no border at rest, accent-coloured text, slightly tighter side padding; a faint background appears on hover. Lowest emphasis, for tertiary actions like "Learn more" or toolbar actions.',
      { aliases: [{ name: 'Text button', source: ANDROID }], keywords: ['text only', 'borderless', 'minimal', 'subtle', 'tertiary', 'link style'] }),
    style('elevated', 'Elevated', 'A light button with a soft shadow, so it stands out from a busy background.',
      'a light surface fill with accent-coloured text and a soft shadow underneath that grows a little on hover. Use it when a button has to stand out from a busy or patterned background.',
      { keywords: ['shadow button', 'raised', 'floating', 'card button'] }),
    style('gradient', 'Gradient', 'Fades from one colour into another. It grabs attention, so it suits sales pages.',
      'a two-colour linear gradient fill (my accent colour to a deeper neighbouring hue, at about 120°) with white text; on hover the gradient slowly shifts across the button. Check text contrast at both ends of the gradient.',
      { refs: [{ section: 'styles', name: 'Gradient' }], keywords: ['colorful', 'two colors', 'fancy', 'vibrant', 'landing page'] }),
    style('glass', 'Glass', 'A see-through button like frosted glass. The colours behind it show through.',
      'a translucent fill (white at about 24% in light mode, near-black at about 40% in dark mode), a 1px light border and a 12px background blur (backdrop-filter, with the -webkit- prefix) so what is behind shows through frosted. Only use it over a colourful background or photo; add a solid fallback where blur isn’t supported.',
      { refs: [{ section: 'styles', name: 'Glassmorphism', slug: 'glassmorphism' }], keywords: ['frosted', 'transparent button', 'blur', 'see-through', 'glassmorphism'] }),
    style('3d', '3D', 'A chunky button with a thick bottom edge. It sinks down when you press it.',
      'a solid fill with a hard, darker bottom edge (a 4px offset shadow in a deeper shade, no blur), so it looks like a physical key. On hover it rises 1px; when pressed it sinks down to cover the edge.',
      { refs: [{ section: 'styles', name: 'Skeuomorphism' }], keywords: ['pushable', 'chunky', 'game button', 'keyboard key', 'tactile', 'physical'] }),

    /* ---------- functional variants ---------- */
    variant('icon', 'Icon + label', 'Add a button with an icon before its label.', 'A small picture beside the words, so people understand it faster.',
      'Put an 18–20px icon on the left of the label with an 8px gap, vertically centred. The icon is decorative (hidden from screen readers) because the label already says what happens. For forward actions like "Next", put the icon after the label.',
      { keywords: ['leading icon', 'trailing icon', 'button with icon', 'plus button'] }),
    variant('loading', 'Loading', 'Make my submit button show a loading state while it works.', 'Shows a spinning circle while it works, and ignores extra clicks.',
      'When pressed, replace the label with a small spinner and "Saving…", keep the button the same width (no layout jump), and ignore further clicks until the work finishes. Then bring the label back, or show "Saved ✓" for a moment first. Announce the change politely to screen readers.',
      { keywords: ['spinner in button', 'busy', 'submitting', 'progress', 'saving'] }),
    variant('toggle', 'Toggle', 'Add a toggle button that stays on or off.', 'Stays switched on or off, like Save and Saved, or Follow and Following.',
      'Off: outlined with an outline icon; on: filled with a filled icon and an updated label ("Save" → "Saved"). Expose the state with aria-pressed so screen readers announce it. Use a switch instead for settings that take effect immediately.',
      { keywords: ['on off button', 'follow button', 'like button', 'favorite', 'bookmark', 'selected'] }),
    variant('split', 'Split', 'Add a split button: a main action plus a menu of related ones.', 'A main button joined to a small arrow that opens a list of related choices.',
      'Two joined parts in one shape with a thin divider: the main action on the left ("Save") and a narrow chevron part on the right that opens a menu of related actions ("Save as…", "Save a copy"). Give the chevron its own label ("More save options"); the menu closes on Esc, outside click or choosing an item, and returns focus to the chevron.',
      { keywords: ['dropdown button', 'button with menu', 'more options', 'chevron', 'arrow button'] }),
    variant('full', 'Full-width', 'Make the main button full-width.', 'Stretches all the way across. Common at the bottom of forms and phone screens.',
      'Stretch the button to fill its container’s width, usually at the bottom of a form or a mobile screen. Keep the label centred, at least 48px tall on touch screens, and cap the width at about 480px on large screens.',
      { aliases: [{ name: 'Block button', source: 'https://getbootstrap.com/docs/5.3/components/buttons/' }], keywords: ['wide button', 'stretch', 'block', 'bottom button', 'mobile cta'] }),

    /* ---------- shapes ---------- */
    shape('pill', 'Pill', 'Ends are fully rounded, like a pill. Friendly, and common in phone apps.',
      'fully rounded ends (corner radius at least half the height, e.g. 999px), so the sides are semicircles.',
      { keywords: ['rounded', 'capsule', 'stadium', 'fully rounded', 'round button'] }),
    shape('rounded', 'Rounded', 'Slightly rounded corners. The safe choice for most apps and sites.',
      'gently rounded corners of about 8–12px (roughly a quarter of the height).',
      { keywords: ['rounded corners', 'soft corners', 'default shape'] }),
    shape('sharp', 'Sharp', 'Square corners. Feels sharp, serious and exact.',
      'square or nearly square corners (0–2px radius). Pairs well with strong typography and grid layouts.',
      { keywords: ['square', 'square corners', 'no radius', 'boxy', 'brutalist'] }),

    /* ---------- animations ---------- */
    anim('press', 'Press scale', 'Shrinks a little when pressed, so it feels like a real button.',
      'On press, scale the button down to about 96% in 100ms (ease-out), and back to 100% on release in about 200ms.',
      { keywords: ['shrink on click', 'tap feedback', 'squish', 'click animation'] }),
    anim('ripple', 'Ripple', 'A circle spreads out from the spot you pressed, like a ripple in water.',
      'On press, a circle of the text colour at about 25% opacity grows from the exact point touched until it covers the button (about 500ms, ease-out) while fading out. Clip it to the button’s shape.',
      { keywords: ['material click', 'wave on click', 'splash', 'ink', 'click effect'] }),
    anim('lift', 'Hover lift', 'Floats up a little when you point at it.',
      'On hover, move the button up 2–3px and grow its shadow over 200ms (ease-out); on press, it settles back down. On touch screens, show the lift only while pressed.',
      { keywords: ['raise on hover', 'float', 'rise', 'hover animation'] }),
    anim('shine', 'Shine sweep', 'A streak of light glides across it once when you point at it.',
      'On hover (or press on touch screens), a soft diagonal band of light (white at about 35% opacity, angled about 20°) sweeps once across the button from left to right in about 600ms. Clip it to the button’s shape and don’t loop it.',
      { keywords: ['shimmer', 'gloss', 'light sweep', 'glint', 'shiny'] }),
    anim('success', 'Success morph', 'Turns into a spinning circle, then a tick, then goes back.',
      'After a press, swap the label for a spinner while working, then shrink the button into a circle with a check mark in a success colour (about 300ms per step), hold for about 1.5 seconds, and return to the original shape. Announce "Sent" to screen readers.',
      { keywords: ['loading to check', 'submit animation', 'done animation', 'checkmark', 'morph'] }),
    anim('magnetic', 'Magnetic', 'Drifts toward your mouse arrow when it gets close, then bounces back.',
      'Within about 100px of the cursor, move the button 30–40% of the way toward it (capped at about 20px), then spring back with a slight overshoot when the cursor leaves (350ms, cubic-bezier(.34,1.56,.64,1)). On touch screens, it follows the finger while pressed.',
      { refs: [{ section: 'motion', name: 'Magnetic Button', slug: 'magnetic-button' }], keywords: ['magnetic hover', 'follows mouse', 'attracts', 'cursor'] }),
  ],
  boards: {
    anatomy: [
      { term: 'container', prompt: 'Give my primary button a solid container in my accent colour with a 12px corner radius. Keep the label and icon as they are.' },
      { term: 'label', prompt: 'Rewrite my button labels as short verbs in sentence case (“Save changes”, “Send invite”), keep each on one line, and never cut them off.' },
      { term: 'leading-icon', prompt: 'Add an 18px leading icon before the label on my “New project” button, with an 8px gap, in the label’s colour. Hide the icon from screen readers, since the label already says it.' },
      { term: 'padding', prompt: 'Give my buttons 20px of horizontal padding and 12px of vertical padding so the label isn’t cramped. Keep the font size the same.' },
      { term: 'corner-radius', prompt: 'Set the corner radius of all my buttons to 12px, and make the main call-to-action a pill (fully rounded ends). Change nothing else.' },
      { term: 'state-layer', prompt: 'Add a state layer to my buttons: on hover, overlay the label colour at 8% opacity; on keyboard focus 10%; while pressed 12%. Don’t change the button’s base colour.' },
      { term: 'focus-indicator', prompt: 'Show a focus indicator on my buttons when they’re reached with the Tab key: a 2–3px outline in a contrasting colour, 3px outside the edge. Use :focus-visible so mouse clicks don’t show it, and never remove it.' },
      { term: 'hit-area', prompt: 'Make my small buttons easier to tap without changing how they look: extend each button’s hit area to at least 44×44px with invisible padding, and keep at least 8px between neighbouring buttons.' },
    ],
    states: [
      { term: 'enabled', prompt: 'Define the enabled (resting) state of my buttons first: full colour, normal cursor. Then make hover, focus, pressed and disabled visible changes from it.' },
      { term: 'hover', prompt: 'Add a hover state to my buttons: a faint overlay of the label colour (about 8%) and a pointer cursor, with a 150ms transition. Don’t put any information only on hover.' },
      { term: 'focus', prompt: 'Give my buttons a focus state for keyboard users: keep the button as it is and add a 2–3px focus indicator outline offset by 3px, shown only for keyboard focus.' },
      { term: 'pressed', prompt: 'Add a pressed state to my buttons: deepen the overlay to about 12% and scale to 97% while held, so the press feels instant.' },
      { term: 'disabled-state', prompt: 'Show my Submit button in a disabled state until the form is complete: about 40% opacity, no hover or press effect, clicks blocked, and a short hint nearby saying what’s missing.' },
      { term: 'loading-state', prompt: 'When my Save button is pressed, put it in a loading state: swap the label for a small spinner and “Saving…”, keep the button’s width fixed so nothing jumps, block extra clicks, and announce it to screen readers.' },
      { term: 'success-state', prompt: 'When saving succeeds, show a success state on the button: a check mark and “Saved” in a success colour for about 1.5 seconds, then return to the normal label.' },
    ],
  },
  flow: {
    name: 'Save flow',
    summary: 'One press goes through five steps. Each step has a name you can ask for.',
    steps: [
      { term: 'enabled', label: 'Default' },
      { term: 'pressed', label: 'Pressed' },
      { term: 'loading-state', label: 'Loading' },
      { term: 'success-state', label: 'Success' },
      { term: 'toast', label: 'Toast' },
    ],
    prompt: `Build a save flow for my main “Save changes” button:
1. Default (enabled state): my primary button style.
2. Pressed state: on press, deepen the overlay to about 12% and scale to 97% so it responds at once.
3. Loading state: swap the label for a small spinner and “Saving…”, keep the button’s width fixed, and block repeat presses.
4. Success state: when the save succeeds, show a check mark and “Saved” in a success colour for about 1.5 seconds, then return to the default label.
5. Toast: at the same moment, show a toast at the bottom of the screen saying “Changes saved”, visible for about 4 seconds, with a close button.
If the save fails, return the button to default and show an error message instead. Announce each change to screen readers, and skip the motion (keep the state changes) when reduced motion is on.`,
  },
};
