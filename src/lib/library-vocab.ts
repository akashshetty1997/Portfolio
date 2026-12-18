// Vocabulary: one shared definition per term. Families point at terms from their boards with their own prompts.
// Names follow W3C/WAI, Android and WCAG wording where those confirm them; an alias is listed only with its source.
import type { Alias } from './library.ts';

/** Ends every prompt that styles something, so the AI matches the user's existing design. */
export const KEEP = 'Keep it consistent with my existing colors, fonts and corner radius.';
export const APG_SLIDER = 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/';
export const ANDROID_SLIDER = 'https://developer.android.com/develop/ui/compose/components/slider';
const TOUCH = 'https://support.google.com/accessibility/android/answer/7101858';

/** Groups of the Interaction & UX section, in sidebar order. Terms with `ux` get their own page there. */
export const TERM_GROUPS = [
  { id: 'touch', label: 'Touch & pointer' },
  { id: 'focus', label: 'Keyboard & focus' },
  { id: 'readers', label: 'Screen readers' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'behavior', label: 'Behavior' },
  { id: 'motion', label: 'Motion & timing' },
] as const;
export type TermGroup = (typeof TERM_GROUPS)[number]['id'];

export type Term = {
  id: string;
  /** The professional name, the word to use with an AI agent. */
  name: string;
  aka?: Alias[];
  /** A beginner-friendly explanation in one or two sentences. */
  plain: string;
  /** Optional extra for the curious, shown on request. */
  detail?: string;
  /** Problems in everyday words, so search finds the term from the symptom. */
  problems: string[];
  related: string[];
  ux?: TermGroup;
  /** A component family this term is the name of (links there instead of a term page). */
  family?: string;
  /** The family whose board a search for this term should open, when several boards use it. */
  home?: string;
  /** Labels for the before-and-after comparison; the demo itself is keyed by term id. */
  compare?: { before: string; after: string; how: string };
  /** A prompt for any element, shown on the term's own page. */
  prompt?: string;
  sources?: string[];
};

const t = (x: Term) => x;
const WCAG_HOVER = 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html';
const APG_TOOLTIP = 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/';

