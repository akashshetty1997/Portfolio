// Site chrome, batch 4 (picked first because almost every site needs them): Navbar, Header, Footer.
// Explanations are plain English; prompts carry the technical words.
import type { Family } from './library.ts';
import { b, GALLERY, vary } from './library-basic.ts';
import { KEEP } from './library-vocab.ts';

const NNG = (x: string) => `https://www.nngroup.com/articles/${x}/`;

/* ---------- Navbar ---------- */
const nv = vary('navbar', `Markup: a nav element with an accessible name (“Main”), links in a list, and aria-current="page" on the current page's link. Each link is at least 44px tall to tap, with a clear focus indicator. Below about 768px wide, the links collapse into a menu button. ${KEEP}`);
const NAVBAR: Family = {
  slug: 'navbar', name: 'Navbar', category: 'navigation', aliases: [],
  confused: [
    { name: 'Header', href: '/library/components/header', note: 'the whole strip across the top: logo, navbar and buttons. The navbar is just the row of links inside it.' },
    { name: 'Tabs', note: 'switch between views on the same page. Navbar links take you to other pages.' },
    { name: 'Sidebar', note: 'the same idea, but down the side of the screen instead of across the top.' },
  ],
  keywords: ['navigation bar', 'nav bar', 'menu bar', 'top menu', 'site menu', 'main menu', 'links at the top'],
  summary: 'The row of links that takes you around a website, like Product, Pricing and Blog.',
  about: 'A navbar shows the main places on a site and which one you are on now. Keep it short, about five to seven links. On phones the links fold into a menu button.',
  sources: [GALLERY('navigation'), 'https://www.w3.org/WAI/tutorials/menus/', NNG('menu-design')],
  variations: [
    nv('style', 'underline', 'Underline', 'The page you are on has a line under its link.', 'Style my navbar links as plain text with an underline indicator: the current page’s link has a 2px accent underline; other links get the same underline on hover.', ['underline active link', 'line under menu item']),
    nv('style', 'pill', 'Pill', 'The page you are on sits in a soft rounded shape.', 'Style my navbar with a pill indicator: the current page’s link sits in a soft, fully rounded background in a light tint of my accent colour; other links get a lighter version on hover.', ['pill menu', 'rounded active link', 'capsule nav']),
    nv('style', 'minimal', 'Minimal', 'Only the text colour changes for the page you are on.', 'Style my navbar as minimal: links in a muted colour, the current page’s link in the full text colour and bold. No underline or background.', ['simple nav', 'text only menu']),
    nv('variant', 'simple', 'Simple links', 'A few links in a row. The most common kind.', 'Build a simple navbar: 4–6 links in one row (Product, Pricing, Blog, About), evenly spaced, the current page marked.', ['basic navbar', 'menu links']),
    nv('variant', 'dropdown', 'With dropdown', 'One link opens a small list of more links.', 'Add a dropdown to my navbar’s “Product” item: a disclosure button with a chevron that opens a small menu of sub-pages below it on click (aria-expanded), closes with Escape or a click outside, and returns focus to the button.', ['dropdown menu', 'submenu', 'nav dropdown']),
    nv('variant', 'mega', 'Mega menu', 'A big panel opens with links sorted into columns.', 'Add a mega menu to my navbar’s “Product” item: on click, a full-width panel opens below the navbar with 3 columns of links under small headings, each link with a one-line description. It closes with Escape or a click outside.', ['mega menu', 'big dropdown', 'panel menu']),
    nv('variant', 'mobile', 'Mobile menu', 'On a phone, a ☰ button opens the links as a list.', 'On small screens, replace my navbar links with a menu button (☰, named “Menu”, aria-expanded) that opens a full-width panel listing the links in large, easy-to-tap rows; the button turns into a × while open.', ['hamburger menu', 'mobile nav', 'phone menu']),
  ],
  boards: {
    anatomy: [
      b('nav-link', 'Give my navbar links 15px medium text, at least 44px tall to tap, with 24px between them.'),
      b('current-page', 'Mark the current page in my navbar with a 2px accent underline and aria-current="page", so both sighted and screen reader users know where they are.'),
      b('submenu', 'Give my “Product” navbar item a submenu: a small panel of links that opens below it, aligned to its left edge, with a soft shadow and 8px corners.'),
      b('hamburger-menu', 'Below 768px, show a hamburger menu button (☰) in my navbar instead of the links; it’s 44×44px, named “Menu”, and reports whether it’s open (aria-expanded).'),
      b('focus-indicator', 'Show a clear focus indicator on my navbar links for keyboard users: a 2px outline with 4px offset and rounded corners.'),
    ],
    behavior: [
      b('breakpoint', 'Set my navbar’s breakpoint at 768px: wider than that, show all links in a row; narrower, hide them behind a menu button. Test it by resizing the window.'),
      b('dismissible', 'Make my navbar’s dropdown close when the user presses Escape, clicks outside it, or picks a link, and put focus back on the button that opened it.'),
    ],
  },
};

