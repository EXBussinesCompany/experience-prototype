const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const root = process.env.PROTOTYPE_URL || 'http://127.0.0.1:61463/';
const appUrl = new URL('living-constellation-v1/screens/', root);

function urlFor(screen, overrides = {}) {
  const url = new URL(appUrl);
  const values = {
    screen,
    demo: 'new',
    stage: '1',
    payment: 'active',
    attendance: '4',
    result: 'pending',
    decision: 'pending',
    lang: 'pl',
    meetingLang: 'pl',
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) url.searchParams.set(key, value);
  return url.href;
}

(async () => {
  const browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL || 'chrome' });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  try {
    await page.goto(`${root}?screen=circle&lang=en&demo=new&stage=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.circle-forming-screen');
    assert.match(page.url(), /living-constellation-v1\/screens\/\?screen=circle/);
    assert.match(await page.locator('.circle-forming-screen h1').innerText(), /We are looking for people/);

    // September feedback: renewal terms, quieter disclosures and early-community context.
    for (const lang of ['pl', 'en']) {
      await page.goto(urlFor('membership', { lang, payment: 'offer' }));
      const terms = page.locator('.premium-terms');
      assert.equal(await terms.getAttribute('open'), null);
      assert.match(await page.locator('.subscription-rule').innerText(), lang === 'en' ? /renews automatically/ : /odnawia się automatycznie/);
      assert.doesNotMatch(await page.locator('.membership-screen').innerText(), /not guaranteed|nie jest gwarantowane/);
      await terms.locator('summary').click();
      assert.match(await terms.innerText(), lang === 'en' ? /does not guarantee/ : /nie gwarantuje/);
      await terms.locator('summary').click();
      await page.locator('[data-action="activate-premium"]').click();
      assert.equal(new URL(page.url()).searchParams.get('payment'), 'processing');
      for (const payment of ['processing', 'declined', 'active', 'cancelled', 'expired', 'restore']) {
        await page.goto(urlFor('membership', { lang, payment }));
        assert.doesNotMatch(await page.locator('.payment-value').innerText(), /guarant|gwaranc/);
        if (payment === 'cancelled') assert.match(await page.locator('.lead').innerText(), lang === 'en' ? /will not renew automatically/ : /nie odnowi się automatycznie/);
      }
      await page.goto(urlFor('profile', { lang, step: '2' }));
      assert.equal(await page.locator('[data-multi="availability"]').count(), 3);
      await page.goto(urlFor('profile', { lang, step: '3' }));
      await page.locator('.birth-explainer summary').click();
      assert.match(await page.locator('.birth-explainer').innerText(), lang === 'en' ? /date, time and place/ : /Data, godzina i miejsce/);
      for (const screen of ['home', 'circle']) {
        for (const stage of ['0', '1', '2']) {
          await page.goto(urlFor(screen, { lang, stage }));
          assert.equal(await page.locator('.community-note').count(), 1);
        }
        await page.goto(urlFor(screen, { lang, stage: '3', demo: 'ready' }));
        assert.equal(await page.locator('.community-note').count(), 0);
        await page.goto(urlFor(screen, { lang, stage: '1', demo: 'returning' }));
        assert.equal(await page.locator('.community-note').count(), 0);
      }
    }

    for (const width of [320, 390, 430, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const lang of ['pl', 'en']) {
        for (const [screen, extra] of [
          ['membership', { payment: 'offer' }],
          ['membership', { payment: 'cancelled' }],
          ['membership', { payment: 'processing' }],
          ['profile', { step: '3' }],
          ['home', {}], ['circle', {}], ['circle', { stage: '0' }],
        ]) {
          await page.goto(urlFor(screen, { lang, ...extra }));
          const disclosure = page.locator('.copy-disclosure summary');
          if (await disclosure.count()) await disclosure.first().click();
          const layout = await page.locator('#app > .screen').evaluate(el => ({
            bodyOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            screenOverflow: el.scrollWidth > el.clientWidth + 1,
            badText: /undefined|NaN/.test(el.textContent),
          }));
          assert.deepEqual(layout, { bodyOverflow: false, screenOverflow: false, badText: false }, `${width}/${lang}/${screen}/${extra.payment || extra.stage || ''}`);
          if (screen === 'circle' && !extra.stage) {
            const separated = await page.evaluate(() => document.querySelector('.community-note').getBoundingClientRect().bottom <= document.querySelector('.forming-orbit').getBoundingClientRect().top);
            assert.equal(separated, true, 'community text must not overlap the orbit');
          }
          if (width === 390 && lang === 'en' && (screen === 'profile' || screen === 'membership' && extra.payment === 'offer')) {
            if (screen === 'membership') {
              await disclosure.first().click();
              await page.locator('.subscription-rule').scrollIntoViewIfNeeded();
            } else await page.locator('.birth-explainer').scrollIntoViewIfNeeded();
            await page.locator('.phone').screenshot({ path: `/private/tmp/experience-feedback-${screen}.png` });
          }
          if (width === 390 && lang === 'en' && screen === 'circle' && !extra.stage) {
            await page.locator('.phone').screenshot({ path: '/private/tmp/experience-feedback-circle.png' });
          }
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });

    for (const lang of ['pl', 'en']) {
      for (const screen of ['welcome', 'membership', 'home', 'circle', 'plan', 'meeting', 'after', 'account', 'safety']) {
        await page.goto(urlFor(screen, { lang }), { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#app > .screen');
        const layout = await page.evaluate(() => ({
          bodyOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          appOverflow: document.querySelector('#app').scrollWidth > document.querySelector('#app').clientWidth + 1,
          badText: /undefined|null|NaN/.test(document.body.innerText),
        }));
        assert.deepEqual(layout, { bodyOverflow: false, appOverflow: false, badText: false }, `${lang}/${screen}`);
      }
    }

    await page.goto(urlFor('profile', { step: '3' }));
    assert.equal(await page.locator('[data-action="continue-membership"]').isDisabled(), true);
    await page.locator('[data-adult]').check();
    assert.equal(await page.locator('[data-action="continue-membership"]').isDisabled(), false);

    await page.goto(urlFor('plan', { stage: '3', lang: 'en', meetingLang: 'en' }));
    await page.locator('[data-event="circle"]').click();
    assert.match(await page.locator('.meet-view').innerText(), /English/);
    await page.reload();
    assert.match(await page.locator('.meet-view').innerText(), /English/);

    await page.goto(urlFor('after', { demo: 'returning', stage: '3', result: 'none', decision: 'core', lang: 'en' }));
    assert.match(await page.locator('.continuation-screen h1').innerText(), /The circle core/);
    await page.reload();
    assert.match(await page.locator('.continuation-screen').innerText(), /at least 4 for a meeting/);

    await page.goto(urlFor('plan', { stage: '3' }));
    await page.locator('[data-safety-context="plan"]').first().click();
    await page.locator('[data-report="venue"]').click();
    await page.locator('[data-back]').click();
    assert.match(await page.locator('.safety-screen h1').innerText(), /przed spotkaniem/);

    await page.goto(urlFor('circle', { stage: '1' }));
    await page.locator('[data-action="notify-ready"]').click();
    assert.match(await page.locator('[data-action="notify-ready"]').innerText(), /Powiadomienie włączone/);
    await page.locator('[data-action="toggle-demo"]').click();
    await page.locator('[data-matching="2"]').click();
    assert.equal(new URL(page.url()).searchParams.get('screen'), 'circle');
    assert.equal(new URL(page.url()).searchParams.get('stage'), '2');

    assert.deepEqual(errors, []);
    console.log('PASS Pages redirect, PL/EN layouts, consent, language, continuation reload, safety return, and formation demo');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