export const TERMS: Term[] = [
  /* ---------- parts: buttons ---------- */
  t({ id: 'container', name: 'Container', plain: 'The background shape that holds the content, like the box behind a button’s text or the square of a checkbox.', problems: ['button background', 'button box', 'button color', 'the shape behind the text'], related: ['padding', 'corner-radius', 'state-layer'] }),
  t({ id: 'label', name: 'Label', plain: 'The visible text that says what something is or does, like “Email address” above a box. On a button, start with a verb: “Save changes”, not “OK”.', problems: ['button text', 'what the button says', 'button wording'], related: ['leading-icon', 'container'] }),
  t({ id: 'leading-icon', name: 'Leading icon', plain: 'A small icon before the label that hints at the action. One after the label is a trailing icon.', problems: ['icon in button', 'icon before text', 'plus sign on button', 'icon next to the text'], related: ['label', 'padding'] }),
  t({ id: 'padding', name: 'Padding', plain: 'The empty space inside the container, between its edge and the content. More padding makes a roomier, calmer button.', detail: 'Padding is inside the edge. Space outside the edge, between two elements, is called margin or gap.', problems: ['button feels cramped', 'text too close to the edge', 'make the button bigger', 'more space inside the button'], related: ['container', 'hit-area'] }),
  t({ id: 'corner-radius', name: 'Corner radius', plain: 'How rounded the corners are. No rounding is square. Rounding it all the way makes a pill shape.', problems: ['rounded corners', 'round button', 'square corners', 'pill shape', 'make corners less sharp'], related: ['container'] }),

  /* ---------- parts: sliders ---------- */
  t({ id: 'track', name: 'Track', home: 'slider', aka: [{ name: 'Rail', source: APG_SLIDER }], plain: 'The bar the thumb slides along. On a slider it is the whole range, from lowest to highest. On a switch it is the pill shape.', problems: ['slider line', 'the bar of the slider', 'slider background line', 'switch background', 'toggle pill'], related: ['active-track', 'thumb', 'tick-marks'], sources: [APG_SLIDER, ANDROID_SLIDER] }),
  t({ id: 'active-track', name: 'Active track', plain: 'The filled part of the track, from the start up to the thumb. It shows how much you’ve chosen at a glance.', problems: ['slider fill', 'colored part of the slider', 'progress part of the slider'], related: ['track', 'thumb'] }),
  t({ id: 'thumb', name: 'Thumb', home: 'slider', plain: 'The part that moves. On a slider you drag it to pick a value. On a switch it slides across when you flip it.', problems: ['switch knob', 'toggle circle', 'slider circle', 'slider dot', 'slider knob', 'the round thing you drag', 'slider handle'], related: ['hit-area', 'track', 'value-label'], sources: [APG_SLIDER, ANDROID_SLIDER] }),
  t({ id: 'value-label', name: 'Value label', plain: 'A small bubble or number that shows the exact value, often only while you drag.', problems: ['show the number on the slider', 'slider tooltip', 'see the exact value', 'number above the slider'], related: ['thumb', 'dragged'] }),
  t({ id: 'tick-marks', name: 'Tick marks', plain: 'Small marks along the track at each allowed value on a stepped slider.', problems: ['dots on the slider', 'marks on the slider', 'show the steps'], related: ['snapping', 'track'], sources: [ANDROID_SLIDER] }),

  /* ---------- states ---------- */
  t({ id: 'enabled', name: 'Enabled state', plain: 'The normal, resting look when nothing is happening. Every other state is a visible change from this one.', problems: ['default look', 'normal state', 'resting state'], related: ['hover', 'pressed', 'disabled-state'] }),
  t({ id: 'hover', name: 'Hover state', plain: 'How it looks while your mouse is over it. Phones have no hover, so never hide information here.', problems: ['change when mouse is over', 'mouse over effect', 'react when hovering'], related: ['state-layer', 'pressed'] }),
  t({ id: 'focus', name: 'Focus state', plain: 'How it looks when reached with the keyboard’s Tab key. A ring or outline shows where you are.', problems: ['keyboard selected', 'tab to the button'], related: ['focus-indicator', 'keyboard-increments'] }),
  t({ id: 'pressed', name: 'Pressed state', plain: 'How it looks while it is held down. It should react right away, in a blink.', problems: ['click feels dead', 'no feedback on click', 'tap does nothing visible'], related: ['state-layer', 'hover'] }),
  t({ id: 'dragged', name: 'Dragged state', plain: 'How it looks while you drag it: usually a bigger glow around the thumb and the value shown.', problems: ['while dragging the slider', 'slider look when moving'], related: ['dragging', 'value-label', 'pressed'] }),
  t({ id: 'success-state', name: 'Success state', plain: 'A short confirmation on the control itself that the action worked, like a check mark, before it goes back to normal.', problems: ['show it worked', 'confirm the save', 'check mark after saving', 'done feedback'], related: ['loading-state', 'toast'] }),
  t({
    id: 'disabled-state', name: 'Disabled state', ux: 'feedback',
    plain: 'The action isn’t available right now, so it looks faded and doesn’t respond. If the reason isn’t obvious, say why nearby.',
    problems: ['greyed out button', 'can’t click the button', 'button not available until form filled', 'make it unclickable', 'faded slider'],
    related: ['enabled', 'loading-state'],
    prompt: 'Show this control in a disabled state when the action isn’t available: about 40% opacity, no hover or press effects, clicks and drags blocked, and a short hint nearby that says what’s needed to enable it.',
    sources: ['https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'],
  }),
  t({
    id: 'loading-state', name: 'Loading state', ux: 'feedback',
    plain: 'Shows the app is busy after you press something, often with a spinner. People then wait instead of pressing again.',
    problems: ['button doesn’t show it’s working', 'nothing happens after click', 'people click twice', 'double submit', 'show a spinner', 'show progress while saving'],
    related: ['success-state', 'disabled-state'],
    compare: { before: 'No loading state', after: 'With a loading state', how: 'Press each Save button. On the left, nothing tells you it’s working, so you want to press again.' },
    prompt: 'While this action is running, show a loading state: a small spinner with a short label like “Saving…”, keep the element’s size fixed so nothing jumps, block repeat presses, and announce the change to screen readers.',
    sources: ['https://www.nngroup.com/articles/progress-indicators/'],
  }),
  t({ id: 'toast', name: 'Toast', family: 'toast', plain: 'A small message that pops up after an action, like “Changes saved”, then disappears on its own.', problems: ['saved message', 'popup message after saving'], related: ['success-state'],
    prompt: 'After the save succeeds, show a toast at the bottom of the screen: “Changes saved” with a check icon, visible for about 4 seconds, with a close button, announced politely to screen readers.' }),

  /* ---------- interaction & UX ---------- */
  t({
    id: 'hit-area', name: 'Hit area', ux: 'touch', aka: [{ name: 'Touch target', source: TOUCH }],
    plain: 'The invisible area around a button that still counts as a tap or click. Think of the doorbell area around a small button.',
    detail: 'Make it at least as big as a fingertip, even if the thing you see is smaller. Accessibility guidelines ask for this.',
    problems: ['make slider easier to drag on mobile', 'hard to tap on phone', 'small button hard to press', 'thumb hard to grab', 'easier to tap', 'missed taps', 'tiny icon hard to click', 'fat finger'],
    related: ['thumb', 'padding', 'pressed'],
    compare: { before: 'Hit area = just the thumb', after: 'Bigger hit area, same thumb', how: 'Try to grab each thumb, especially on a phone. They look the same, but only one has a bigger invisible hit area.' },
    prompt: 'Make this element easier to tap without changing how it looks: extend its hit area to at least 44×44px (48×48 on Android) with invisible padding or a pseudo-element, and keep at least 8px between neighbouring targets.',
    sources: [TOUCH, 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html'],
  }),
  t({
    id: 'focus-indicator', name: 'Focus indicator', ux: 'focus',
    plain: 'The outline that shows where the keyboard is. It is often a ring around the thing. Without it, keyboard users get lost.',
    problems: ['outline when tabbing', 'can’t see where I am with keyboard', 'blue outline on click', 'remove ugly outline', 'keyboard navigation hard to follow'],
    related: ['focus', 'state-layer'],
    compare: { before: 'Focus indicator removed', after: 'With a focus indicator', how: 'Click into the box, then press Tab a few times. On the left you can’t tell which button is selected.' },
    prompt: 'Show a clear focus indicator on every interactive element when it’s reached with the keyboard: a 2–3px outline in a contrasting colour, offset 2–3px from the edge. Show it only for keyboard focus (:focus-visible) and never remove it.',
    sources: ['https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html', 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html'],
  }),
  t({
    id: 'state-layer', name: 'State layer', ux: 'feedback',
    plain: 'A faint see-through tint that shows on a button when you point at it, tab to it or press it. It shows the button is reacting.',
    detail: 'The tint gets a little stronger when you press. It works on any background colour.',
    problems: ['button doesn’t react on hover', 'no hover effect', 'button feels flat', 'nothing changes when I press'],
    related: ['hover', 'pressed', 'focus-indicator'],
    compare: { before: 'No state layer', after: 'With a state layer', how: 'Point at and press each button. The left one gives no sign that it is responding.' },
    prompt: 'Add a state layer to this control: on hover, overlay its text colour at about 8% opacity; on keyboard focus about 10%; while pressed about 12%. Keep the base colour unchanged and transition the overlay in 150ms.',
    sources: ['https://m3.material.io/foundations/interaction/states/state-layers'],
  }),
  t({
    id: 'snapping', name: 'Snapping', ux: 'behavior',
    plain: 'The value jumps to the nearest allowed step, like 0, 10, 20, instead of stopping anywhere in between.',
    detail: 'A slider that snaps moves in steps. One that doesn’t move smoothly.',
    problems: ['slider jumps in steps', 'only allow round numbers', 'slider stops at fixed points', 'stepped slider'],
    related: ['tick-marks', 'keyboard-increments'],
    compare: { before: 'Continuous', after: 'Snaps to steps of 10', how: 'Drag each thumb and watch the value.' },
    prompt: 'Make this snap to fixed steps: while dragging (or on release), move to the nearest allowed position instead of stopping anywhere, and show where the steps are.',
    sources: [ANDROID_SLIDER],
  }),
  t({
    id: 'commit-on-release', name: 'Update on release', ux: 'behavior',
    plain: 'The app waits until you let go before using the new value. It doesn’t react to every tiny move. This suits slow jobs like saving or searching.',
    detail: 'The screen can still change while you drag. The slow work happens once, when you let go.',
    problems: ['saves too often while dragging', 'slider slow and laggy', 'too many requests while dragging', 'only save when I let go'],
    related: ['dragging', 'snapping'],
    compare: { before: 'Saves on every move', after: 'Saves on release', how: 'Drag each slider and count how many times it would save.' },
    prompt: 'Update the preview live while the value changes, but only save it (and call the server) once the user releases the control.',
    sources: ['https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/change_event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event'],
  }),

  /* ---------- batch 1: basic components ---------- */
  t({ id: 'button', name: 'Button', family: 'button', plain: 'A control people press to make something happen, like saving or sending.', problems: ['clickable button'], related: ['label', 'container'] }),
  t({ id: 'divider', name: 'Divider', family: 'divider', plain: 'A thin line that separates groups of content or items.', problems: ['line between items'], related: ['stroke', 'inset'] }),
  t({ id: 'avatar', name: 'Avatar', family: 'avatar', plain: 'A small picture, initials or icon that stands for a person or account.', problems: ['profile picture'], related: ['fallback', 'status-indicator'] }),
  t({
    id: 'accessible-name', name: 'Accessible name', ux: 'readers',
    plain: 'The words a screen reader says out loud for a button. An icon-only button shows no words, so it needs a hidden name like “Delete”.',
    detail: 'Name the action, not the picture. Say “Delete”, not “Trash icon”.',
    problems: ['screen reader says button', 'icon button has no label', 'blind users can’t tell what it does', 'icon only button accessible'],
    related: ['decorative', 'glyph', 'focus-indicator'],
    prompt: 'Give this control an accessible name that says what it does (for example “Delete draft”), using its visible text where there is any, or a hidden label where there isn’t. Don’t describe the picture.',
    sources: ['https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/'],
  }),
  t({ id: 'decorative', name: 'Decorative', plain: 'Only there for looks. Hide it from screen readers so they don’t read it out; if it means something, give it a hidden name instead.', problems: ['screen reader reads icons', 'hide icon from screen reader'], related: ['accessible-name', 'glyph'] }),
  t({ id: 'glyph', name: 'Glyph', plain: 'The drawing of an icon itself: the shape inside its box.', problems: ['icon drawing', 'icon shape'], related: ['bounding-box', 'stroke'] }),
  t({ id: 'bounding-box', name: 'Bounding box', plain: 'The invisible square an icon is drawn in. Icons share one box size, so they line up and look the same size.', problems: ['icons different sizes', 'icons not aligned', 'icons look uneven'], related: ['glyph', 'padding'] }),
  t({ id: 'stroke', name: 'Stroke', plain: 'A line itself: its thickness and colour. Used for dividers, borders and line icons.', problems: ['line too thick', 'thin line', 'border thickness', 'icons look heavy'], related: ['inset', 'glyph'] }),
  t({ id: 'selected', name: 'Selected state', plain: 'Shows something is chosen or switched on, like a filled heart or a checked filter. It stays until pressed again.', problems: ['show which one is chosen', 'toggle on look', 'active filter look'], related: ['pressed', 'hover'] }),
  t({ id: 'gap', name: 'Gap', plain: 'The empty space between items in a row or column. Padding is inside an item; gap is between items.', problems: ['space between buttons', 'items too close together', 'spacing between cards'], related: ['padding', 'margin'] }),
  t({ id: 'margin', name: 'Margin', plain: 'The space outside something’s edge that keeps other things away from it.', problems: ['space around the line', 'too close to the text above'], related: ['padding', 'gap'] }),
  t({ id: 'inset', name: 'Inset', plain: 'Starts after an indent instead of touching the edge, like a divider that lines up with text rather than the screen edge.', problems: ['divider should not go full width', 'line indented', 'line up with text'], related: ['divider', 'margin'] }),
  t({ id: 'anchor', name: 'Anchor', plain: 'The thing a smaller piece is attached to: the icon a badge sits on, or the button a tooltip points at.', problems: ['what the badge sits on'], related: ['placement', 'trigger'] }),
  t({ id: 'count', name: 'Count', plain: 'The number inside a badge, such as how many messages are unread.', problems: ['number on icon', 'unread number', 'notification number'], related: ['overflow-count', 'anchor'] }),
  t({ id: 'overflow-count', name: 'Overflow count', plain: 'A short number like “+3” or “99+” that stands in for items that don’t fit.', problems: ['too many avatars', 'number too big for badge', 'show plus more', '99 plus'], related: ['count', 'overlap'] }),
  t({ id: 'status-indicator', name: 'Status indicator', plain: 'A small coloured dot on an avatar that shows someone’s status, such as online or away. Also say it in words, for people who can’t tell colours apart.', problems: ['online dot', 'green dot on profile picture', 'show who is online'], related: ['avatar', 'ring'] }),
  t({ id: 'fallback', name: 'Fallback', plain: 'What shows when the real thing is missing or fails to load, like initials when there’s no profile photo.', problems: ['broken image', 'no profile picture', 'image fails to load'], related: ['initials', 'image'] }),
  t({ id: 'initials', name: 'Initials', plain: 'The first letters of someone’s name, shown in place of a photo.', problems: ['letters instead of photo'], related: ['fallback', 'image'] }),
  t({ id: 'image', name: 'Image', plain: 'The photo or picture itself, cropped to fill its shape.', problems: ['profile photo', 'photo stretched'], related: ['fallback', 'corner-radius'] }),
  t({ id: 'overlap', name: 'Overlap', plain: 'Items stacked so each covers part of the one before it, which fits more into a row.', problems: ['stacked avatars', 'avatars on top of each other', 'faces overlapping'], related: ['ring', 'overflow-count'] }),
  t({ id: 'ring', name: 'Ring', plain: 'A thin border in the background colour around each item, so overlapping shapes stay visibly separate.', problems: ['border around avatar', 'avatars blend together'], related: ['overlap', 'stroke'] }),
  t({ id: 'trigger', name: 'Trigger', plain: 'The thing you point at, tab to or press to open something else, like a tooltip or a menu.', problems: ['what opens the tooltip', 'element that opens a popup'], related: ['anchor', 'placement'] }),
  t({ id: 'tooltip-arrow', name: 'Arrow', plain: 'The small triangle that points from a tooltip or popover to its trigger.', problems: ['little triangle on tooltip', 'pointer on popup'], related: ['placement', 'trigger'] }),
  t({ id: 'placement', name: 'Placement', plain: 'Where a pop-up appears next to the thing that opened it: top, bottom, left or right. Good ones flip side when there isn’t room.', problems: ['tooltip goes off screen', 'popup appears in the wrong place', 'badge position'], related: ['tooltip-arrow', 'anchor'] }),
  t({ id: 'show-delay', name: 'Show delay', plain: 'A short wait, about half a second, before a tooltip appears, so it doesn’t flash while the mouse passes by.', problems: ['tooltip appears too fast', 'tooltip flickers', 'tooltips pop up everywhere'], related: ['hover', 'opens-on-focus'] }),
  t({ id: 'opens-on-focus', name: 'Opens on focus', plain: 'Also appears when you reach it with the keyboard’s Tab key, not only when you point at it with a mouse.', problems: ['tooltip not shown with keyboard'], related: ['focus', 'dismissible'], sources: [APG_TOOLTIP] }),
  t({ id: 'hoverable', name: 'Hoverable', plain: 'You can move your mouse onto the tooltip to read it without it disappearing.', problems: ['tooltip disappears when I move to it'], related: ['dismissible', 'show-delay'], sources: [WCAG_HOVER] }),
  t({
    id: 'dismissible', name: 'Dismissible', ux: 'behavior',
    plain: 'You can close it with the Escape key, without moving your mouse away.',
    detail: 'Accessibility guidelines ask for this. A popup should stay until you close it or no longer need it.',
    problems: ['tooltip covers content', 'can’t close the tooltip', 'close popup with escape'],
    related: ['hoverable', 'opens-on-focus'],
    prompt: 'Make this pop-up content dismissible: pressing Escape closes it without moving the pointer or focus, and it stays open while the pointer is over it.',
    sources: [WCAG_HOVER],
  }),
  t({ id: 'long-press', name: 'Long press', plain: 'Pressing and holding on a touch screen. Phones have no hover, so this is how tooltips and extra options usually appear.', problems: ['tooltip on mobile', 'hover on phone', 'press and hold'], related: ['hover', 'show-delay'] }),
  t({ id: 'remove-button', name: 'Remove button', plain: 'A small × inside a chip or tag that deletes it.', problems: ['x on tag', 'delete a tag', 'remove a filter'], related: ['hit-area', 'accessible-name'] }),
  t({ id: 'heading', name: 'Heading', plain: 'A title that names a section. Headings have levels: H1 is the page title, H2 a section, H3 a part of it.', problems: ['title text', 'section title', 'make titles stand out'], related: ['font-weight', 'body-text'] }),
  t({ id: 'body-text', name: 'Body text', plain: 'The main text you read, like paragraphs. It is sized to be comfortable to read, not to grab attention.', problems: ['paragraph text', 'text too small to read'], related: ['line-height', 'line-length'] }),
  t({ id: 'font-weight', name: 'Font weight', plain: 'How thick the letters are, from thin to regular to bold to extra heavy.', problems: ['make text bolder', 'text too thin', 'thicker letters'], related: ['heading', 'letter-spacing'] }),
  t({ id: 'line-height', name: 'Line height', plain: 'How much up-and-down room each line of text gets. Lines with a bit of air between them are easier to read.', problems: ['lines too close together', 'text cramped', 'space between lines'], related: ['body-text', 'line-length'], sources: ['https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html'] }),
  t({ id: 'letter-spacing', name: 'Letter spacing', plain: 'The space between letters. Big headings often look better slightly tighter; small all-caps labels need it looser.', problems: ['letters too close', 'spread out letters', 'tight heading'], related: ['font-weight', 'heading'] }),
  t({ id: 'line-length', name: 'Line length', plain: 'How many letters fit on one line. Not too many is easiest to read. Very wide paragraphs on big screens are tiring.', problems: ['text too wide', 'paragraph hard to read on desktop', 'lines too long'], related: ['body-text', 'line-height'] }),

  /* ---------- behaviour: sliders ---------- */
  t({ id: 'dragging', name: 'Dragging', plain: 'Press, move and let go to change the value. The thumb should follow your finger exactly, with no lag.', problems: ['slider is jumpy', 'slider lags behind finger', 'slider stops when finger leaves'], related: ['dragged', 'hit-area', 'commit-on-release'] }),
  t({ id: 'keyboard-increments', name: 'Keyboard increments', plain: 'How far the value moves for each key press. Arrow keys move one step. Page Up and Page Down jump further. Home and End go to the ends.', problems: ['use slider with keyboard', 'arrow keys on slider', 'slider not keyboard accessible'], related: ['focus', 'snapping'], sources: [APG_SLIDER] }),

  /* ---------- motion & timing ---------- */
  t({
    id: 'easing', name: 'Easing', ux: 'motion', aka: [{ name: 'Timing function', source: 'https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function' }],
    plain: 'How the speed changes during an animation. Ease-out starts fast and slows at the end, which feels natural. Linear never changes speed and feels robotic.',
    detail: 'Things that appear should slow down as they arrive. Things that leave should speed up as they go.',
    problems: ['animation feels robotic', 'animation feels stiff', 'make the animation smoother', 'animation feels unnatural', 'slow down at the end'],
    related: ['duration', 'spring'],
    compare: { before: 'Linear', after: 'Ease-out', how: 'Press Play. Both take the same time. Only the way the speed changes is different.' },
    prompt: 'Use ease-out easing (cubic-bezier(.2,.7,.2,1)) for elements entering or reacting to the user, ease-in for elements leaving, and never linear except for continuous loops.',
    sources: ['https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function', 'https://m3.material.io/styles/motion/easing-and-duration'],
  }),
  t({
    id: 'duration', name: 'Duration', ux: 'motion',
    plain: 'How long an animation takes. Small changes feel right at about a quarter of a second. Much longer feels slow.',
    detail: 'Small things like a switch should be quick. Big things like a full screen can take up to half a second. Things leaving can be a bit faster than things arriving.',
    problems: ['animation too slow', 'animation feels sluggish', 'interface feels slow', 'animation too fast', 'how long should an animation be'],
    related: ['easing', 'spring'],
    compare: { before: 'Almost a second', after: 'A quarter of a second', how: 'Press Play and notice which one makes you wait.' },
    prompt: 'Keep animation durations short: 150–200ms for small changes like hovers and toggles, 250–300ms for menus and cards, at most 500ms for full-screen moves; exits slightly faster than entrances.',
    sources: ['https://developer.mozilla.org/en-US/docs/Web/CSS/transition-duration', 'https://m3.material.io/styles/motion/easing-and-duration'],
  }),
  t({
    id: 'spring', name: 'Spring', ux: 'motion', aka: [{ name: 'Spring animation', source: 'https://developer.apple.com/documentation/swiftui/spring' }],
    plain: 'Motion like a real spring. It moves fast, goes a little too far, then settles back. It feels physical and playful.',
    detail: 'A springy move is set by how stiff and how bouncy it is, not by a set time. More bounce means it wobbles more before it stops.',
    problems: ['bouncy animation', 'make it feel springy', 'overshoot and settle', 'playful animation', 'animation feels flat'],
    related: ['easing', 'duration'],
    compare: { before: 'Ease-out', after: 'Spring', how: 'Press Play and watch the end of each move.' },
    prompt: 'Animate this with a spring: fast at the start, a small overshoot past the target, then settle (about 400ms, low bounce; in CSS, cubic-bezier(.34,1.56,.64,1)). Keep the bounce subtle and turn it off for reduced motion.',
    sources: ['https://developer.apple.com/documentation/swiftui/spring', 'https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function'],
  }),

  /* ---------- form & input ---------- */
  t({ id: 'placeholder', name: 'Placeholder', plain: 'Grey example text inside an empty box, like “name@example.com”. It vanishes when you type, so it can’t replace the label.', problems: ['grey text in input', 'hint text inside box', 'example text in field', 'text that disappears when typing'], related: ['label', 'helper-text'], sources: ['https://www.nngroup.com/articles/form-design-placeholders/'] }),
  t({ id: 'helper-text', name: 'Helper text', plain: 'A short line under a field that helps you fill it in, like “At least 8 characters”. It stays visible while you type.', problems: ['hint under input', 'small text under field', 'instructions below box', 'explain the field'], related: ['label', 'error-state', 'placeholder'] }),
  t({
    id: 'error-state', name: 'Error state', ux: 'feedback',
    plain: 'How a field looks when something is wrong: a red outline and a message right under it that says how to fix it.',
    detail: 'Don’t use colour alone. Add words, and an icon if you like. Say what to do, not just “Invalid”.',
    problems: ['show error under field', 'red border on wrong input', 'form error message', 'tell user what is wrong', 'field validation message'],
    related: ['inline-validation', 'helper-text'],
    prompt: 'When a field’s value is wrong, show an error state: a red border, a short message right under the field that says how to fix it (“Enter an email like name@example.com”), an icon so it doesn’t rely on colour, aria-invalid="true", and the message linked to the field with aria-describedby.',
    sources: ['https://www.nngroup.com/articles/error-message-guidelines/', 'https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html'],
  }),
  t({
    id: 'inline-validation', name: 'Inline validation', ux: 'behavior',
    plain: 'Checking each answer as you fill in the form, instead of all at once at the end. It checks when you leave a box, not on every key.',
    detail: 'Once a mistake is shown, check again as you type, so the message goes away the moment it’s fixed.',
    problems: ['check form as you type', 'show errors before submit', 'validate when leaving field', 'error appears too early', 'live form validation'],
    related: ['error-state', 'helper-text'],
    prompt: 'Add inline validation to my form: check each field when the user leaves it (on blur), not while they are still typing it for the first time. After an error shows, re-check on every change so it clears as soon as it’s fixed. Still check everything again on submit and move focus to the first error.',
    sources: ['https://www.nngroup.com/articles/errors-forms-design-guidelines/'],
  }),
  t({ id: 'resize-handle', name: 'Resize handle', plain: 'The small striped corner at the bottom right of a text box that you drag to make it bigger.', problems: ['drag corner of textarea', 'make text box bigger', 'stop textarea resizing'], related: ['auto-resize'] }),
  t({ id: 'character-count', name: 'Character count', plain: 'A small number like “42 / 280” that shows how many letters you have used, and how many are allowed.', problems: ['letters left', 'character limit counter', 'show how many characters', 'word count under box'], related: ['helper-text'] }),
  t({ id: 'auto-resize', name: 'Auto-resize', plain: 'A text box that grows taller as you write, so all your words stay in view without scrolling.', problems: ['textarea grows with text', 'box gets bigger as you type', 'expanding text box'], related: ['resize-handle'] }),
  t({ id: 'check-mark', name: 'Check mark', plain: 'The tick that appears inside a checkbox when it is chosen.', problems: ['tick inside box', 'checkbox tick', 'checked icon'], related: ['indeterminate', 'selected'] }),
  t({ id: 'indeterminate', name: 'Indeterminate state', plain: 'A dash instead of a tick. It means only some items under this box are chosen, like a “Select all” box when you picked half.', problems: ['dash in checkbox', 'partly selected', 'select all half checked', 'mixed checkbox'], related: ['check-mark', 'selected'], sources: ['https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/'] }),
  t({ id: 'group-label', name: 'Group label', plain: 'The heading above a set of choices, like “Delivery speed” above its options. Screen readers say it before each option.', problems: ['title above options', 'question above radio buttons', 'heading for checkbox list'], related: ['label'] }),
  t({ id: 'radio-dot', name: 'Inner dot', plain: 'The filled dot in the middle of a radio button that shows it is the chosen one.', problems: ['dot in circle', 'radio selected dot', 'filled circle'], related: ['selected'] }),
  t({
    id: 'arrow-key-navigation', name: 'Arrow-key navigation', ux: 'focus',
    plain: 'Moving between options with the arrow keys instead of the mouse. In a list or a set of choices, ↑ and ↓ move, Enter picks.',
    detail: 'Tab jumps into the group and out again. The arrows move inside it. This keeps Tab from stopping on every single option.',
    problems: ['use dropdown with keyboard', 'arrow keys in list', 'keyboard friendly options', 'tab goes through every option'],
    related: ['focus-indicator', 'active-option'],
    prompt: 'Make this group keyboard friendly: Tab moves into it and out of it in one step; inside, the arrow keys move between options, Home and End jump to the first and last, and Enter or Space picks. Show a clear focus indicator on the current option.',
    sources: ['https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/'],
  }),
  t({
    id: 'instant-apply', name: 'Instant apply', ux: 'behavior',
    plain: 'The change happens the moment you flip it, with no Save button. That is what a switch promises, like a light switch.',
    detail: 'If the change takes a second, show that it is working. If it fails, flip it back and say so.',
    problems: ['switch needs save button', 'toggle should work right away', 'settings save automatically', 'apply without saving'],
    related: ['loading-state', 'selected'],
    prompt: 'Make this setting apply instantly when switched, with no Save button. While it saves, show a small spinner on the switch; if saving fails, switch it back and show a short error message.',
    sources: ['https://www.nngroup.com/articles/toggle-switch-guidelines/'],
  }),
  t({ id: 'chevron', name: 'Chevron', aka: [{ name: 'Caret', source: 'https://m3.material.io/components/menus/overview' }], plain: 'The small V-shaped arrow at the end of a dropdown. It points down when closed and up when open.', problems: ['dropdown arrow', 'little arrow in select', 'down arrow icon'], related: ['expanded', 'trigger'] }),
  t({ id: 'listbox', name: 'Listbox', plain: 'The list of choices that pops open under a dropdown or a search box.', problems: ['dropdown list', 'options popup', 'list that opens', 'menu of options'], related: ['option', 'active-option'], sources: ['https://www.w3.org/WAI/ARIA/apg/patterns/listbox/'] }),
  t({ id: 'option', name: 'Option', plain: 'One choice in a list. The chosen one is usually marked with a tick.', problems: ['item in dropdown', 'dropdown row', 'choice in list'], related: ['listbox', 'selected'] }),
  t({ id: 'expanded', name: 'Expanded state', plain: 'The open state of a dropdown, menu or section, showing what was hidden. The opposite is collapsed.', problems: ['dropdown open', 'menu is open', 'show list open'], related: ['chevron', 'listbox'] }),
  t({ id: 'typeahead', name: 'Type-ahead', plain: 'Typing a letter jumps straight to the first option that starts with it, so you don’t scroll a long list.', problems: ['type letter to jump', 'find option by typing', 'jump in long dropdown'], related: ['arrow-key-navigation'] }),
  t({ id: 'text-box', name: 'Text box', plain: 'The part of a field you type into.', problems: ['where you type', 'typing area', 'input area'], related: ['placeholder', 'listbox'] }),
  t({ id: 'active-option', name: 'Highlighted option', plain: 'The option the arrow keys are on right now, shown with a light background. Press Enter to pick it.', problems: ['arrow key highlight in list', 'current option', 'hovered option'], related: ['arrow-key-navigation', 'listbox'] }),
  t({ id: 'clear-button', name: 'Clear button', plain: 'A small × at the end of a field that empties it in one tap.', problems: ['x to clear input', 'clear search', 'reset field button'], related: ['text-box'] }),
  t({ id: 'filtering', name: 'Filter as you type', plain: 'The list shrinks to only the options that match what you have typed so far.', problems: ['search in dropdown', 'narrow down list', 'list shrinks while typing', 'filter options'], related: ['typeahead', 'debounce'] }),
  t({ id: 'match-highlight', name: 'Match highlighting', plain: 'The letters you typed are shown in bold inside each suggestion, so you can see why it matched.', problems: ['bold typed text', 'highlight search term', 'show matching letters'], related: ['filtering'] }),
  t({
    id: 'debounce', name: 'Debounce', ux: 'behavior',
    plain: 'Waiting until you pause typing before searching, instead of searching on every single letter. It keeps things fast and calm.',
    detail: 'A short pause, about a quarter of a second, feels instant but saves a lot of wasted work.',
    problems: ['search on every key', 'suggestions flicker', 'too many search requests', 'search is laggy while typing', 'wait until typing stops'],
    related: ['filtering', 'commit-on-release'],
    prompt: 'Debounce this search: wait until the user has stopped typing for about 250ms before fetching results, cancel or ignore older requests so results never arrive out of order, and show a subtle loading hint while waiting.',
    sources: ['https://developer.mozilla.org/en-US/docs/Glossary/Debounce'],
  }),

  /* ---------- site chrome: navbar, header, footer ---------- */
  t({ id: 'navbar', name: 'Navbar', family: 'navbar', plain: 'The row of links that takes you around a website, like Product, Pricing and Blog.', problems: ['menu at the top', 'navigation links'], related: ['nav-link', 'current-page'] }),
  t({ id: 'nav-link', name: 'Nav link', plain: 'One link in the navigation bar, like “Pricing”. Keep the words short and clear.', problems: ['menu item', 'link in the menu', 'navigation item'], related: ['current-page', 'submenu'] }),
  t({ id: 'current-page', name: 'Current page indicator', plain: 'The mark that shows which page you are on, like a line under that link in the menu.', problems: ['highlight active menu item', 'show which page I am on', 'active link style', 'selected nav item'], related: ['nav-link'], sources: ['https://www.w3.org/WAI/tutorials/menus/structure/'] }),
  t({ id: 'submenu', name: 'Submenu', plain: 'A smaller list of links that opens under a menu item, like the pages inside “Product”.', problems: ['dropdown in navbar', 'menu inside menu', 'sub links'], related: ['chevron', 'dismissible'] }),
  t({ id: 'hamburger-menu', name: 'Hamburger menu', plain: 'The button with three short lines (☰) that opens the menu on small screens.', problems: ['three lines menu', 'mobile menu button', 'menu icon on phone'], related: ['breakpoint', 'navbar'] }),
  t({
    id: 'breakpoint', name: 'Breakpoint', ux: 'behavior',
    plain: 'The screen width where the layout changes, like the point where the menu folds into a ☰ button on smaller screens.',
    detail: 'Common breakpoints are phone, tablet and desktop widths. Test by making your browser window narrower.',
    problems: ['menu breaks on mobile', 'layout changes on small screen', 'when should the menu collapse', 'responsive design', 'looks wrong on tablet'],
    related: ['hamburger-menu'],
    prompt: 'Make this responsive with clear breakpoints: below 640px a phone layout (single column, menu button), 640–1024px a tablet layout, above 1024px the full desktop layout. Nothing should overflow sideways at any width.',
    sources: ['https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design'],
  }),
  t({ id: 'logo', name: 'Logo', plain: 'The brand’s mark or name. In a header it usually sits top left and takes you back to the home page.', problems: ['brand at top left', 'company name in header', 'logo link home'], related: ['navbar'] }),
  t({ id: 'call-to-action', name: 'Call to action', aka: [{ name: 'CTA', source: 'https://www.nngroup.com/articles/call-to-action-buttons/' }], plain: 'The main button that asks people to take the next step, like “Sign up” or “Start free trial”.', problems: ['main button in header', 'sign up button', 'get started button', 'button that stands out'], related: ['button'] }),
  t({
    id: 'skip-link', name: 'Skip link', ux: 'focus',
    plain: 'A hidden link that appears when you press Tab. It lets keyboard users jump past the menu, straight to the page content.',
    problems: ['skip navigation', 'keyboard users tab through menu', 'skip to content', 'jump to main content'],
    related: ['focus-indicator', 'navbar'],
    prompt: 'Add a skip link as the first thing on every page: “Skip to content”, hidden until it gets keyboard focus, then shown clearly at the top left; activating it moves focus to the main content.',
    sources: ['https://webaim.org/techniques/skipnav/'],
  }),
  t({
    id: 'sticky-header', name: 'Sticky header', ux: 'behavior',
    plain: 'A header that stays at the top of the screen while you scroll, so the menu is always within reach.',
    detail: 'Keep it slim, or it eats up space on small screens.',
    problems: ['menu stays at top when scrolling', 'fixed header', 'navbar follows scroll', 'header always visible'],
    related: ['hide-on-scroll'],
    prompt: 'Make my header sticky: it stays at the top while the page scrolls (position: sticky; top: 0), gets a soft shadow once scrolled, and stays slim (56–64px) so it doesn’t cover content.',
    sources: ['https://www.nngroup.com/articles/sticky-headers/', 'https://developer.mozilla.org/en-US/docs/Web/CSS/position#sticky_positioning'],
  }),
  t({
    id: 'hide-on-scroll', name: 'Hide on scroll', ux: 'behavior',
    plain: 'The header slides away while you scroll down to read, and comes back as soon as you scroll up a little.',
    detail: 'It gives more room for reading but keeps the menu close. It should never hide while someone is using it.',
    problems: ['header disappears when scrolling', 'navbar hides on scroll down', 'show header on scroll up', 'more space for content'],
    related: ['sticky-header'],
    prompt: 'Make my header hide on scroll: slide it up out of view when the user scrolls down more than a few pixels, slide it back on any upward scroll, always show it at the top of the page and whenever something inside it has keyboard focus.',
    sources: ['https://www.nngroup.com/articles/sticky-headers/'],
  }),
  t({ id: 'link-columns', name: 'Link columns', plain: 'Groups of footer links side by side, each under a small heading like “Company” or “Help”.', problems: ['footer sections', 'footer link groups', 'sitemap at bottom'], related: ['legal-links', 'heading'] }),
  t({ id: 'social-links', name: 'Social links', plain: 'Small icons that link to the brand’s social media pages, like Instagram or LinkedIn.', problems: ['social icons in footer', 'instagram icon link', 'follow us icons'], related: ['accessible-name'] }),
  t({ id: 'legal-links', name: 'Legal links', plain: 'The small links at the very bottom, like Privacy, Terms and the copyright line.', problems: ['privacy policy link', 'copyright line', 'terms and conditions link', 'small print at bottom'], related: ['link-columns'] }),
];

export const findTerm = (id: string) => TERMS.find((x) => x.id === id);
export const uxTerms = (g?: TermGroup) => TERMS.filter((x) => x.ux && (!g || x.ux === g));
