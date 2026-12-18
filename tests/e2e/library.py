"""UI Library: sidebar layout, vocabulary boards, tabs, flows, before/after, search, cross-refs, copy, theme, keyboard,
reduced motion, lazy demos, grid widths and the mobile selector.

usage: python3 -I tests/e2e/library.py BASE_URL [SCREENSHOT_DIR]
Exits 1 on a failed check.
"""
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else None
fails = []

def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth > innerWidth")
def cols(pg, sel): return pg.evaluate(f"getComputedStyle(document.querySelector('{sel}')).gridTemplateColumns.split(' ').map(parseFloat)")
def hit(pg, q, text, want):
    q.fill(text)
    for _ in range(30):  # results debounce; wait for them to settle
        h = pg.locator('.lib-hits a').first
        if h.count() and h.get_attribute('href') == want: return True
        pg.wait_for_timeout(100)
    return False
def to_main(pg): pg.evaluate("scrollTo(0, document.querySelector('.lib-wrap').offsetTop - 120)"); pg.wait_for_timeout(500)

with sync_playwright() as p:
    try:
        b = p.chromium.launch()
    except Exception:
        b = p.chromium.launch(channel='chrome')  # Playwright's own browser isn't downloaded; use installed Chrome

    # ================= desktop =================
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, permissions=['clipboard-read', 'clipboard-write'])
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))

    # ---------- layout: /library opens on Buttons ----------
    pg.goto(base + '/library', wait_until='networkidle')
    check(pg.locator('.lib-main h2').first.inner_text() == 'Button', '/library defaults to the Button family')
    side = pg.locator('.lib-side'); w = side.bounding_box()['width']
    check(220 <= w <= 240, f'sidebar is 220–240px wide ({round(w)})')
    groups = pg.locator('.lib-grp-h').all_inner_texts()
    check(groups == ['Basic Components', 'Form & Input Components', 'Navigation Components', 'Feedback Components', 'Overlay Components', 'Marketing Components'], f'sidebar: only categories with built families {groups}')
    check([pg.locator('.lib-grp-h').nth(i).get_attribute('aria-expanded') for i in range(4)] == ['true', 'false', 'false', 'false'], 'sidebar: only the active category is expanded')
    check(pg.locator('.lib-grp a[aria-current=page]').inner_text() == 'Button', 'sidebar: selected family is highlighted')
    pg.locator('.lib-grp-h', has_text='Overlay').click()
    check(pg.locator('.lib-grp a[href="/library/components/bottom-sheet"]').is_visible(), 'sidebar: a category expands on click')
    check(not pg.get_by_text('coming soon', exact=False).count(), 'no "coming soon" text anywhere')
    check(pg.locator('.lib-tabs a[aria-current=page]').inner_text() == 'Components', 'section tab: Components is current')
    to_main(pg); pg.mouse.move(900, 500); pg.mouse.wheel(0, 400); pg.wait_for_timeout(400)
    sy = side.bounding_box()['y']  # 16px, or a little less once the library area ends (the sidebar is taller now)
    check(-2 <= sy <= 18, f'sidebar stays put (sticky) while the grid scrolls ({round(sy)})')
    pg.evaluate('window.__same = 1')
    pg.locator('.lib-grp a', has_text='Badge').click(); pg.wait_for_url('**/library/components/badge'); pg.wait_for_timeout(400)
    wrap_top = pg.evaluate("document.querySelector('.lib-wrap').getBoundingClientRect().top")
    check(pg.locator('.lib-main h2').first.inner_text() == 'Badge' and abs(wrap_top - 16) <= 3 and pg.evaluate('window.__same') == 1,
          f'sidebar click: no reload, page stays at the library area instead of jumping to the top ({round(wrap_top)})')
    pg.locator('.lib-grp a', has_text='Avatar').first.click(); pg.wait_for_url('**/library/components/avatar'); pg.wait_for_timeout(300)
    check(pg.get_by_role('tablist').count() == 1 and pg.get_by_role('tab', selected=True).inner_text() == 'Anatomy', 'sidebar click: the new page starts on its own first tab')
    pg.goto(base + '/library', wait_until='networkidle')

    # ---------- Buttons: tabs, one at a time ----------
    tabs = pg.get_by_role('tablist', name='Button sections').get_by_role('tab')
    check(tabs.all_inner_texts() == ['Anatomy', 'Styles', 'Variants', 'States', 'Behavior & motion'], 'tabs: Anatomy, Styles, Variants, States, Behavior & motion')
    check(pg.get_by_role('tab', name='Anatomy').get_attribute('aria-selected') == 'true' and pg.locator('.vb').count() == 1 and pg.locator('.lib-var').count() == 0, 'Anatomy board is the default; nothing else competes')
    check(not overflow(pg), 'buttons: no horizontal overflow')

    # ---------- vocabulary board ----------
    board = pg.get_by_role('radiogroup', name='Button anatomy')
    h3 = lambda: pg.locator('.vb-panel h3').inner_text()
    names = board.get_by_role('radio').all_inner_texts()
    check(names == ['Container', 'Label', 'Leading icon', 'Padding', 'Corner radius', 'State layer', 'Focus indicator', 'Hit area'], f'button anatomy terms {names}')
    check(h3() == 'Container' and pg.locator('.vb-stage .is-hl').count() == 1, 'one term in focus: Container outlined')
    board.get_by_role('radio', name='Container').focus(); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown')
    check(h3() == 'Leading icon' and pg.evaluate('document.activeElement.textContent') == 'Leading icon' and 'term=leading-icon' in pg.url, 'keyboard: arrow keys move the term in focus (URL updated)')
    check(pg.locator('.vb-stage .is-hl').count() == 1 and pg.locator('.vb-ic.is-hl').count() == 1, 'only the leading icon is highlighted')
    pg.keyboard.press('End')
    check(h3() == 'Hit area' and pg.locator('.vb-hitbox.is-hl').count() == 1, 'keyboard: End jumps to the last term')
    pad = board.get_by_role('radio', name='Padding'); pad.scroll_into_view_if_needed(); pg.wait_for_timeout(400)  # let smooth scroll settle
    pad.hover(); pg.wait_for_timeout(350)
    check(h3() == 'Padding' and pg.locator('.show-pad').count() == 1, f'hover: a short hover on a term shows it ({h3()}, pad={pg.locator(".show-pad").count()})')
    pg.locator('.vb-lb').hover(); pg.wait_for_timeout(150)
    check(pg.locator('.vb-peek').inner_text() == 'Label' and pg.locator('.vb-lb.is-hl').count() == 1 and pg.locator('.show-pad').count() == 0, 'hover on the demo previews that part, still one at a time')
    pg.locator('.vb-lb').click()
    check(h3() == 'Label', 'press a part of the demo to learn it')
    pg.locator('.vb-panel .lib-copy').click()
    check(pg.evaluate('navigator.clipboard.readText()').startswith('Rewrite my button labels'), 'Copy prompt copies the button-specific prompt')
    board.get_by_role('radio', name='Hit area').click()
    check(pg.locator('.vb-panel a[href="/library/interaction/hit-area"]').count() == 1, 'a shared term links to its Interaction & UX page')
    pg.locator('.vb-rel button', has_text='Padding').click()
    check(h3() == 'Padding' and pg.evaluate('document.activeElement.textContent') == 'Padding', 'a related term on the same board selects it')
    if shots: to_main(pg); pg.screenshot(path=f'{shots}/buttons-anatomy.png')

    # ---------- styles vs variants ----------
    pg.get_by_role('tab', name='Styles').click()
    check(pg.locator('#solid').count() == 1 and pg.locator('#pill').count() == 1 and pg.locator('#toggle').count() == 0 and 'tab=styles' in pg.url, 'Styles tab: visual styles and shapes only')
    c = cols(pg, '.lib-main .lib-grid')
    check(len(c) == 3 and min(c) >= 240, f'grid: 3 columns ≥ 240px ({[round(x) for x in c]})')
    check(pg.locator('#pill .b.s--pill').count() == 2, 'shape demo: both buttons take the shape')
    pg.locator('#ghost .lib-copy').click()
    check(pg.evaluate('navigator.clipboard.readText()').startswith('Style my main button as a ghost button'), 'card: Copy prompt copies the variation prompt')
    pg.locator('#ghost summary').click()
    check(pg.locator('#ghost pre').is_visible(), 'card: View prompt is optional and opens in place')
    check(pg.locator('#glass a[href="/library/styles/glassmorphism"]').count() == 1, 'cross-ref: Glass style links to Visual Styles › Glassmorphism')
    check(pg.locator('#gradient .lib-ref a').count() == 0 and pg.locator('#gradient .lib-ref b').inner_text() == 'Gradient', 'cross-ref: unbuilt Gradient style shows as plain text')
    pg.locator('.lib-bar').get_by_role('button', name='Dark').click(); pg.wait_for_timeout(400)
    check(pg.evaluate("getComputedStyle(document.querySelector('#solid .lib-demo')).backgroundColor") == 'rgb(27, 26, 24)'
          and pg.evaluate("getComputedStyle(document.body).backgroundColor") == 'rgb(244, 241, 234)', 'dark preview flips demos only')
    if shots: to_main(pg); pg.screenshot(path=f'{shots}/buttons-styles-dark.png')
    pg.locator('.lib-bar').get_by_role('button', name='Light').click()
    want = pg.evaluate("[...document.querySelectorAll('.lib-copy')].length"); seen = set()
    for _ in range(200):
        pg.keyboard.press('Tab')
        seen.add(pg.evaluate("document.activeElement.classList.contains('lib-copy') ? [...document.querySelectorAll('.lib-copy')].indexOf(document.activeElement) : -1"))
    seen.discard(-1)
    check(len(seen) == want, f'keyboard: all {want} Copy prompt buttons on the tab reachable by Tab ({len(seen)})')

    pg.get_by_role('tab', name='Variants').click()
    check(pg.locator('#toggle').count() == 1 and pg.locator('#solid').count() == 0, 'Variants tab: functional variants only')
    t = pg.locator('#toggle .b'); t.click()
    check(t.get_attribute('aria-pressed') == 'true', 'toggle: aria-pressed flips on')
    chev = pg.locator('#split .b-chev'); chev.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
    check(pg.evaluate("document.activeElement.getAttribute('role')") == 'menuitem', 'split: menu opens with focus on the first item')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    check(pg.evaluate("document.activeElement.classList.contains('b-chev')") and pg.locator('#split [role=menu]').count() == 0, 'split: Esc closes and returns focus')
    pg.get_by_role('tab', name='Variants').focus(); pg.keyboard.press('ArrowRight')
    check(pg.get_by_role('tab', name='States').get_attribute('aria-selected') == 'true', 'tabs: arrow keys switch tabs')

    # ---------- states board ----------
    pg.get_by_role('radio', name='Loading state').click()
    check(pg.locator('.vb-stage .b-spin').count() == 1, 'States: Loading state shows the spinner')
    pg.get_by_role('radio', name='Disabled state').click()
    check(pg.locator('.vb-stage .b.is-disabled').count() == 1 and pg.locator('.vb-stage .b-spin').count() == 0, 'States: one state at a time (Disabled)')

    # ---------- behaviour: the save flow ----------
    pg.get_by_role('tab', name='Behavior & motion').click()
    pg.get_by_role('button', name='Play the flow').click()
    try:
        pg.wait_for_selector('.vb-stage .b-spin', timeout=3000); pg.wait_for_selector('.ts-region .ts', timeout=5000); flowed = h3() == 'Toast'
    except Exception: flowed = False
    check(flowed, 'flow: Play runs default → pressed → loading → success → toast')
    pg.wait_for_timeout(3200)
    check(pg.locator('.fp-steps [aria-current=step]').inner_text() == 'Default', 'flow: returns to Default')
    pg.locator('.fp-steps button', has_text='Success').click()
    check(pg.locator('.vb-stage .b.is-ok').count() == 1 and h3() == 'Success state', 'flow: a step can be picked directly')
    pg.get_by_role('button', name='Copy the whole flow').click()
    check(pg.evaluate('navigator.clipboard.readText()').startswith('Build a save flow'), 'flow: Copy the whole flow')
    pg.locator('#success .b').click(); pg.wait_for_timeout(1200)
    check(pg.locator('#success .b.is-done').count() == 1, 'success morph: reaches the check state')
    mg = pg.locator('#magnetic .b'); mg.scroll_into_view_if_needed(); bb = mg.bounding_box()
    pg.mouse.move(bb['x'] + bb['width'] / 2 + 50, bb['y'] + bb['height'] / 2 + 20); pg.wait_for_timeout(300)
    check(pg.evaluate("document.querySelector('#magnetic .b').style.translate") not in ('', '0px'), 'magnetic: drifts toward the cursor')
    check(pg.locator('#magnetic a[href="/library/motion/magnetic-button"]').count() == 1, 'cross-ref: Magnetic effect links to Motion › Magnetic Button')
    if shots: to_main(pg); pg.screenshot(path=f'{shots}/buttons-flow.png')

    # ---------- sliders ----------
    pg.goto(base + '/library/components/slider?tab=anatomy&term=hit-area', wait_until='networkidle')
    check(h3() == 'Hit area' and pg.locator('.vb-stage .sl-hit.is-hl').count() == 1, 'deep link opens the board on Hit area')
    check(pg.locator('.vb-panel').get_by_text('Make my slider’s thumb easier to grab').count() == 1, 'same term, slider-specific prompt')
    pg.get_by_role('button', name='Before & after').click()
    figs = pg.locator('.vb-cmp figure')
    def poke(k):
        th = figs.nth(k).locator('.sl-thumb').bounding_box()
        pg.mouse.click(th['x'] + th['width'] / 2, th['y'] + th['height'] / 2 - 17)
    poke(0); poke(1)
    check(figs.nth(0).locator('.vb-hint b').inner_text() == '1' and figs.nth(1).locator('.vb-hint b').inner_text() == '0', 'before/after: the same near-miss fails on the small hit area, works on the large one')
    pg.get_by_label('Show the hit area').check()
    check(pg.locator('.vb-cmp .sl.show-hit').count() == 2, 'before/after: hit areas can be revealed')
    if shots: pg.locator('.vb-cmp').scroll_into_view_if_needed(); pg.screenshot(path=f'{shots}/sliders-compare.png')
    th = pg.locator('.vb-stage [role=slider]'); th.focus(); pg.keyboard.press('ArrowRight')
    check(th.get_attribute('aria-valuenow') == '70', 'slider: arrow key moves one step (60 → 70)')
    pg.get_by_role('tab', name='States').click(); pg.get_by_role('radio', name='Dragged state').click()
    check(pg.locator('.vb-stage .sl.is-dragged').count() == 1, 'slider States: Dragged state')
    pg.get_by_role('tab', name='Behavior & motion').click(); pg.get_by_role('radio', name='Update on release').click()
    tb = pg.locator('.vb-stage .sl-thumb').bounding_box(); x, y = tb['x'] + tb['width'] / 2, tb['y'] + tb['height'] / 2
    pg.mouse.move(x, y); pg.mouse.down()
    for k in range(1, 8): pg.mouse.move(x + k * 12, y)
    pg.mouse.up()
    nums = pg.locator('.vb-stage .vb-hint b').all_inner_texts()
    check(int(nums[0]) > 3 and nums[1] == '1', f'Update on release: many live updates, one save ({nums})')
    pg.get_by_role('tab', name='Styles').click()
    check(pg.locator('.lib-var h3').all_inner_texts() == ['Standard', 'Thick track', 'Bar thumb'], 'slider Styles: visual only')
    pg.get_by_role('tab', name='Variants').click()
    check(pg.locator('.lib-var h3').all_inner_texts() == ['Continuous', 'Discrete'], 'slider Variants: functional (Range Slider has its own page)')

    # ---------- basic components (batch 1) ----------
    for slug in ['icon-button', 'button-group', 'badge', 'avatar', 'avatar-group', 'tooltip', 'divider', 'chip', 'typography', 'icon']:
        pg.goto(base + f'/library/components/{slug}', wait_until='networkidle')
        ok = pg.locator('.vb-stage').count() == 1 and not overflow(pg)
        for t in ['Styles', 'Variants']:
            pg.get_by_role('tab', name=t).click(); ok = ok and pg.locator('.lib-var').count() >= 2
        check(ok, f'{slug}: anatomy board, styles and variants render')
    pg.goto(base + '/library/components/icon-button?tab=variants', wait_until='networkidle')
    unnamed = pg.evaluate("[...document.querySelectorAll('.lib-main button.ib')].filter(b => !b.getAttribute('aria-label')).length")
    tg = pg.locator('#toggle button.ib'); tg.click()
    check(unnamed == 0 and tg.get_attribute('aria-pressed') == 'true', 'icon button: every one has an accessible name; toggle reports pressed')
    pg.goto(base + '/library/components/chip?tab=variants', wait_until='networkidle')
    fc = pg.locator('#filter button[aria-pressed]').nth(1); before = fc.get_attribute('aria-pressed'); fc.click()
    check(fc.get_attribute('aria-pressed') != before, 'filter chip toggles on and off')
    pg.goto(base + '/library/components/tooltip?tab=behavior&term=dismissible', wait_until='networkidle')
    trig = pg.locator('.vb-stage .tt-wrap button'); tip = pg.locator('.vb-stage [role=tooltip]')
    trig.focus(); pg.wait_for_timeout(50); shown = 'is-open' in tip.get_attribute('class')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(50)
    check(shown and 'is-open' not in tip.get_attribute('class'), 'tooltip: opens on keyboard focus, Escape dismisses it')

    # ---------- form & input (batch 3) ----------
    for slug in ['text-input', 'textarea', 'checkbox', 'radio', 'switch', 'range-slider', 'select', 'multi-select', 'combobox', 'autocomplete']:
        pg.goto(base + f'/library/components/{slug}', wait_until='networkidle')
        ok = pg.locator('.vb-stage').count() == 1 and not overflow(pg)
        for t in ['Styles', 'Variants']:
            pg.get_by_role('tab', name=t).click(); ok = ok and pg.locator('.lib-var').count() >= 2
        check(ok, f'{slug}: anatomy board, styles and variants render')
    pg.goto(base + '/library/components/select?tab=variants', wait_until='networkidle')
    sel = pg.locator('#custom [role=combobox]'); sel.focus(); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter')
    check(sel.inner_text() == 'Pro' and sel.get_attribute('aria-expanded') == 'false', 'select: ↓ opens, ↓ moves, Enter picks and closes')
    sel.focus(); pg.keyboard.press('t'); pg.wait_for_timeout(50)
    check(pg.locator('#custom [role=option].is-active').inner_text().startswith('Team'), 'select: type-ahead jumps to the matching option')
    pg.keyboard.press('Escape'); check(sel.get_attribute('aria-expanded') == 'false', 'select: Escape closes the list')
    pg.goto(base + '/library/components/combobox?tab=variants', wait_until='networkidle')
    cb_in = pg.locator('#filter input[role=combobox]'); cb_in.fill('ber')
    check(pg.locator('#filter [role=option]').all_inner_texts() == ['Berlin'], 'combobox: typing filters the list')
    pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); check(cb_in.input_value() == 'Berlin', 'combobox: arrow + Enter picks the match')
    pg.locator('#create input[role=combobox]').fill('Oslo')
    check(pg.locator('#create [role=option]').last.inner_text().startswith('Create'), 'combobox: offers to create what was typed')
    pg.goto(base + '/library/components/multi-select?tab=variants', wait_until='networkidle')
    ms = pg.locator('#checks [role=combobox]'); ms.focus(); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter')
    check(ms.get_attribute('aria-expanded') == 'true' and pg.locator('#checks .pk-chip').count() == 3, 'multi-select: Enter adds a pick and the list stays open')
    pg.goto(base + '/library/components/autocomplete?tab=behavior&term=debounce', wait_until='networkidle')
    pg.locator('.vb-stage input[role=combobox]').press_sequentially('how', delay=40); pg.wait_for_timeout(500)
    hint = pg.locator('.vb-stage .vb-hint').inner_text()
    check('typed 3' in hint and 'run 1' in hint, f'autocomplete: debounce runs one search for three quick letters ({hint})')
    pg.goto(base + '/library/components/switch?tab=variants', wait_until='networkidle')
    sw = pg.locator('#labelled [role=switch]'); sw.click(); check(sw.get_attribute('aria-checked') == 'true', 'switch: click flips it on')
    pg.goto(base + '/library/components/range-slider?tab=variants', wait_until='networkidle')
    check(pg.locator('#continuous [role=slider]').count() == 2, 'range slider: two thumbs')
    pg.goto(base + '/library/components/radio?tab=variants', wait_until='networkidle')
    pg.locator('#vertical input[type=radio]').nth(1).focus(); pg.keyboard.press('ArrowDown')
    check(pg.locator('#vertical input[type=radio]').nth(2).is_checked(), 'radio: arrow keys move the choice')
    pg.goto(base + '/library/components/text-input?tab=behavior&term=inline-validation', wait_until='networkidle')
    ti = pg.locator('.vb-stage input'); ti.fill('ana@'); pg.keyboard.press('Tab'); bad = ti.get_attribute('aria-invalid') == 'true'
    ti.fill('ana@mail.com'); check(bad and ti.get_attribute('aria-invalid') is None, 'text input: checks on leaving the field, clears as soon as it is fixed')

    # ---------- navbar, header, footer (batch 4) ----------
    for slug in ['navbar', 'header', 'footer']:
        pg.goto(base + f'/library/components/{slug}', wait_until='networkidle')
        ok = pg.locator('.vb-stage .ms').count() == 1 and not overflow(pg)
        for t in ['Styles', 'Variants']:
            pg.get_by_role('tab', name=t).click(); ok = ok and pg.locator('.lib-var').count() >= 2
        check(ok, f'{slug}: anatomy board, styles and variants render')
    pg.goto(base + '/library/components/navbar?tab=variants', wait_until='networkidle')
    dd = pg.locator('#dropdown .ms-dd'); dd.click()
    check(dd.get_attribute('aria-expanded') == 'true' and pg.locator('#dropdown .ms-sub a').count() == 3, 'navbar: dropdown opens on click')
    pg.keyboard.press('Escape')
    check(dd.get_attribute('aria-expanded') == 'false' and dd.evaluate('e => e === document.activeElement'), 'navbar: Escape closes it and focus goes back to its button')
    dd.click(); pg.mouse.click(5, 5); check(dd.get_attribute('aria-expanded') == 'false', 'navbar: a click outside closes the dropdown')
    pg.locator('#mega .ms-dd').click(); check(pg.locator('#mega .ms-mega .ms-mh').count() == 3, 'navbar: mega menu shows three columns')
    bg = pg.locator('#mobile .ms-burger'); bg.click()
    check(bg.get_attribute('aria-expanded') == 'true' and pg.locator('#mobile .ms-sheet a').count() == 4, 'navbar: the menu button opens the links on a phone')
    pg.goto(base + '/library/components/navbar?tab=behavior&term=breakpoint', wait_until='networkidle')
    wide = pg.locator('.vb-stage .ms-links').count() == 1
    pg.locator('.vb-stage input[type=range]').fill('400')
    check(wide and pg.locator('.vb-stage .ms-burger').count() == 1, 'navbar: below the breakpoint the links fold into a menu button')
    pg.goto(base + '/library/components/header?tab=behavior&term=hide-on-scroll', wait_until='networkidle')
    box = pg.locator('.vb-stage .ms-scroll'); hd = pg.locator('.vb-stage .ms-hd')
    box.evaluate('e => e.scrollTo(0, 200)'); pg.wait_for_timeout(100); down = 'is-hidden' in hd.get_attribute('class')
    box.evaluate('e => e.scrollTo(0, 150)'); pg.wait_for_timeout(100)
    check(down and 'is-hidden' not in hd.get_attribute('class'), 'header: hides scrolling down, comes back scrolling up')
    pg.goto(base + '/library/components/header?tab=behavior&term=sticky-header', wait_until='networkidle')
    pg.locator('.vb-stage .ms-scroll').evaluate('e => e.scrollTo(0, 200)'); pg.wait_for_timeout(100)
    top = pg.evaluate("document.querySelector('.vb-stage .ms-hd').getBoundingClientRect().top - document.querySelector('.vb-stage .ms-scroll').getBoundingClientRect().top")
    check(abs(top) < 2, f'header: sticky header stays at the top of the page ({top})')
    pg.goto(base + '/library/components/header?tab=anatomy&term=skip-link', wait_until='networkidle')
    pg.locator('.vb-stage .ms-skip').click()
    check(pg.evaluate("document.activeElement.classList.contains('ms-main')"), 'header: skip link moves focus to the content')
    pg.goto(base + '/library/components/footer?tab=variants', wait_until='networkidle')
    pg.locator('#newsletter input[type=email]').fill('ana@example.com'); pg.locator('#newsletter .ms-news button').click()
    check(pg.locator('#newsletter [role=status]').count() == 1, 'footer: newsletter shows a thank-you after subscribing')

    # ---------- motion batch ----------
    pg.goto(base + '/library/motion/marquee', wait_until='networkidle')
    check(pg.locator('.lib-grp-h').all_inner_texts() == ['Scroll', 'Hover', 'Entrance & Loading', 'Ambient'], 'motion: four groups in the sidebar')
    pg.locator('.lib-feature').scroll_into_view_if_needed(); pg.wait_for_selector('.mq-track'); pg.wait_for_timeout(300)
    state = lambda: pg.locator('.mq-track').evaluate('e => e.getAnimations()[0]?.playState')
    before = state(); pg.locator('.mo-replay', has_text='Pause').click(); pg.wait_for_timeout(100)
    check(before == 'running' and state() == 'paused', 'marquee: runs, and the Pause button stops it')
    check(pg.locator('.lib-conf a').count() == 0 and pg.locator('.lib-conf b', has_text='Carousel').count() == 1, 'not-the-same-as: unbuilt pages show as plain text')
    pg.goto(base + '/library/motion/tilt', wait_until='networkidle')
    check(pg.locator('.lib-ref a[href="/library/interaction/easing"]').count() == 1 and pg.locator('.lib-conf a[href="/library/motion/magnetic-button"]').count() == 1, 'motion page links its timing words and related patterns')
    pg.goto(base + '/library/interaction/easing', wait_until='networkidle')
    x0 = pg.locator('.mv-dot').nth(1).bounding_box()['x']; pg.get_by_role('button', name='▶ Play both').click(); pg.wait_for_timeout(1000)
    check(pg.locator('.mv-dot').nth(1).bounding_box()['x'] - x0 > 100 and pg.locator('.vb-rel a[href="/library/motion/stagger"]').count() == 1, 'easing: Play both moves the dots; the term links back to motion patterns')

    # ---------- interaction & UX ----------
    pg.goto(base + '/library/interaction/hit-area', wait_until='networkidle')
    asks = pg.locator('.tv-asks .vb-ask-h').all_inner_texts()
    check([a.split(' ·')[0] for a in asks] == ['FOR BUTTON', 'FOR ICON BUTTON', 'FOR CHECKBOX', 'FOR RADIO BUTTON', 'FOR SWITCH', 'FOR SLIDER', 'FOR RANGE SLIDER', 'FOR ANYTHING ELSE'], f'term page: one definition, a prompt per component {asks}')
    check(pg.locator('.tv-asks a[href="/library/components/slider?tab=anatomy&term=hit-area"]').count() == 1, 'term page links to the live board')
    check(pg.locator('.lib-grp a[aria-current=page]').inner_text() == 'Hit area' and pg.locator('.lib-tabs a[aria-current=page]').inner_text() == 'Interaction & UX', 'Interaction & UX uses the same sidebar layout')
    if shots: to_main(pg); pg.screenshot(path=f'{shots}/term-desktop.png')
    pg.goto(base + '/library', wait_until='networkidle')

    # ---------- search replaces the main area ----------
    q = pg.get_by_label('Search components, motion and styles by name or description')
    check(hit(pg, q, 'button with a spinner', '/library/interaction/loading-state'), 'search: "button with a spinner" → Loading state')
    check(hit(pg, q, 'make slider easier to drag on mobile', '/library/interaction/hit-area'), 'search: a plain-language problem finds the term (Hit area)')
    check(hit(pg, q, 'Text button', '/library/components/button#ghost'), 'search: M3 alias "Text button" → Button › Ghost')
    check(hit(pg, q, 'snackbar', '/library/components/toast'), 'search: "snackbar" → Toast (as confusable)')
    check('q=snackbar' in pg.url, 'search is in the URL')
    q.fill('zzzz')
    check(pg.locator('.lib-empty').is_visible(), 'search: no-match state with suggestions')
    pg.locator('.lib-try button').first.click()
    check(pg.locator('.lib-hits li').count() >= 1, 'search: a suggestion runs')
    q.fill('')
    check(pg.locator('.lib-wrap').count() == 1 and pg.locator('.vb').count() == 1, 'clearing search brings the layout back')

    # clicking a result really goes there (another page, and the page you're on)
    for start, text, want_url, want_panel, want_tab in [
        ('/library/components/badge', 'thumb', '/library/components/slider?tab=anatomy&term=thumb', 'Thumb', 'Anatomy'),
        ('/library/components/button', 'Text button', '/library/components/button#ghost', None, 'Styles'),
    ]:
        pg.goto(base + start, wait_until='networkidle')
        pg.locator('.lib-wrap').scroll_into_view_if_needed(); y0 = pg.evaluate('scrollY')
        check(hit(pg, q, text, want_url), f'search from {start}: "{text}" listed first')
        pg.locator('.lib-hits a').first.click(); pg.wait_for_url('**' + want_url); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(1200)
        ok = pg.get_by_role('tab', selected=True).inner_text() == want_tab and pg.locator('.lib-results').count() == 0 and pg.evaluate('scrollY') > 0
        if want_panel: ok = ok and pg.locator('.vb-panel h3').first.inner_text() == want_panel
        else: ok = ok and 0 <= pg.locator('#ghost').bounding_box()['y'] < 900  # the card itself is on screen
        check(ok, f'search from {start}: clicking "{text}" opens {want_url} on the right tab, without jumping to the top')
    pg.go_back(); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(300)
    check(q.input_value() == 'Text button' and pg.locator('.lib-hits').count() == 1, 'Back from a result returns to the search results')

    # ---------- other families and sections use the same layout ----------
    pg.goto(base + '/library/components/toast', wait_until='networkidle')
    check(pg.locator('.lib-grp a[aria-current=page]').inner_text() == 'Toast' and pg.locator('.lib-grp-h[aria-expanded=true]').inner_text() == 'Feedback Components', 'Toast: its category is the open one')
    check(pg.get_by_role('tablist').count() == 0 and pg.locator('.lib-var').count() == 1, 'a family with one section shows no tabs')
    pg.locator('.lib-tabs a', has_text='Motion').click(); pg.wait_for_url('**/library/motion/parallax'); pg.wait_for_timeout(300)
    check(pg.url.endswith('/library/motion/parallax') and pg.locator('.lib-side').count() == 1, 'Motion tab opens its first pattern in the same layout')
    pg.locator('.lib-tabs a', has_text='Visual Styles').click(); pg.wait_for_url('**/library/styles/glassmorphism'); pg.wait_for_timeout(300)
    check(pg.url.endswith('/library/styles/glassmorphism'), 'Visual Styles tab opens Glassmorphism')
    check(pg.locator('a[href="/library/components/button#glass"]').count() == 1, 'pattern: "Used in Button → Glass"')
    pg.locator('.lib-feature .lib-copy').click()
    check(len(pg.evaluate('navigator.clipboard.readText()')) > 150, 'pattern: Copy prompt works')
    if shots: to_main(pg); pg.wait_for_timeout(500); pg.screenshot(path=f'{shots}/pattern-desktop.png')
    check(not errors, f'no page errors on desktop {errors[:2]}')
    ctx.close()

    # ================= mobile + reduced motion =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, reduced_motion='reduce', device_scale_factor=2)
    pg = ctx.new_page()
    pg.goto(base + '/library', wait_until='networkidle'); pg.wait_for_timeout(400)
    check(not overflow(pg), 'mobile: no horizontal overflow')
    pk = pg.locator('.lib-picker')
    check(pk.is_visible() and not pg.locator('#lib-tree').is_visible() and 'Button' in pk.inner_text(), 'mobile: sidebar becomes a collapsed selector showing Button')
    pk.click()
    check(pk.get_attribute('aria-expanded') == 'true' and pg.locator('#lib-tree').is_visible(), 'mobile: selector opens the component list')
    if shots: to_main(pg); pg.screenshot(path=f'{shots}/buttons-mobile-picker.png')
    pg.locator('.lib-grp-h', has_text='Feedback Components').click(); pg.locator('#lib-tree a', has_text='Toast').click(); pg.wait_for_url('**/library/components/toast'); pg.wait_for_timeout(300)
    check(not pg.locator('#lib-tree').is_visible(), 'mobile: the list closes after picking')
    check(pg.url.endswith('/library/components/toast'), 'mobile: picking from the list navigates')
    pg.goto(base + '/library', wait_until='networkidle'); pg.wait_for_timeout(300)
    chips = pg.locator('.vb-list')
    check(chips.evaluate("e => getComputedStyle(e).flexDirection") == 'row' and chips.locator('[role=radio]').nth(7).is_visible(), 'mobile: board terms wrap as chips, all visible')
    pg.locator('.vb-lb').tap()
    check(pg.locator('.vb-panel h3').inner_text() == 'Label' and pg.locator('.vb-peek').count() == 0, 'mobile: tap a part of the demo to learn it')
    if shots: pg.locator('.vb').scroll_into_view_if_needed(); pg.screenshot(path=f'{shots}/buttons-mobile-board.png')
    pg.goto(base + '/library?tab=styles', wait_until='networkidle'); pg.wait_for_timeout(300)
    check(pg.locator('.lib-main .lib-grid').first.evaluate("e => getComputedStyle(e).gridTemplateColumns.split(' ').length") == 1, 'mobile: one column of variations')
    small = pg.evaluate("""[...document.querySelectorAll('.lib-copy, .lib-seg button, .lib-tabs a, .lib-picker, .lib-pv summary, .lib-demo .b, .vb-list button')].filter(e => { const h = e.getBoundingClientRect().height; return h && h < 40 }).map(e => e.className || e.tagName)""")
    check(not small, f'mobile: tap targets ≥ 40px {small[:3]}')
    check(pg.evaluate("document.documentElement.classList.contains('lite')"), 'reduced motion turns on lite mode')
    if shots: to_main(pg); pg.screenshot(path=f'{shots}/buttons-mobile.png')
    pg.goto(base + '/library?tab=behavior', wait_until='networkidle'); pg.wait_for_timeout(300)
    check(pg.evaluate("getComputedStyle(document.querySelector('#shine .b'), '::after').display") == 'none', 'reduced motion: shine sweep removed')
    pg.goto(base + '/library/motion/parallax', wait_until='networkidle')
    pg.locator('.lib-feature').scroll_into_view_if_needed(); pg.wait_for_selector('.px-scroll'); pg.wait_for_timeout(300)
    pg.locator('.px-scroll').evaluate('e => e.scrollTop = 120'); pg.wait_for_timeout(100)
    check(pg.evaluate("getComputedStyle(document.querySelector('.px-near')).transform") == 'none', 'reduced motion: parallax layers stay still')
    pg.goto(base + '/library/motion/scroll-reveal', wait_until='networkidle'); pg.locator('.lib-feature').scroll_into_view_if_needed(); pg.wait_for_selector('.sr-card'); pg.wait_for_timeout(300)
    check(pg.locator('.sr-card.is-pre').count() == 0 and pg.locator('.mo-replay').is_hidden(), 'reduced motion: scroll reveal shows every card in place')
    pg.goto(base + '/library/motion/count-up', wait_until='networkidle'); pg.locator('.lib-feature').scroll_into_view_if_needed(); pg.wait_for_selector('.cu-s'); pg.wait_for_timeout(100)
    check('$12,400' in pg.locator('.cu-s').first.inner_text(), 'reduced motion: count-up shows the final number at once')
    pg.goto(base + '/library/motion/marquee', wait_until='networkidle'); pg.locator('.lib-feature').scroll_into_view_if_needed(); pg.wait_for_selector('.mq-logo'); pg.wait_for_timeout(200)
    check(pg.locator('.mq-logo').count() == 7 and pg.locator('.mq-track').evaluate('e => e.getAnimations().length') == 0, 'reduced motion: marquee becomes a still row, no duplicate copy')
    pg.locator('.lib-force').click(); pg.wait_for_timeout(200)
    check(pg.locator('.mq-logo').count() == 14 and pg.locator('[aria-hidden=true].mq-logo').count() == 7, 'Show motion: marquee runs; the duplicate copy is hidden from screen readers')
    pg.locator('.mo-replay', has_text='Pause').click(); pg.locator('.lib-force').click(); pg.locator('.lib-force').click(); pg.wait_for_timeout(200)
    check(pg.locator('.mo-replay').inner_text().endswith('Pause') and pg.locator('.mq-track').evaluate('e => e.getAnimations()[0].playState') == 'running', 'marquee: after Stop and Show motion it runs again and the button says Pause')
    ctx.close()

    # ================= off-screen pause =================
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page()
    pg.goto(base + '/library/styles/glassmorphism', wait_until='networkidle')
    pg.locator('.lib-feature').scroll_into_view_if_needed(); pg.wait_for_selector('.gl-b1'); pg.wait_for_timeout(300)
    running = pg.evaluate("getComputedStyle(document.querySelector('.gl-b1')).animationPlayState")
    pg.evaluate("document.querySelector('.lib-feature').style.marginTop='3000px'"); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400)
    paused = pg.evaluate("getComputedStyle(document.querySelector('.gl-b1')).animationPlayState")
    check(running == 'running' and paused == 'paused', f'looping demos run on screen ({running}) and pause off screen ({paused})')
    ctx.close()
    b.close()

print(f'\n{len(fails)} failed' if fails else '\nall passed')
sys.exit(1 if fails else 0)