/* ---------- Header ---------- */
const hd = vary('header', `Markup: a header element containing the logo (linked to the home page), the main nav and the actions. Add a “Skip to content” link as the very first focusable item. Keep it about 64px tall on desktop, 56px on phones. ${KEEP}`);
const HEADER: Family = {
  slug: 'header', name: 'Header', category: 'navigation', aliases: [],
  confused: [
    { name: 'Navbar', href: '/library/components/navbar', note: 'only the row of links. The header is the whole top strip that holds it, plus the logo and buttons.' },
    { name: 'Hero Section', note: 'the big welcome area right under the header, with a headline and a picture.' },
    { name: 'Announcement Bar', note: 'a thin strip above the header with news, like “Free shipping this week”.' },
  ],
  keywords: ['site header', 'top bar', 'app bar', 'website header', 'top of page', 'logo and menu', 'masthead'],
  summary: 'The strip across the top of every page with the logo, the menu and a main button.',
  about: 'The header tells people where they are and how to get around. Logo on the left, links in the middle or right, and one main button like “Sign up”. Keep it the same on every page.',
  sources: [GALLERY('header'), 'https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/banner.html', NNG('sticky-headers')],
  variations: [
    hd('style', 'solid', 'Solid', 'A plain background with a thin line under it.', 'Style my header as solid: my page background colour, a 1px bottom border in a light neutral, logo left, nav centre, actions right.', ['white header', 'plain header']),
    hd('style', 'transparent', 'Transparent', 'No background, so the big picture under it shows through.', 'Make my header transparent over the hero image: no background, white logo and links with a subtle text shadow for contrast; once the page scrolls, switch to a solid background with dark text.', ['see through header', 'overlay header', 'header over image']),
    hd('style', 'glass', 'Blurred', 'See-through and blurry, so the page shows faintly behind it.', 'Style my header as frosted glass: a semi-transparent background (about 70% of my page colour) with a 12px backdrop blur, and a 1px bottom border at low opacity. Fall back to a solid background where blur isn’t supported.', ['blur header', 'glass header', 'translucent header']),
    hd('variant', 'standard', 'Standard', 'Logo on the left, links in the middle, a button on the right.', 'Lay out my header as standard: logo on the left, nav links in the centre, a “Sign up” button on the right.', ['classic header']),
    hd('variant', 'centered', 'Centred logo', 'The logo sits in the middle, with the links in a row under it.', 'Lay out my header with a centred logo: the logo centred on the top row with the action at the far right, and the nav links centred in a row below; on phones, logo centred with a menu button on the left.', ['center logo', 'centered header', 'logo in the middle']),
    hd('variant', 'search', 'With search', 'A search box sits in the header, so people can search from any page.', 'Add a search box to my header between the nav and the actions: about 240px wide, with a magnifying-glass icon and a “/” keyboard shortcut hint; on phones it becomes a search icon button.', ['header search bar', 'search in navbar']),
  ],
  boards: {
    anatomy: [
      b('logo', 'Put my logo at the left of the header, about 28px tall, linked to the home page, with alt text of my brand name.'),
      b('navbar', 'Put my main navigation inside the header, centred, with the current page marked.'),
      b('call-to-action', 'Add one call-to-action button at the right of my header (“Sign up”), in my accent colour, more prominent than the nav links.'),
      b('skip-link', 'Add a skip link as the first focusable element in my header: hidden until focused, then shown at the top left as “Skip to content”, moving focus to the main content.'),
      b('hamburger-menu', 'On phones, replace my header’s nav links with a 44×44px menu button on the right that opens the links in a panel.'),
    ],
    behavior: [
      b('sticky-header', 'Make my header sticky: it stays fixed at the top while the page scrolls (position: sticky; top: 0), with a soft shadow once the page has scrolled.'),
      b('hide-on-scroll', 'Make my header hide on scroll: slide it up out of view while scrolling down, and bring it back as soon as the user scrolls up. Always show it at the very top of the page and when anything inside it has focus.'),
    ],
  },
};

