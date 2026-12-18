// Form & Input Components, batch 3, in the user's order. Explanations are plain English; prompts carry the technical words.
// Range Slider is its own family here (split out of Slider / Range, as Button Group was split out of Button).
import type { Family } from './library.ts';
import { b, GALLERY, vary } from './library-basic.ts';
import { SLIDERS } from './library-sliders.ts';
import { APG_SLIDER, KEEP } from './library-vocab.ts';

const APG = (x: string) => `https://www.w3.org/WAI/ARIA/apg/patterns/${x}/`;
const NNG = (x: string) => `https://www.nngroup.com/articles/${x}/`;
const FIELD = `Label: a visible label above the field (never only a placeholder), tied to the input. Helper or error text sits below it and is linked with aria-describedby.
Size: at least 44px tall, 16px text so phones don't zoom, and a clear focus indicator. ${KEEP}`;

/* ---------- Text Input ---------- */
const ti = vary('text-input', FIELD);
const TEXT_INPUT: Family = {
  slug: 'text-input', name: 'Text Input', category: 'form', aliases: [],
  confused: [
    { name: 'Textarea', href: '/library/components/textarea', note: 'a taller box for several lines, like a message. A text input holds one line.' },
    { name: 'Search Input', note: 'a text input made for searching, usually with a magnifying glass and a clear button.' },
  ],
  keywords: ['text field', 'input box', 'input field', 'form field', 'type here box', 'single line input', 'entry field'],
  summary: 'A one-line box where people type, like a name or an email address.',
  about: 'Every text input needs a label people can always see. Hint text inside the box disappears once you type, so it can’t replace the label. Put help or error messages right under the box.',
  sources: [GALLERY('text-input'), 'https://m3.material.io/components/text-fields/overview', NNG('form-design-placeholders')],
  variations: [
    ti('style', 'outlined', 'Outlined', 'A box with a thin border all the way round. Clear and common.', 'Style my text inputs as outlined: a 1px neutral border all round, 8px corners, white fill; the border turns my accent colour and 2px thick on focus.', ['bordered input', 'box input']),
    ti('style', 'filled', 'Filled', 'A lightly shaded box with a line along the bottom.', 'Style my text inputs as filled: a light grey fill, rounded top corners, and a 1px bottom line that turns into a 2px accent line on focus.', ['grey input', 'material filled']),
    ti('style', 'underlined', 'Underlined', 'Just a line under the text. Very light, but easy to miss.', 'Style my text inputs as underlined: no box, only a 1px bottom line that turns into a 2px accent line on focus. Keep the label always visible so the field is easy to find.', ['line input', 'minimal input', 'bottom border input']),
    ti('variant', 'icon', 'With icon', 'A small picture at the start hints at what to type.', 'Add a leading icon inside the start of my text input (an envelope for email), 20px, in the muted text colour, decorative only (hidden from screen readers).', ['input with icon', 'email icon']),
    ti('variant', 'clearable', 'With clear button', 'A small × at the end empties the box in one tap.', 'Add a clear button to the end of my text input: a small × icon button named “Clear”, shown only when the field has text; it empties the field and puts the cursor back in it.', ['clear input', 'x button in input', 'reset field']),
    ti('variant', 'affix', 'With prefix', 'Fixed text before or after the box, like $ or kg.', 'Add a prefix to my price input: a fixed “$” shown inside the field before the typed number, in the muted colour, not part of the value. Use inputmode="decimal".', ['prefix', 'suffix', 'currency input', 'unit label']),
  ],
  boards: {
    anatomy: [
      b('label', 'Give my text input a visible label above it (“Email address”), 14px and medium weight, connected to the input so clicking it focuses the field.'),
      b('container', 'Make my text input’s container 48px tall with 12px side padding, a 1px neutral border and 8px corners.'),
      b('placeholder', 'Use placeholder text only as an example (“name@example.com”) in a muted colour that still passes 4.5:1 contrast. Never use it instead of the label.'),
      b('helper-text', 'Put helper text under my text input (“We’ll only use this for receipts”) in 13px muted text, linked to the input with aria-describedby.'),
      b('leading-icon', 'Add a 20px leading icon at the start of my text input, decorative only, with the typed text starting after it.'),
      b('focus-indicator', 'When my text input is focused, turn the border my accent colour and 2px thick, without changing the field’s size.'),
    ],
    states: [
      b('enabled', 'Keep my text input calm at rest: neutral border, white fill, visible label. Hover, focus, error and disabled are changes from this.'),
      b('hover', 'On hover, darken my text input’s border slightly and show a text cursor.'),
      b('focus', 'On focus, give my text input a 2px border in my accent colour and keep the label visible.'),
      b('error-state', 'When my text input’s value is wrong, turn its border red, show an error message below saying how to fix it (“Enter an email like name@example.com”), set aria-invalid, and link the message with aria-describedby.'),
      b('disabled-state', 'When my text input can’t be used, show it greyed out at about 40% opacity, block typing, and explain why nearby if it isn’t obvious.'),
    ],
    behavior: [
      b('inline-validation', 'Check my text input when the user leaves it (on blur), not on every key press. Once an error shows, re-check as they type so it clears the moment it’s fixed.'),
    ],
  },
};

