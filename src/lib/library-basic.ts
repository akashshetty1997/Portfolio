// Basic Components, batch 1: the families around Button. Each keeps visual styles (how it looks) apart from
// functional variants (what it does), and teaches its parts on a vocabulary board with prompts of its own.
import type { BoardEntry, Dimension, Family, Variation } from './library.ts';
import { KEEP } from './library-vocab.ts';

export const GALLERY = (x: string) => `https://component.gallery/components/${x}/`;

/** A variation whose demo is the family's own renderer (components/library/basic-demos.tsx). */
export const vary = (c: string, tail: string) => (dimension: Dimension, id: string, name: string, summary: string, ask: string, keywords: string[] = []): Variation => ({
  id, name, dimension, summary, aliases: [], keywords,
  demo: dimension === 'style' ? { c, look: id } : { c, variant: id },
  prompt: `${ask}\n${tail}`,
});
export const b = (term: string, prompt: string): BoardEntry => ({ term, prompt });

/* ---------- Icon Button ---------- */
const ib = vary('icon-button', `Size: a 40px button with a 24px icon, and a hit area of at least 44×44px (48×48 on touch screens).
Accessibility: give it an accessible name that says the action (“Delete”, not “Trash icon”), show a clear focus indicator, and show a tooltip with the same name on hover and keyboard focus. ${KEEP}`);
const ICON_BUTTON: Family = {
  slug: 'icon-button', name: 'Icon Button', category: 'basic', aliases: [],
  confused: [
    { name: 'Button', href: '/library/components/button', note: 'has words on it. Use an icon button only when the picture is obvious.' },
    { name: 'Floating action button', note: 'a bigger round button that floats over the page for the screen’s main action.' },
  ],
  keywords: ['icon only button', 'button with just an icon', 'round icon button', 'toolbar icon'],
  summary: 'A button that shows only a small picture, like an X to close or a heart to like.',
  about: 'Icon buttons save space in toolbars and cards. With no words on them, give each a hidden name that screen readers (tools that read the screen aloud) can say. A small hint bubble helps too.',
  sources: [GALLERY('icon-button'), 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
  variations: [
    ib('style', 'standard', 'Standard', 'Just the icon. A soft circle shows behind it when you point at it or press it.', 'Style my icon buttons as standard icon buttons: no visible container at rest, the icon in the text colour, and a circular state layer on hover and press.', ['plain icon', 'ghost icon button']),
    ib('style', 'filled', 'Filled', 'The icon sits in a solid coloured circle. The loudest choice.', 'Style my main icon button as a filled icon button: a solid circle in my accent colour with the icon in white or a high-contrast colour.', ['solid icon button', 'circle button']),
    ib('style', 'tonal', 'Tonal', 'A soft, lightly coloured circle. Easy to see but calm.', 'Style my icon buttons as tonal icon buttons: a soft tint of my accent colour as the circle, the icon in a darker shade of it.', ['soft icon button', 'tinted']),
    ib('style', 'outlined', 'Outlined', 'A thin ring drawn around the icon.', 'Style my icon buttons as outlined icon buttons: a 1.5px ring in a neutral colour, transparent inside, icon in the text colour.', ['ring icon button', 'bordered icon']),
    ib('variant', 'toggle', 'Toggle', 'Switches on and off, like a heart for “favourite”.', 'Make my favourite icon button a toggle: an outlined heart when off, a filled heart in my accent colour when on. Announce its on/off state to screen readers (aria-pressed).', ['favourite button', 'like button', 'heart button', 'on off icon']),
    ib('variant', 'overflow', 'Overflow menu', 'Three dots that open a menu of extra actions.', 'Add an overflow menu button: an icon button with three vertical dots (⋮) named “More options” that opens a menu of less common actions below it. It announces that it opens a menu (aria-haspopup) and whether it’s open (aria-expanded).', ['three dots', 'kebab menu', 'more options', 'dots menu']),
  ],
  boards: {
    anatomy: [
      b('container', 'Give my icon buttons a 40px circular container that is invisible at rest and shows a soft circle on hover and press.'),
      b('glyph', 'Use a 24px icon inside my icon buttons, centred, in the current text colour, from the same icon set as the rest of my app.'),
      b('hit-area', 'Make my icon buttons easier to tap: keep them looking 40px, but give each a hit area of at least 48×48px, with 8px between neighbouring buttons.'),
      b('accessible-name', 'Give every icon-only button an accessible name that says the action, such as “Close”, “Delete draft” or “Add to favourites”. Show the same words in a tooltip.'),
      b('focus-indicator', 'Show a clear focus indicator on my icon buttons for keyboard users: a 2px outline around the circle, offset by 2px.'),
    ],
    states: [
      b('enabled', 'Keep my icon buttons quiet at rest: just the icon, no container. Hover, focus, pressed, selected and disabled are changes from this.'),
      b('hover', 'On hover, show a circular state layer behind the icon at about 8% of the icon colour, with a pointer cursor.'),
      b('focus', 'On keyboard focus, show a focus indicator ring around the icon button and its tooltip.'),
      b('pressed', 'While pressed, deepen the circle behind the icon to about 12% so the press feels instant.'),
      b('selected', 'When my toggle icon button is on, fill the icon and tint the circle in my accent colour; when off, show the outlined icon.'),
      b('disabled-state', 'When the action isn’t available, show the icon button at about 40% opacity, ignore presses, and keep its tooltip explaining why.'),
    ],
  },
};

/* ---------- Button Group ---------- */
const bg = vary('button-group', `Each button keeps its own label, a hit area at least 44px tall and a focus indicator. Wrap them in a container with role="group" and an accessible name such as “Text formatting”. ${KEEP}`);
const BUTTON_GROUP: Family = {
  slug: 'button-group', name: 'Button Group', category: 'basic', aliases: [],
  confused: [
    { name: 'Segmented control', note: 'looks similar, but one option always stays chosen, like tabs. In a button group, each button does its own thing.' },
    { name: 'Toolbar', note: 'a bigger strip of controls, often split into several groups.' },
  ],
  keywords: ['joined buttons', 'buttons side by side', 'row of buttons', 'button bar', 'connected buttons'],
  summary: 'A few related buttons joined in one row, like Cut, Copy and Paste.',
  about: 'Joining them shows the actions belong together. Keep it short: two to five buttons.',
  sources: [GALLERY('button-group'), 'https://getbootstrap.com/docs/5.3/components/button-group/'],
  variations: [
    bg('style', 'attached', 'Attached', 'The buttons touch, with thin lines between them.', 'Style my button group as attached: the buttons touch, only the outer corners are rounded, with a 1px divider between neighbours.', ['connected', 'joined']),
    bg('style', 'spaced', 'Spaced', 'Each button stands alone, with a small gap between.', 'Style my button group as spaced: each button keeps its full rounded shape, with an 8px gap between buttons.', ['gap between buttons', 'separate buttons']),
    bg('variant', 'horizontal', 'Horizontal', 'Side by side in a row. The usual choice.', 'Lay out my related actions (Cut, Copy, Paste) as a horizontal button group in one row.', ['row']),
    bg('variant', 'vertical', 'Vertical', 'Stacked in a column, good for narrow spaces or side panels.', 'Lay out my related actions as a vertical button group, stacked in one column with full-width buttons.', ['stacked buttons', 'column of buttons']),
  ],
  boards: {
    anatomy: [
      b('button', 'Keep each button in my group a separate action with its own short label (“Cut”, “Copy”, “Paste”), all the same height.'),
      b('divider', 'Separate the buttons in my attached group with a 1px divider in a slightly darker shade of the button colour.'),
      b('corner-radius', 'Round only the outer corners of my button group (12px): the first button’s left corners and the last button’s right corners. Inner corners stay square.'),
      b('gap', 'Put an 8px gap between the buttons in my group instead of joining them, and keep each button’s full rounded shape.'),
    ],
  },
};

/* ---------- Badge ---------- */
const bd = vary('badge', `Placement: the top-right corner of its anchor, overlapping the edge slightly. Keep text contrast at least 4.5:1 and don’t rely on colour alone.
Screen readers: include the meaning in the anchor’s accessible name, for example “Messages, 3 unread”. ${KEEP}`);
const BADGE: Family = {
  slug: 'badge', name: 'Badge', category: 'basic', aliases: [],
  confused: [
    { name: 'Chip / Tag', href: '/library/components/chip', note: 'a bigger label that stands on its own and can often be pressed. A badge sits on top of something else.' },
    { name: 'Notification', note: 'the message itself. A badge only tells you something new is there.' },
  ],
  keywords: ['red dot', 'notification number', 'unread count', 'little number on icon', 'counter'],
  summary: 'A small dot or number on an icon, like the red number on an app icon.',
  about: 'Badges point out new or waiting things, like unread messages or items in a cart. Use them rarely, or nothing stands out.',
  sources: [GALLERY('badge'), 'https://getbootstrap.com/docs/5.3/components/badge/'],
  variations: [
    bd('style', 'filled', 'Filled', 'A solid, bright badge. The easiest to notice.', 'Style my badges as filled: a solid alert colour (red or my accent) with white text, fully rounded.', ['solid badge', 'red badge']),
    bd('style', 'soft', 'Soft', 'A light coloured background with darker text. Calmer.', 'Style my badges as soft: a light tint of the colour with darker text of the same hue, fully rounded.', ['tonal badge', 'subtle badge']),
    bd('style', 'outline', 'Outline', 'A thin border with no colour inside.', 'Style my badges as outline: a 1px border in the badge colour, no fill, text in the same colour.', ['bordered badge']),
    bd('variant', 'dot', 'Dot', 'A small dot that means “something new”, with no number.', 'Add a dot badge to my bell icon: an 8px dot that means “something new” without a number.', ['red dot', 'new indicator', 'unread dot']),
    bd('variant', 'count', 'Count', 'A number that says how many.', 'Add a count badge to my messages icon showing the number of unread messages, about 18px tall with the number centred.', ['number badge', 'unread number']),
    bd('variant', 'max', 'Overflow count', 'Big numbers stop at a limit, like “99+”.', 'Cap my count badges at 99: show “99+” for anything larger, and widen the badge into a pill so the text fits.', ['99+', 'max number', 'big number']),
  ],
  boards: {
    anatomy: [
      b('anchor', 'Attach the badge to my bell icon as its anchor, so the badge moves with it and never covers the icon’s centre.'),
      b('container', 'Make my badge’s container a fully rounded pill, at least 18px tall, that widens to fit its number.'),
      b('count', 'Show the unread count inside my badge in a bold 11–12px font, centred, with tabular (even-width) numbers.'),
      b('overflow-count', 'When the count is over 99, show “99+” in my badge instead of the full number.'),
      b('placement', 'Place my badge on the top-right corner of its icon, overlapping the edge by about a third of its size.'),
    ],
  },
};

/* ---------- Avatar ---------- */
const av = vary('avatar', `Size: 40px by default (24, 32 or 56px where needed). Give the image alt text with the person’s name, or hide it from screen readers when the name is already shown next to it. ${KEEP}`);
const AVATAR: Family = {
  slug: 'avatar', name: 'Avatar', category: 'basic', aliases: [],
  confused: [
    { name: 'Icon', href: '/library/components/icon', note: 'a small picture for an action or idea. An avatar stands for a person or account.' },
    { name: 'Thumbnail', note: 'a small preview of any picture or file, not a person.' },
  ],
  keywords: ['profile picture', 'user photo', 'round photo', 'user icon', 'pfp'],
  summary: 'A small photo, initials or icon that stands for a person or account.',
  about: 'Avatars help you spot who’s who at a glance. Always plan for people who have no photo.',
  sources: [GALLERY('avatar')],
  variations: [
    av('style', 'circle', 'Circle', 'Round. The most common shape for people.', 'Style my avatars as circles: the photo cropped to fill a perfect circle.', ['round avatar']),
    av('style', 'rounded', 'Rounded square', 'A square with soft corners. Often used for teams or apps.', 'Style my avatars as rounded squares: the image cropped square with a corner radius of about 25% of its size.', ['square avatar', 'squircle']),
    av('style', 'ring', 'With ring', 'A thin ring around it, so it stands out on busy backgrounds.', 'Give my avatars a 2px ring in the page background colour plus a 1px outer border, so they stand out on photos and colour.', ['border avatar', 'outlined avatar']),
    av('variant', 'image', 'Image', 'A photo of the person.', 'Show the person’s photo in my avatar, cropped to fill the shape without stretching (object-fit: cover).', ['photo']),
    av('variant', 'initials', 'Initials', 'One or two letters, used when there’s no photo.', 'When there’s no photo, show the person’s initials (one or two letters) on a colour picked consistently from their name, with enough contrast.', ['letters', 'no photo']),
    av('variant', 'status', 'With status', 'A small dot that shows online, away or busy.', 'Add a status indicator to my avatars: a 10px dot on the bottom-right with a ring in the background colour, green for online, grey for offline. Include the status in the accessible name.', ['online dot', 'presence']),
  ],
  boards: {
    anatomy: [
      b('image', 'Crop the photo in my avatar to fill its shape without stretching, centred on the face.'),
      b('initials', 'Show initials in my avatar when there’s no photo: two letters, medium weight, centred, sized at about 40% of the avatar.'),
      b('fallback', 'Give my avatars a fallback chain: the photo, then the person’s initials if the photo is missing or fails to load, then a generic person icon.'),
      b('corner-radius', 'Make my avatars perfect circles (corner radius 50%); use rounded squares only for teams and organisations.'),
      b('status-indicator', 'Add a status indicator to my avatars: a 10px dot on the bottom-right edge with a 2px ring in the page colour, plus the status in text for screen readers.'),
    ],
  },
};

/* ---------- Avatar Group ---------- */
const ag = vary('avatar-group', `Show at most four or five avatars, then an overflow count like “+3”. Each avatar has the person’s name as its accessible name; the overflow count reads as “3 more people”. ${KEEP}`);
const AVATAR_GROUP: Family = {
  slug: 'avatar-group', name: 'Avatar Group', category: 'basic', aliases: [],
  confused: [{ name: 'Avatar', href: '/library/components/avatar', note: 'one person. A group shows several, usually overlapping.' }],
  keywords: ['stacked avatars', 'overlapping profile pictures', 'team members', 'who is here', 'facepile'],
  summary: 'Several avatars in a row, usually overlapping, plus a count for the rest.',
  about: 'They show who’s involved, like teammates or guests, without listing everyone.',
  sources: [GALLERY('avatar')],
  variations: [
    ag('style', 'overlap', 'Overlapping', 'Each picture tucks partly behind the next, with a thin ring between them.', 'Show my avatar group overlapping: each avatar overlaps the previous one by about a quarter of its width, with a 2px ring in the background colour.', ['stacked']),
    ag('style', 'spaced', 'Spaced', 'Side by side with a small gap. Easier to tap one.', 'Show my avatar group spaced: avatars side by side with a 4px gap and no overlap.', ['gap', 'row of avatars']),
    ag('variant', 'overflow', 'With overflow count', 'Shows a few, then “+3” for the rest.', 'Show the first four avatars in my group, then a circle with an overflow count like “+3” in the same size and style.', ['+3', 'more people']),
    ag('variant', 'spread', 'Spread on hover', 'The stack fans out when you point at it or tab to it.', 'Make my overlapping avatar group spread apart on hover or keyboard focus (about 200ms, ease-out) so each face is fully visible, and close back when the pointer leaves. Skip the motion with reduced motion.', ['fan out', 'expand on hover']),
  ],
  boards: {
    anatomy: [
      b('avatar', 'Use the same avatar size and shape for every person in my avatar group (32px circles).'),
      b('overlap', 'Overlap the avatars in my group by about 8px each, with later avatars drawn on top.'),
      b('ring', 'Give each avatar in my group a 2px ring in the page background colour so overlapping faces stay separate.'),
      b('overflow-count', 'After four avatars, show an overflow count circle like “+3” in my avatar group, styled like an avatar with a neutral background.'),
    ],
  },
};

/* ---------- Tooltip ---------- */
const tt = vary('tooltip', `Behaviour: appear after a short show delay (about 500ms) on hover and straight away on keyboard focus; stay while the pointer moves onto it; close on Escape, on blur, and when the pointer leaves. On touch screens, show it on long press.
Content: a short phrase. Never put essential information or links only in a tooltip. ${KEEP}`);
const TOOLTIP: Family = {
  slug: 'tooltip', name: 'Tooltip', category: 'basic', aliases: [],
  confused: [
    { name: 'Popover', note: 'opens when clicked and can hold buttons, links or forms. A tooltip only shows a short hint.' },
    { name: 'Hover card', note: 'a bigger preview, like a profile card, that shows when you point at something.' },
    { name: 'Toast', href: '/library/components/toast', note: 'a message about something that just happened, not a label for a button.' },
  ],
  keywords: ['hover text', 'hint on hover', 'small popup label', 'help text bubble', 'title on hover'],
  summary: 'A small hint bubble that appears when you point at something or tab to it.',
  about: 'Tooltips name icon buttons and explain small things. They must also work without a mouse and be easy to read.',
  sources: ['https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/', 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', GALLERY('tooltip')],
  variations: [
    tt('style', 'dark', 'Dark', 'A dark bubble with light text. Stands out on light pages.', 'Style my tooltips dark: near-black background, white 13px text, 6px corner radius, 6px 10px padding, small arrow.', ['black tooltip', 'inverse']),
    tt('style', 'light', 'Light', 'A white bubble with a thin border and a soft shadow.', 'Style my tooltips light: white background, dark text, a 1px neutral border and a soft shadow, with an arrow.', ['white tooltip', 'bordered tooltip']),
    tt('variant', 'plain', 'Plain', 'One short line naming the control.', 'Add a plain tooltip to each icon button that repeats its accessible name, like “Delete”.', ['simple tooltip', 'label tooltip']),
    tt('variant', 'rich', 'Rich', 'A title plus a sentence of explanation.', 'Add a rich tooltip to my “Auto-save” setting: a bold title and one sentence explaining it, up to about 240px wide.', ['tooltip with title', 'help tooltip']),
    tt('variant', 'shortcut', 'With shortcut', 'Names the action and the keys that do it.', 'Show the keyboard shortcut in my toolbar tooltips, like “Bold  ⌘B”, with the keys in a lighter style.', ['keyboard shortcut', 'hotkey hint']),
  ],
  boards: {
    anatomy: [
      b('trigger', 'Show a tooltip when my icon button (the trigger) is hovered or focused, and link them so screen readers announce it (aria-describedby).'),
      b('container', 'Make my tooltip a small dark bubble: 6px corner radius, 6px 10px padding, white 13px text, at most 240px wide.'),
      b('tooltip-arrow', 'Add an arrow to my tooltip: a small 6px triangle in the tooltip’s colour, pointing at the centre of the trigger.'),
      b('placement', 'Place my tooltips above their trigger with an 8px gap, and flip them below when there isn’t room at the top.'),
    ],
    behavior: [
      b('show-delay', 'Wait about 500ms before showing my tooltips on hover, but show them straight away if another tooltip was just open.'),
      b('opens-on-focus', 'Show my tooltips when their trigger gets keyboard focus, not only on mouse hover, and hide them on blur.'),
      b('hoverable', 'Keep my tooltip open while the pointer moves from the trigger onto the tooltip itself.'),
      b('dismissible', 'Let people close my tooltips with the Escape key without moving the pointer or focus.'),
      b('long-press', 'On touch screens, show my tooltips on long press (about 500ms) and hide them a moment after the finger lifts.'),
    ],
  },
};

/* ---------- Separator / Divider ---------- */
const dv = vary('divider', `Look: a 1px line in a subtle neutral (about 12–16% of the text colour), with 16–24px of space above and below.
Accessibility: if it’s only visual, hide it from screen readers; if it separates groups of content, use a real separator element. ${KEEP}`);
const DIVIDER: Family = {
  slug: 'divider', name: 'Separator / Divider', category: 'basic', aliases: [],
  confused: [{ name: 'Border', note: 'the outline of a box. A divider is a line between things.' }],
  keywords: ['line between sections', 'horizontal rule', 'separator line', 'hr', 'thin line'],
  summary: 'A thin line that splits one group of content from the next.',
  about: 'Dividers make a page easier to scan when empty space alone isn’t enough. Often more space works better than more lines.',
  sources: [GALLERY('separator'), 'https://www.w3.org/WAI/ARIA/apg/practices/structural-roles/'],
  variations: [
    dv('style', 'solid', 'Solid', 'A plain, faint line.', 'Style my dividers as a solid 1px line in a subtle neutral colour.', ['plain line']),
    dv('style', 'dashed', 'Dashed', 'A line made of dashes. Lighter and more casual.', 'Style my dividers as a dashed 1px line (4px dashes, 4px gaps) in a subtle neutral colour.', ['dotted line', 'dashes']),
    dv('variant', 'full', 'Full width', 'Runs from edge to edge to split big sections.', 'Separate the sections of my page with a full-width divider that runs edge to edge.', ['edge to edge']),
    dv('variant', 'inset', 'Inset', 'Starts partway in, lined up with the text.', 'Use inset dividers between my list items: each line starts where the text starts (after the 56px icon column), not at the edge.', ['indented line']),
    dv('variant', 'vertical', 'Vertical', 'An upright line between things side by side, like toolbar groups.', 'Add a vertical divider between the groups in my toolbar: 1px wide, about 24px tall, centred.', ['vertical line', 'between toolbar items']),
    dv('variant', 'labelled', 'With label', 'A line broken by a word in the middle, like “or”.', 'Add a labelled divider between the sign-in options: a line on each side with “or” in the middle in small muted text.', ['or divider', 'text in line']),
  ],
  boards: {
    anatomy: [
      b('stroke', 'Make my dividers a 1px stroke in a subtle neutral (about 12% of the text colour); never darker than the text around them.'),
      b('inset', 'Inset my list dividers so they start where the item text starts, not at the left edge.'),
      b('margin', 'Give my dividers 16px of margin above and below so they don’t crowd the content.'),
      b('label', 'Put a short label in the middle of my divider, like “or”, in small muted text with a gap on each side of the line.'),
    ],
  },
};

/* ---------- Chip / Tag ---------- */
const ch = vary('chip', `Size: 32px tall with a hit area at least 44px tall, 12px side padding, 8px between chips.
Accessibility: use real buttons (or checkboxes for filters) so they work with the keyboard, and show a clear focus indicator. ${KEEP}`);
const CHIP: Family = {
  slug: 'chip', name: 'Chip / Tag', category: 'basic', aliases: [],
  confused: [
    { name: 'Badge', href: '/library/components/badge', note: 'a tiny dot or number stuck onto something else.' },
    { name: 'Button', href: '/library/components/button', note: 'does an action. Chips filter, pick or label something.' },
  ],
  keywords: ['tag', 'pill', 'filter pill', 'label pill', 'removable tag', 'category tag'],
  summary: 'A small rounded label for filtering, picking or tagging.',
  about: 'Chips are small and sit in rows. Tags show a category. Filter chips switch on and off. Input chips can be removed.',
  sources: [GALLERY('badge'), 'https://developer.android.com/develop/ui/compose/components/chip'],
  variations: [
    ch('style', 'outlined', 'Outlined', 'A thin border with nothing filled inside.', 'Style my chips as outlined: a 1px neutral border, transparent fill, 8px corner radius.', ['bordered chip']),
    ch('style', 'filled', 'Filled', 'A soft coloured background and no border.', 'Style my chips as filled: a soft neutral or tinted background, no border, 8px corner radius.', ['tonal chip', 'soft chip']),
    ch('variant', 'filter', 'Filter chip', 'Switches a filter on and off. Shows a check mark when on.', 'Add filter chips above my results (“Open now”, “Free delivery”): pressing one toggles it, and a selected chip shows a check mark and a tinted fill. Announce the selected state.', ['filter', 'toggle chip', 'selectable tag']),
    ch('variant', 'input', 'Input chip', 'Something you typed in, which you can remove with ×.', 'Show each email I add to the “To” field as an input chip with the address and a remove button (×) named “Remove [address]”. Backspace removes the last chip.', ['removable tag', 'email chip', 'token']),
    ch('variant', 'suggestion', 'Suggestion chip', 'A suggested reply or search you can tap.', 'Show suggestion chips under my search box (“Pizza”, “Sushi”); tapping one fills in the search.', ['quick reply', 'suggested search']),
    ch('variant', 'tag', 'Tag', 'A label that just shows a category. You can’t press it.', 'Show a static tag on each article card with its category (“Design”), small and muted, and not interactive.', ['category label', 'static tag']),
  ],
  boards: {
    anatomy: [
      b('container', 'Make my chips 32px tall with an 8px corner radius and 12px horizontal padding.'),
      b('label', 'Keep chip labels to one or two words, in sentence case, never cut off.'),
      b('leading-icon', 'Add an optional 18px leading icon to my chips, with a 6px gap before the label.'),
      b('remove-button', 'Add a remove button (×) to the end of my input chips: an 18px icon with a 24px hit area, named “Remove [label]” for screen readers.'),
    ],
    states: [
      b('enabled', 'Keep my chips calm at rest: a neutral outline or soft fill. Hover, focus, selected and disabled are changes from this.'),
      b('hover', 'On hover, add a faint state layer over my chips (about 8% of the text colour).'),
      b('focus', 'On keyboard focus, show a 2px focus indicator around the chip.'),
      b('selected', 'When a filter chip is selected, tint its background with my accent colour, add a leading check mark, and announce it as selected.'),
      b('disabled-state', 'Show unavailable chips at about 40% opacity and ignore presses.'),
    ],
  },
};

/* ---------- Typography ---------- */
const ty = vary('typography', `Use one or two font families, a clear type scale (for example 14, 16, 20, 28, 40px), body text at 16–18px with a line height around 1.5, and text contrast of at least 4.5:1. Text must stay readable when zoomed to 200%. Keep my existing colours.`);
const TYPOGRAPHY: Family = {
  slug: 'typography', name: 'Typography', category: 'basic', aliases: [],
  confused: [{ name: 'Font', note: 'one style of letters. Typography is how all the text is set up: size, boldness, spacing and what stands out.' }],
  keywords: ['text style', 'fonts', 'font size', 'headings and text', 'type scale', 'text hierarchy'],
  summary: 'How text is styled: size, boldness and spacing that make it easy to read.',
  about: 'Good typography shows people the most important thing first. It also keeps long text comfortable to read.',
  sources: ['https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html', 'https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html'],
  variations: [
    ty('style', 'sans', 'Sans-serif', 'Clean letters without little feet. Modern and neutral.', 'Set my app’s text in a sans-serif font (like Inter or the system UI font).', ['modern font', 'clean font']),
    ty('style', 'serif', 'Serif', 'Letters with small feet. Classic, like a newspaper.', 'Set my headings in a serif font for a classic, editorial feel, and keep body text in a readable serif or sans-serif.', ['classic font', 'editorial', 'newspaper font']),
    ty('style', 'mono', 'Monospace', 'Every letter takes the same width. Looks technical, like code.', 'Use a monospace font for code, numbers in tables and technical labels; keep everything else in my main font.', ['code font', 'typewriter']),
    ty('variant', 'display', 'Display heading', 'A big, bold headline for the top of a page.', 'Give my landing page a display heading: 48–64px, bold, tight letter spacing (about −2%), line height around 1.05.', ['big headline', 'hero title']),
    ty('variant', 'eyebrow', 'Eyebrow', 'A small label above a heading.', 'Add an eyebrow above each section heading: 12–13px, uppercase, semi-bold, letter spacing about 8%, in a muted or accent colour.', ['small label above heading', 'overline', 'kicker']),
    ty('variant', 'caption', 'Caption', 'Small supporting text under pictures or numbers.', 'Style captions under images and charts at 13–14px in a muted colour with a line height around 1.4.', ['small text', 'image caption', 'helper text']),
  ],
  boards: {
    anatomy: [
      b('heading', 'Give my page one H1 and use H2 for sections and H3 for parts, each a clear step smaller than the one above.'),
      b('body-text', 'Set my body text at 17px with a line height of 1.55 in a high-contrast colour.'),
      b('font-weight', 'Use only three font weights: regular (400) for body text, semi-bold (600) for labels, bold (700) for headings.'),
      b('line-height', 'Set the line height of my paragraphs to about 1.5 and of large headings to about 1.1.'),
      b('letter-spacing', 'Tighten the letter spacing of my large headings slightly (about −1.5%) and loosen small uppercase labels (about +8%).'),
      b('line-length', 'Limit my paragraphs to about 65 characters per line (max-width around 65ch), even on wide screens.'),
    ],
  },
};

/* ---------- Icon ---------- */
const ic = vary('icon', `Use one icon set throughout, drawn on a 24×24 bounding box with the same stroke width (about 1.5–2px), in the current text colour. Decorative icons are hidden from screen readers; icons that carry meaning on their own get an accessible name. ${KEEP}`);
const ICON: Family = {
  slug: 'icon', name: 'Icon', category: 'basic', aliases: [],
  confused: [
    { name: 'Icon Button', href: '/library/components/icon-button', note: 'a picture you can press. A plain icon only shows.' },
    { name: 'Illustration', note: 'a larger, more detailed picture that sets a mood.' },
  ],
  keywords: ['symbol', 'small picture', 'pictogram', 'icon set', 'svg icon'],
  summary: 'A small symbol that stands for an action, thing or idea.',
  about: 'Icons help people scan and recognise things fast. Most still need a word nearby, because few are understood by everyone.',
  sources: [GALLERY('icon'), 'https://www.w3.org/WAI/tutorials/images/decorative/'],
  variations: [
    ic('style', 'outlined', 'Outlined', 'Drawn with thin lines. Light and modern.', 'Use outlined (line) icons throughout my app, with a consistent 1.75px stroke and round line ends.', ['line icons', 'stroke icons']),
    ic('style', 'filled', 'Filled', 'Solid shapes. Heavier, so good for the chosen item.', 'Use filled (solid) icons in my bottom navigation, and switch to the filled version for the selected tab.', ['solid icons']),
    ic('style', 'duotone', 'Duotone', 'Two shades of one colour give it depth.', 'Use duotone icons for my feature list: the main shape in my accent colour and a second layer in a 30% tint of it.', ['two tone icons', 'two colour icons']),
    ic('variant', 'decorative', 'Decorative', 'Sits next to a word, so screen readers skip it.', 'Add a decorative icon before each label in my settings list, and hide those icons from screen readers since the label already says it.', ['icon with text', 'hidden icon']),
    ic('variant', 'meaningful', 'Meaningful', 'Stands alone, so it needs a hidden name that screen readers can say.', 'Where an icon appears on its own and carries meaning (like a warning sign), give it an accessible name such as “Warning”.', ['icon with meaning', 'standalone icon', 'alt text icon']),
  ],
  boards: {
    anatomy: [
      b('glyph', 'Draw my icons as simple glyphs with consistent corner rounding and no tiny details, so they read at 16px.'),
      b('bounding-box', 'Draw every icon on a 24×24 bounding box with about 2px of padding inside, and keep that box size when scaling.'),
      b('stroke', 'Use the same stroke width (1.75px at 24px size) for all my line icons, scaling it with the icon.'),
      b('decorative', 'Hide icons that sit next to a text label from screen readers (aria-hidden), so the label isn’t read twice.'),
      b('accessible-name', 'Give standalone icons that carry meaning an accessible name, like “Warning” or “Verified account”.'),
    ],
  },
};

export const BASIC: Family[] = [ICON_BUTTON, BUTTON_GROUP, BADGE, AVATAR, AVATAR_GROUP, TOOLTIP, DIVIDER, CHIP, TYPOGRAPHY, ICON];