/* ---------- Footer ---------- */
const ft = vary('footer', `Markup: a footer element at the end of the page with links grouped in lists, each group with a heading. Links are at least 44px apart to tap on phones, text contrast at least 4.5:1, social icons have accessible names. ${KEEP}`);
const FOOTER: Family = {
  slug: 'footer', name: 'Footer', category: 'marketing', aliases: [],
  confused: [
    { name: 'Call to Action', note: 'a band asking people to sign up, often placed just above the footer. The footer itself holds links and small print.' },
    { name: 'Header', href: '/library/components/header', note: 'the strip at the top with the main menu. The footer sits at the very bottom.' },
  ],
  keywords: ['site footer', 'bottom of page', 'footer links', 'copyright section', 'page footer', 'fat footer'],
  summary: 'The area at the very bottom of a page with extra links, contact details and small print.',
  about: 'People scroll to the footer when they can’t find something, so it works like a map of the site. It usually holds groups of links, social media icons, and legal links like Privacy and Terms.',
  sources: [GALLERY('footer'), NNG('footers'), 'https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/contentinfo.html'],
  variations: [
    ft('style', 'light', 'Light', 'A soft background that blends with the page.', 'Style my footer as light: a slightly darker shade of my page background, muted text, a 1px top border.', ['light footer', 'white footer']),
    ft('style', 'dark', 'Dark', 'A dark background that clearly marks the end of the page.', 'Style my footer as dark: a near-black background, light grey links, white headings; keep link contrast at least 4.5:1.', ['black footer', 'dark footer']),
    ft('style', 'glossy', 'Glossy', 'Shiny and see-through, like a sheet of glass with colour glowing behind it.', 'Style my footer as glossy glass: soft blurred colour shapes behind it, a semi-transparent panel on top (about 55% of my card colour) with a 16px backdrop blur, a thin bright top edge and a faint white shine fading down. Keep text contrast at least 4.5:1 and fall back to a solid panel where blur isn’t supported.', ['glass footer', 'glossy footer', 'shiny footer', 'translucent footer']),
    ft('style', 'gradient', 'Gradient', 'A smooth blend from one colour to another, so the end of the page feels bold.', 'Style my footer with a gradient background: a diagonal blend from my accent colour to a deep dark shade, white headings, light links; keep link contrast at least 4.5:1 on every part of the gradient.', ['gradient footer', 'colourful footer', 'colorful footer']),
    ft('style', 'floating', 'Floating', 'A rounded box that floats just above the bottom edge, with space around it.', 'Style my footer as a floating card: inset 16px from the page edges and bottom, 20px rounded corners, a dark background and a soft shadow, so it looks like it hovers above the page.', ['floating footer', 'rounded footer', 'card footer']),
    ft('variant', 'simple', 'Simple', 'One line with the logo, a few links and the copyright.', 'Build a simple footer: one row with the logo on the left, 3–4 links in the middle (About, Contact, Privacy, Terms) and “© 2026 Brand” on the right; stacked on phones.', ['minimal footer', 'one line footer']),
    ft('variant', 'columns', 'Link columns', 'Several groups of links under small headings, like a site map.', 'Build a footer with link columns: the logo and a one-line description on the left, then 3 columns of links (Product, Company, Resources) under small headings, and a bottom row with legal links and social icons.', ['fat footer', 'sitemap footer', 'mega footer', 'footer columns']),
    ft('variant', 'newsletter', 'With newsletter', 'A box to sign up for emails sits in the footer.', 'Add a newsletter signup to my footer: a short heading (“Get the monthly update”), an email input with a visible label and a “Subscribe” button; show a confirmation message after submitting.', ['email signup footer', 'subscribe footer']),
    ft('variant', 'centered', 'Centred', 'Everything stacked in the middle: logo, one row of links, icons, then the small print.', 'Build a centred footer: logo, then one row of 4–6 links, then social icons, then the copyright line, all centred and stacked with 16px gaps.', ['centered footer', 'center footer', 'stacked footer']),
    ft('variant', 'wordmark', 'Big logo', 'The brand name is written huge across the very bottom, as a bold ending.', 'Add a big wordmark to the bottom of my footer: my brand name in my display font, sized to fill the full width (about 18vw), tight letter spacing, in a faint tint of the text colour, cropped slightly at the bottom. Hide it from screen readers.', ['big logo footer', 'giant text footer', 'wordmark footer', 'huge brand name']),
    ft('variant', 'cta', 'With call to action', 'A last nudge, like “Ready to start?” with a button, sits on top of the footer links.', 'Add a call-to-action band at the top of my footer: a short heading (“Ready to start?”), one line of reassurance, and one prominent button, above the link columns and separated by a thin line.', ['footer call to action', 'cta footer', 'sign up footer']),
  ],
  boards: {
    anatomy: [
      b('logo', 'Put my logo at the top left of the footer with a one-line description of the company under it.'),
      b('link-columns', 'Organise my footer links into 3 link columns (Product, Company, Resources), each with a small heading and 4–5 links, collapsing to an accordion or a single column on phones.'),
      b('social-links', 'Add social links to my footer: 20px icons for each network, each named for screen readers (“Instagram”), opening in the same tab.'),
      b('legal-links', 'Add a bottom row to my footer with legal links (Privacy, Terms, Cookies) and “© 2026 Brand”, in small muted text.'),
    ],
  },
};

export const SITE: Family[] = [NAVBAR, HEADER, FOOTER];