/* ---------- Textarea ---------- */
const ta = vary('textarea', FIELD);
const TEXTAREA: Family = {
  slug: 'textarea', name: 'Textarea', category: 'form', aliases: [],
  confused: [
    { name: 'Text Input', href: '/library/components/text-input', note: 'holds one line only. A textarea is for longer writing.' },
    { name: 'Rich Text Editor', note: 'lets you make text bold, add links and lists. A textarea is plain text only.' },
  ],
  keywords: ['multi line input', 'message box', 'comment box', 'big text box', 'long text field', 'description field'],
  summary: 'A taller box for writing several lines, like a message or a review.',
  about: 'Make the box roughly as tall as the answer you expect, so people know how much to write. If there is a limit, show how many letters are left.',
  sources: [GALLERY('textarea'), 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/textarea'],
  variations: [
    ta('style', 'outlined', 'Outlined', 'A box with a thin border all the way round.', 'Style my textarea as outlined: a 1px neutral border, 8px corners, white fill, 12px padding; the border turns my accent colour on focus.', ['bordered textarea']),
    ta('style', 'filled', 'Filled', 'A lightly shaded box with a line along the bottom.', 'Style my textarea as filled: a light grey fill, rounded top corners and a bottom line that turns into a 2px accent line on focus.', ['grey textarea']),
    ta('variant', 'fixed', 'Fixed height', 'Stays the same size. A scroll bar appears for long text.', 'Make my textarea a fixed 4 rows tall with vertical resizing allowed by the user (resize: vertical) and a scroll bar for longer text.', ['resizable textarea', 'rows']),
    ta('variant', 'autogrow', 'Auto-resize', 'Grows taller as you type, so you can always see everything.', 'Make my textarea auto-resize: start at 2 rows, grow with the content up to 8 rows, then scroll. No manual resize handle.', ['auto grow', 'expanding textarea', 'grows as you type']),
    ta('variant', 'count', 'With character count', 'Shows how many letters you have used, like 42 / 280.', 'Add a character count under the right edge of my textarea (“42 / 280”). It turns red past the limit, and screen readers hear the remaining count only when it gets low (polite live region at 20 left).', ['character counter', 'letter limit', 'max length']),
  ],
  boards: {
    anatomy: [
      b('label', 'Give my textarea a visible label above it (“Your message”), connected to the field.'),
      b('container', 'Make my textarea’s container at least 4 lines tall with 12px padding, a 1px border and 8px corners.'),
      b('resize-handle', 'Let people resize my textarea vertically only, with the small resize handle in the bottom-right corner.'),
      b('character-count', 'Show a character count (“120 / 500”) under the bottom-right corner of my textarea in 13px muted text, turning red over the limit.'),
      b('helper-text', 'Put helper text under my textarea (“Tell us what went wrong”) in 13px muted text, linked with aria-describedby.'),
    ],
    behavior: [
      b('auto-resize', 'Make my textarea grow with its content: start at 2 rows, add rows as the user types up to 8, then scroll inside. Never shrink it while they are typing.'),
    ],
  },
};

/* ---------- Checkbox ---------- */
const cb = vary('checkbox', `Use a real checkbox input (or role="checkbox" with aria-checked). The whole row (box and label) is clickable, at least 44px tall, with a clear focus indicator. ${KEEP}`);
const CHECKBOX: Family = {
  slug: 'checkbox', name: 'Checkbox', category: 'form', aliases: [],
  confused: [
    { name: 'Radio Button', href: '/library/components/radio', note: 'lets you pick only one from a list. Checkboxes let you pick any number.' },
    { name: 'Switch / Toggle', href: '/library/components/switch', note: 'turns something on straight away. A checkbox is usually saved later, with a button.' },
  ],
  keywords: ['tick box', 'check box', 'select multiple', 'agree to terms box', 'tick', 'multiple choice'],
  summary: 'A small square you tick to say yes, or to pick several things from a list.',
  about: 'Use checkboxes when people can pick none, one or many options. Let them click the words too, not just the tiny box. A single checkbox works for “I agree” or “Remember me”.',
  sources: [GALLERY('checkbox'), APG('checkbox'), NNG('checkboxes-vs-radio-buttons')],
  variations: [
    cb('style', 'standard', 'Standard', 'A small square with a tick inside when chosen.', 'Style my checkboxes as standard: an 18px square with 4px corners and a 2px neutral border; when checked, filled with my accent colour and a white tick.', ['square checkbox', 'default checkbox']),
    cb('style', 'round', 'Round', 'A circle instead of a square. Softer and friendlier.', 'Style my checkboxes as round: a 20px circle with a 2px border; when checked, filled with my accent colour and a white tick. Keep them in a list so people don’t mistake them for radio buttons.', ['circle checkbox', 'rounded checkbox']),
    cb('style', 'card', 'Card', 'The whole card is the checkbox. Good for picking plans or features.', 'Turn my options into checkbox cards: each option is a bordered card with a title and a line of detail; the whole card toggles it; when checked, the border turns my accent colour and a tick appears in the corner.', ['checkbox card', 'selectable card', 'option card']),
    cb('variant', 'single', 'Single', 'One box on its own, like “I agree to the terms”.', 'Add a single checkbox under my sign-up form: “I agree to the Terms”, unchecked by default, with “Terms” as a link that doesn’t toggle the box.', ['agree checkbox', 'remember me', 'terms checkbox']),
    cb('variant', 'group', 'Group', 'A list of boxes under one heading. Pick as many as you like.', 'Make a checkbox group for my notification settings: a group label (“Email me about”) and 4 options stacked vertically, using a fieldset and legend.', ['checkbox list', 'multiple checkboxes']),
    cb('variant', 'parent', 'Select all', 'One box at the top ticks or unticks the whole list.', 'Add a “Select all” checkbox above my list: it checks or unchecks every item; when only some are checked, it shows a dash (indeterminate) instead of a tick.', ['select all', 'check all', 'parent checkbox', 'tri-state']),
  ],
  boards: {
    anatomy: [
      b('container', 'Make my checkbox’s box an 18px square with 4px corners and a 2px border in a neutral colour that passes 3:1 contrast.'),
      b('check-mark', 'When my checkbox is checked, fill the box with my accent colour and draw a white tick, 2px thick.'),
      b('label', 'Put my checkbox label to the right of the box, 8px away, and make clicking the label toggle the box.'),
      b('hit-area', 'Make the whole checkbox row (box and label) clickable and at least 44px tall, even though the box itself is 18px.'),
      b('focus-indicator', 'Show a 2px focus outline around my checkbox’s box (offset 2px) when it’s reached with the keyboard.'),
    ],
    states: [
      b('enabled', 'Keep my unchecked checkbox an empty box with a neutral border. Checked, mixed, focus, error and disabled are changes from this.'),
      b('selected', 'When my checkbox is checked, fill it with my accent colour and show a white tick. Announce it as checked.'),
      b('indeterminate', 'When only some items under my “Select all” checkbox are checked, show it with a dash instead of a tick (aria-checked="mixed"). Clicking it checks everything.'),
      b('focus', 'When my checkbox is reached with the Tab key, show a focus ring around the box. Space toggles it.'),
      b('error-state', 'If a required checkbox (“I agree to the Terms”) is left empty on submit, turn its border red and show an error message under it saying what to do.'),
      b('disabled-state', 'When an option isn’t available, show my checkbox and its label at about 40% opacity and ignore clicks.'),
    ],
  },
};

/* ---------- Radio Button ---------- */
const rb = vary('radio', `Use real radio inputs sharing one name inside a fieldset with a legend (or role="radiogroup" with a label). Arrow keys move the choice; each row is at least 44px tall with a clear focus indicator. ${KEEP}`);
const RADIO: Family = {
  slug: 'radio', name: 'Radio Button', category: 'form', aliases: [],
  confused: [
    { name: 'Checkbox', href: '/library/components/checkbox', note: 'lets you pick as many as you like. Radio buttons allow only one.' },
    { name: 'Select', href: '/library/components/select', note: 'hides the choices in a list until you open it. Radio buttons show every choice at once.' },
    { name: 'Segmented control', note: 'looks like joined buttons, but works like radio buttons: one choice at a time.' },
  ],
  keywords: ['radio', 'option button', 'pick one', 'single choice', 'choose one option', 'round selector'],
  summary: 'A list of round options where you can pick only one, like a delivery speed.',
  about: 'Use radio buttons when people must choose exactly one option and it helps to see them all. Keep the list short, usually under six. Picking one clears the others, like buttons on an old car radio.',
  sources: [GALLERY('radio-button'), APG('radio'), NNG('checkboxes-vs-radio-buttons')],
  variations: [
    rb('style', 'standard', 'Standard', 'A small circle with a dot in the middle when chosen.', 'Style my radio buttons as standard: a 20px circle with a 2px neutral border; when selected, the border turns my accent colour with a 10px accent dot in the centre.', ['circle radio', 'default radio']),
    rb('style', 'card', 'Card', 'Each choice is a card you tap. Good for plans or delivery options.', 'Turn my radio options into radio cards: each option is a bordered card with a title, a line of detail and the price; the whole card selects it; the selected card gets a 2px accent border and a filled radio in the corner.', ['radio card', 'selectable card', 'plan picker']),
    rb('variant', 'vertical', 'Vertical list', 'Choices stacked in a column. Easiest to scan.', 'Lay out my radio group as a vertical list: one option per row, 12px apart, with the group label (legend) above.', ['stacked radios']),
    rb('variant', 'horizontal', 'Horizontal', 'Choices side by side. Only for two or three short ones.', 'Lay out my radio group horizontally (2–3 short options like “Yes / No”), 24px apart, wrapping to a column on small screens.', ['inline radios', 'yes no']),
    rb('variant', 'description', 'With description', 'Each choice has a second line explaining it.', 'Give each radio option a title and a description line under it in muted 13px text, both clickable, with the description linked to the input (aria-describedby).', ['radio with detail', 'radio subtitle']),
  ],
  boards: {
    anatomy: [
      b('group-label', 'Give my radio group a visible group label above it (“Delivery speed”) using a fieldset and legend, so screen readers say it before the options.'),
      b('container', 'Make each radio button a 20px circle with a 2px neutral border that passes 3:1 contrast.'),
      b('radio-dot', 'When a radio button is selected, show a 10px dot in my accent colour in its centre and turn its ring the same colour.'),
      b('label', 'Put each radio label to the right of its circle, 8px away, and make clicking the label select it.'),
      b('hit-area', 'Make each whole radio row clickable and at least 44px tall.'),
    ],
    states: [
      b('enabled', 'Keep my unselected radio buttons as empty circles with a neutral border.'),
      b('hover', 'On hover, show a soft circle behind my radio button at about 8% of my accent colour.'),
      b('focus', 'When my radio group is reached with Tab, show a focus ring around the selected (or first) radio button.'),
      b('selected', 'Show the selected radio button with an accent ring and centre dot, and announce it as selected.'),
      b('disabled-state', 'Show an unavailable radio option and its label at about 40% opacity; arrow keys skip it.'),
    ],
    behavior: [
      b('arrow-key-navigation', 'Make my radio group work with the keyboard: Tab enters the group on the selected option; the arrow keys move to the next or previous option and select it; Tab leaves the group.'),
    ],
  },
};

/* ---------- Switch / Toggle ---------- */
const sw = vary('switch', `Use a button with role="switch" and aria-checked (or a checkbox styled as a switch). The label says what it controls; the switch changes the setting immediately. At least 44px tall touch area, clear focus indicator, and don’t rely on colour alone (move the thumb, or show an icon). ${KEEP}`);
const SWITCH: Family = {
  slug: 'switch', name: 'Switch / Toggle', category: 'form', aliases: [],
  confused: [
    { name: 'Checkbox', href: '/library/components/checkbox', note: 'is usually saved later with a button. A switch works the moment you flip it.' },
    { name: 'Toggle button', href: '/library/components/button#toggle', note: 'a button that stays pressed, like Bold. A switch looks like a little sliding light switch.' },
  ],
  keywords: ['toggle', 'on off switch', 'toggle switch', 'switch button', 'enable disable', 'dark mode toggle', 'light switch'],
  summary: 'A little sliding switch that turns a setting on or off right away, like a light switch.',
  about: 'Use a switch for settings that take effect at once, like Wi-Fi or dark mode. If people must press Save afterwards, use a checkbox instead. The label should name the setting, not the action.',
  sources: [GALLERY('toggle'), APG('switch'), NNG('toggle-switch-guidelines')],
  variations: [
    sw('style', 'standard', 'Standard', 'A pill-shaped track with a round knob that slides across.', 'Style my switch as standard: a 52×32px pill track, grey when off and my accent colour when on; a white round thumb that slides from left to right in 150ms.', ['default switch', 'pill toggle']),
    sw('style', 'icon', 'With icon', 'The knob shows a tick or a cross, so it’s clear without colour.', 'Add icons to my switch thumb: a small × when off and a ✓ when on, so the state is clear without relying on colour.', ['check in switch', 'icon toggle']),
    sw('style', 'compact', 'Compact', 'A slimmer track with a knob that sticks out. Fits tight rows.', 'Style my switch as compact: a thin 36×14px track with a 20px thumb that overhangs it, accent colour when on; keep the touch area 44px tall.', ['small switch', 'thin switch']),
    sw('variant', 'labelled', 'With label', 'The setting’s name sits beside the switch.', 'Put a visible label to the left of my switch (“Dark mode”), with the switch at the end of the row; clicking the label flips it.', ['labeled toggle']),
    sw('variant', 'description', 'With description', 'A second line explains what the setting does.', 'Give my switch row a title (“Auto-save”) and a description line under it (“Saves your work every minute”), linked to the switch with aria-describedby.', ['switch with subtitle']),
    sw('variant', 'list', 'Settings list', 'Several switches in a list, one per row, like a phone’s settings.', 'Build a settings list: each row has a label on the left and a switch on the right, rows 56px tall with dividers between them.', ['settings page', 'preferences list']),
  ],
  boards: {
    anatomy: [
      b('track', 'Make my switch’s track a 52×32px pill: neutral grey when off, my accent colour when on.'),
      b('thumb', 'Make my switch’s thumb a 24px white circle with a soft shadow that slides to the right end when on.'),
      b('label', 'Give my switch a visible label that names the setting (“Wi-Fi”), not the action (“Turn on Wi-Fi”).'),
      b('hit-area', 'Make the whole switch row clickable and at least 44px tall, even though the switch is smaller.'),
      b('focus-indicator', 'Show a 2px focus outline around my switch’s track when it’s reached with the keyboard.'),
    ],
    states: [
      b('enabled', 'Show my switch off by default: grey track, thumb on the left.'),
      b('selected', 'When my switch is on, colour the track with my accent colour, slide the thumb right, and announce it as “on”.'),
      b('hover', 'On hover, show a soft halo around my switch’s thumb at about 8% of the track colour.'),
      b('focus', 'When my switch is reached with Tab, show a focus ring around the track. Space flips it.'),
      b('disabled-state', 'When a setting can’t be changed, show my switch at about 40% opacity and say why in the row’s description.'),
    ],
    behavior: [
      b('instant-apply', 'Make my switch take effect immediately when flipped, with no Save button. If the change takes a moment, show a small spinner on the thumb, and flip back with an error message if it fails.'),
    ],
  },
};

/* ---------- Range Slider ---------- */
const rs = vary('range-slider', `Behaviour: two thumbs on one track choose a minimum and a maximum; the active track runs between them; the thumbs can’t cross. Each thumb is its own slider for keyboard and screen readers (“Minimum price”, “Maximum price”), with arrow keys, Page Up/Down and Home/End. Each thumb’s hit area is at least 44×44px. Show the chosen range as text (“$25 – $70”). ${KEEP}`);
const RANGE_SLIDER: Family = {
  slug: 'range-slider', name: 'Range Slider', category: 'form', aliases: [],
  confused: [
    { name: 'Slider / Range', href: '/library/components/slider', note: 'has one handle and picks one amount. A range slider has two handles and picks a span.' },
  ],
  keywords: ['range slider', 'two thumbs', 'price range', 'min max slider', 'double slider', 'dual slider', 'price filter'],
  summary: 'A slider with two handles that picks a span, like prices from $25 to $70.',
  about: 'Range sliders are common in shopping filters. The coloured part between the handles is your range. Show the two numbers in words too, and let people type exact numbers if they need to.',
  sources: [APG('slider-multithumb'), APG_SLIDER, 'https://component.gallery/components/slider/'],
  variations: [
    rs('style', 'standard', 'Standard', 'A thin line with two round handles.', 'Style my range slider as standard: a thin 4px track, the active track between the thumbs in my accent colour, two 20px round thumbs.', ['thin range slider']),
    rs('style', 'thick', 'Thick track', 'A thick bar where the chosen span is filled in.', 'Style my range slider with a thick 16px rounded track; the span between the thumbs is filled with my accent colour; small white thumbs sit inside the bar.', ['fat range slider']),
    rs('variant', 'continuous', 'Continuous', 'The handles slide smoothly to any amount.', 'Make my range slider continuous: the thumbs move smoothly to any value between 0 and 100.', ['smooth range']),
    rs('variant', 'discrete', 'Stepped', 'The handles jump between set stops, like every $10.', 'Make my range slider stepped: the thumbs snap to steps of 10, with tick marks at each step.', ['stepped range', 'snapping range']),
  ],
  boards: {
    anatomy: [
      b('track', 'Make my range slider’s track 4px tall, fully rounded and light neutral, spanning the full width.'),
      b('active-track', 'Fill the part of my range slider’s track between the two thumbs with my accent colour, so the chosen span reads at a glance.'),
      b('thumb', 'Give my range slider two 20px round thumbs in my accent colour; the one being dragged grows slightly and sits on top.'),
      b('value-label', 'Show a value label above each thumb of my range slider while it’s dragged or focused, and the full range as text below (“$25 – $70”).'),
      b('hit-area', 'Make each thumb of my range slider easy to grab: a 44×44px hit area centred on it, without changing how it looks.'),
    ],
    behavior: [
      b('dragging', 'Let each thumb of my range slider follow the pointer exactly while dragging; a tap on the track moves the nearest thumb there; the thumbs stop when they meet instead of crossing.'),
      b('keyboard-increments', 'Make both thumbs of my range slider keyboard accessible: Tab moves between them; arrow keys move one step; Page Up/Down ten steps; Home/End to the ends of their allowed range.'),
    ],
  },
};

/* ---------- Select ---------- */
const PICK = `Keyboard: Enter, Space or ↓ opens the list; ↑/↓ move the highlighted option; Enter picks it; Escape closes and returns focus to the field. Follow the ARIA combobox and listbox patterns (or use a native select). The list stays inside the screen and scrolls when long. ${KEEP}`;
const se = vary('select', PICK);
const SELECT: Family = {
  slug: 'select', name: 'Select', category: 'form', aliases: [],
  confused: [
    { name: 'Dropdown Menu', note: 'a list of actions, like Edit or Delete. A select picks a value for a form.' },
    { name: 'Combobox', href: '/library/components/combobox', note: 'lets you type to narrow the list. A plain select only lets you pick.' },
    { name: 'Radio Button', href: '/library/components/radio', note: 'shows every choice at once. A select hides them until you open it.' },
  ],
  keywords: ['dropdown', 'drop down', 'select box', 'picker', 'choose from list', 'dropdown list', 'select menu'],
  summary: 'A box that opens a list so you can pick one option, like your country.',
  about: 'Use a select when there are too many choices to show at once, roughly more than five. For a very long list, like countries, let people type to find their option.',
  sources: [GALLERY('select'), APG('combobox'), NNG('drop-down-menus')],
  variations: [
    se('style', 'outlined', 'Outlined', 'A box with a thin border and a small arrow at the end.', 'Style my selects as outlined: same height and border as my text inputs, with a chevron icon at the end that flips when open.', ['bordered dropdown']),
    se('style', 'filled', 'Filled', 'A shaded box with a line along the bottom and an arrow.', 'Style my selects as filled: a light grey fill, rounded top corners, a bottom line and a chevron at the end.', ['grey dropdown']),
    se('variant', 'native', 'Native', 'The phone or browser’s own list. Simple and reliable.', 'Use a native select element for my country field, styled to match my inputs (custom chevron, same border and height). On phones, it opens the system picker.', ['native dropdown', 'system picker', 'html select']),
    se('variant', 'custom', 'Custom list', 'A list you can style, with icons or extra detail.', 'Build a custom select for my plan field: a button-like field that opens a styled list (listbox) below it, each option with a name and a short muted detail, the chosen one marked with a tick.', ['custom dropdown', 'styled dropdown']),
    se('variant', 'grouped', 'Grouped options', 'Options sorted under small headings.', 'Group the options in my select under small headings (“Europe”, “Asia”), with the headings not selectable and announced as group labels.', ['optgroup', 'dropdown sections', 'categories in dropdown']),
  ],
  boards: {
    anatomy: [
      b('label', 'Give my select a visible label above it (“Country”), connected to the field.'),
      b('trigger', 'Make my select’s field look like my text inputs (48px tall, border, corners) and show the chosen option, or “Choose…” in muted text.'),
      b('chevron', 'Add a 16px chevron at the end of my select that points down when closed and up when open.'),
      b('listbox', 'Show my select’s options in a listbox just below the field: same width, 8px corners, a soft shadow, at most 6 rows tall, scrolling inside.'),
      b('option', 'Make each option in my select’s list 40px tall with 12px side padding; the chosen one shows a tick at the end.'),
    ],
    states: [
      b('enabled', 'Show my select closed, with its chosen option or a “Choose…” prompt and a down chevron.'),
      b('focus', 'When my select is reached with Tab, give it the same focus ring as my text inputs.'),
      b('expanded', 'When my select is open, show the list below it, flip the chevron up and mark it as expanded (aria-expanded="true").'),
      b('error-state', 'If my required select is left empty, give it a red border and an error message below (“Choose a country”).'),
      b('disabled-state', 'When my select can’t be used, show it at about 40% opacity and don’t open the list.'),
    ],
    behavior: [
      b('arrow-key-navigation', 'In my select, ↑ and ↓ move the highlight through the options, Home and End jump to the first and last, and Enter picks the highlighted one.'),
      b('typeahead', 'Add type-ahead to my select: typing letters while it’s focused jumps to the first option starting with them (typing “Ge” jumps to Germany).'),
      b('dismissible', 'Close my select’s list with Escape, a click outside, or picking an option, and put focus back on the field.'),
    ],
  },
};

/* ---------- Multi-select ---------- */
const ms = vary('multi-select', `${PICK.replace('Enter picks it', 'Enter or Space toggles it and the list stays open')} Mark the list aria-multiselectable="true".`);
const MULTI_SELECT: Family = {
  slug: 'multi-select', name: 'Multi-select', category: 'form', aliases: [],
  confused: [
    { name: 'Checkbox', href: '/library/components/checkbox', note: 'shows every choice at once. A multi-select tucks them into a list.' },
    { name: 'Select', href: '/library/components/select', note: 'picks only one option.' },
  ],
  keywords: ['multi select', 'multiple select', 'pick many', 'tags input', 'dropdown with checkboxes', 'select multiple options'],
  summary: 'A dropdown where you can pick several options, which then show as small tags.',
  about: 'Use it when people may pick several options from a long list, like skills or interests. Show what they picked so they can check it and remove things easily.',
  sources: [APG('listbox'), GALLERY('select')],
  variations: [
    ms('style', 'outlined', 'Outlined', 'A bordered box that holds your picks.', 'Style my multi-select as outlined, matching my text inputs, with the chosen items shown inside the field.', ['bordered multi select']),
    ms('style', 'filled', 'Filled', 'A shaded box that holds your picks.', 'Style my multi-select as filled: a light grey fill and a bottom line, with the chosen items inside.', ['grey multi select']),
    ms('variant', 'chips', 'Chips', 'Each pick shows as a small tag you can remove with ×.', 'Show the chosen options in my multi-select as input chips inside the field, each with a remove (×) button named “Remove <option>”; Backspace in an empty field removes the last one.', ['tags', 'chips in dropdown', 'pills']),
    ms('variant', 'summary', 'Count summary', 'Says “3 selected” to keep the box small.', 'Show my multi-select’s choices as a count (“3 selected”) instead of listing them, with the full list visible when opened.', ['3 selected', 'count']),
    ms('variant', 'checks', 'Checkbox list', 'The open list has a checkbox beside each option.', 'Show a checkbox next to each option in my multi-select’s open list; clicking an option toggles its checkbox and keeps the list open.', ['dropdown checkboxes', 'checklist dropdown']),
  ],
  boards: {
    anatomy: [
      b('trigger', 'Make my multi-select field look like my text inputs, grow taller to fit the chosen chips, and show a chevron at the end.'),
      b('listbox', 'Show my multi-select’s options in a listbox below the field that stays open while picking several.'),
      b('option', 'Give each option in my multi-select’s list a checkbox and a 40px row; chosen rows show a ticked checkbox.'),
      b('remove-button', 'Give each chip in my multi-select a small × remove button, at least 24px to tap, named “Remove <option>”.'),
      b('overflow-count', 'When more than 3 options are chosen in my multi-select, show the first 3 chips and then “+2” for the rest.'),
    ],
  },
};

/* ---------- Combobox ---------- */
const co = vary('combobox', `Pattern: an editable combobox (role="combobox" on the input, aria-autocomplete="list", aria-controls the listbox, aria-activedescendant for the highlighted option). Typing filters the list; ↑/↓ move the highlight; Enter picks; Escape closes, then clears. Announce the number of results politely. ${KEEP}`);
const COMBOBOX: Family = {
  slug: 'combobox', name: 'Combobox', category: 'form', aliases: [],
  confused: [
    { name: 'Select', href: '/library/components/select', note: 'only lets you pick from the list. A combobox also lets you type to narrow it down.' },
    { name: 'Autocomplete', href: '/library/components/autocomplete', note: 'suggests ways to finish what you are typing, and any text is allowed. A combobox is for picking from a set list.' },
  ],
  keywords: ['searchable dropdown', 'dropdown with search', 'type to filter', 'filterable select', 'search select', 'typeahead dropdown'],
  summary: 'A dropdown you can type into, so the list shrinks to the matches.',
  about: 'A combobox is a mix of a text box and a list. It suits long lists, like countries or time zones. Typing a few letters shows only the matching options.',
  sources: [APG('combobox'), GALLERY('combobox')],
  variations: [
    co('style', 'outlined', 'Outlined', 'A bordered box you can type in, with an arrow at the end.', 'Style my combobox as outlined, matching my text inputs, with a chevron button at the end that opens the full list.', ['bordered combobox']),
    co('style', 'filled', 'Filled', 'A shaded box you can type in, with an arrow at the end.', 'Style my combobox as filled: a light grey fill, a bottom line and a chevron at the end.', ['grey combobox']),
    co('variant', 'filter', 'Filter list', 'Typing hides the options that don’t match.', 'Make my combobox filter its list as the user types, matching anywhere in the option name, and show “No matches” when nothing fits.', ['filter options', 'searchable']),
    co('variant', 'free', 'Free text', 'You can pick from the list or type something new.', 'Let my combobox accept free text: the list suggests options, but whatever the user types is kept as the value if they don’t pick one.', ['custom value', 'editable dropdown']),
    co('variant', 'create', 'Create option', 'If nothing matches, the list offers to add what you typed.', 'When nothing in my combobox matches, show a “Create “<typed text>”” option at the bottom of the list that adds it as a new choice.', ['add new option', 'create tag']),
  ],
  boards: {
    anatomy: [
      b('label', 'Give my combobox a visible label above it (“Time zone”), connected to the input.'),
      b('text-box', 'Make my combobox’s text box look like my text inputs; typing in it filters the list below.'),
      b('chevron', 'Put a chevron button at the end of my combobox that opens the full list; hide it from the Tab order.'),
      b('listbox', 'Show my combobox’s matching options in a listbox below the text box, at most 6 rows tall, scrolling inside.'),
      b('active-option', 'Show the option highlighted by the arrow keys in my combobox with a light accent background, and keep it scrolled into view.'),
      b('clear-button', 'Add a clear button (×) to my combobox that appears when it has text, empties it and keeps focus in the text box.'),
    ],
    behavior: [
      b('filtering', 'Filter my combobox’s list as the user types: case-insensitive, matching anywhere in the option, and announce how many matches there are.'),
      b('arrow-key-navigation', 'In my combobox, ↓ opens the list and highlights the first match, ↑/↓ move through the matches while the cursor stays in the text box, and Enter picks the highlighted one.'),
      b('dismissible', 'Close my combobox’s list with Escape (a second Escape clears the text), a click outside, or picking an option.'),
    ],
  },
};

/* ---------- Autocomplete ---------- */
const au = vary('autocomplete', `Pattern: a text input with role="combobox" and aria-autocomplete (list or both) and a listbox of suggestions. Any typed text is allowed; suggestions help finish it. ↑/↓ move through suggestions, Enter picks, Escape closes. Wait for a short pause in typing (debounce, about 250ms) before fetching suggestions, and announce the number of suggestions politely. ${KEEP}`);
const AUTOCOMPLETE: Family = {
  slug: 'autocomplete', name: 'Autocomplete', category: 'form', aliases: [],
  confused: [
    { name: 'Combobox', href: '/library/components/combobox', note: 'makes you pick from a set list. Autocomplete only suggests, and you can type anything.' },
    { name: 'Search Input', note: 'the box itself. Autocomplete is the list of suggestions that can appear under it.' },
  ],
  keywords: ['search suggestions', 'suggestions while typing', 'type ahead', 'address lookup', 'autosuggest', 'predictive search', 'google style suggestions'],
  summary: 'Suggestions appear under a box as you type, so you can finish faster, like a search bar.',
  about: 'Autocomplete guesses what you are typing and offers to finish it. You can still type anything you like. It is common in search bars and address forms.',
  sources: [APG('combobox'), 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete'],
  variations: [
    au('style', 'plain', 'Plain list', 'A simple list of suggestions under the box.', 'Style my autocomplete suggestions as a plain list below the input: same width, 40px rows, a soft shadow and 8px corners.', ['suggestion list']),
    au('style', 'highlight', 'Highlighted match', 'The letters you typed are bold in each suggestion.', 'In my autocomplete suggestions, show the part that matches the typed text in bold and the rest in regular weight.', ['bold match', 'highlight typed text']),
    au('variant', 'search', 'Search suggestions', 'Popular searches appear as you type, each with a small icon.', 'Add search suggestions to my search input: up to 6 suggestions, each with a magnifying-glass icon; picking one fills the box and searches.', ['search box suggestions', 'predictive search']),
    au('variant', 'inline', 'Inline completion', 'The rest of the word appears in grey inside the box. Press Tab to accept it.', 'Add inline completion to my input: after the typed text, show the rest of the top suggestion in muted grey inside the field; Tab or → accepts it, typing anything else ignores it (aria-autocomplete="both").', ['ghost text', 'inline suggestion', 'tab to complete']),
    au('variant', 'address', 'Address lookup', 'Each suggestion shows a street on one line and the city below.', 'Add address lookup to my address field: suggestions show the street in bold and the city and postcode below in muted text; picking one fills the street, city and postcode fields.', ['address autocomplete', 'postcode lookup', 'location search']),
  ],
  boards: {
    anatomy: [
      b('text-box', 'Make my autocomplete input look like my text inputs; any text is allowed.'),
      b('listbox', 'Show my autocomplete suggestions in a listbox below the input, at most 6 rows.'),
      b('option', 'Make each autocomplete suggestion a 40px row with a small icon and the suggestion text.'),
      b('match-highlight', 'In each autocomplete suggestion, make the part that matches what the user typed bold.'),
      b('active-option', 'Highlight the suggestion chosen with the arrow keys with a light accent background.'),
    ],
    behavior: [
      b('debounce', 'Debounce my autocomplete: wait until the user pauses typing for about 250ms before fetching suggestions, and ignore answers to older requests.'),
      b('filtering', 'Show only suggestions that start with or contain what the user typed, best matches first, at most 6.'),
      b('arrow-key-navigation', 'In my autocomplete, ↑/↓ move through the suggestions while the cursor stays in the input, and Enter picks the highlighted one.'),
    ],
  },
};

export const FORM: Family[] = [TEXT_INPUT, TEXTAREA, CHECKBOX, RADIO, SWITCH, SLIDERS, RANGE_SLIDER, SELECT, MULTI_SELECT, COMBOBOX, AUTOCOMPLETE];
