import puppeteer from 'puppeteer';
import dotenv from 'dotenv';
dotenv.config();

/**
 * Example payload:
 * {
 *   "standard": "IFS Food 8",
 *   "employees": 50,
 *   "productScopes": [2, 7],          // or full texts e.g. "7 Combined products"
 *   "processingSteps": ["P2", "P7"]   // or full texts e.g. "P7 Antimicrobial dipping/spraying, fumigation"
 * }
 */
export async function computeAuditTime({ standard, employees, productScopes, processingSteps }) {
  const browser = await puppeteer.launch({
    headless: process.env.HEADLESS !== 'false',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1300, height: 900 },
  });

  const page = await browser.newPage();
  await page.goto('https://time-calculator.ifs-certification.com/', {
    waitUntil: 'networkidle2',
    timeout: 120000,
  });

  // --- Standard (MUI Autocomplete with "Open" button) ---
  // Click the first "Open" popup button to show options
  await page.waitForSelector('button[aria-label="Open"]', { timeout: 30000 });
  const openButtons = await page.$$('button[aria-label="Open"]');
  await openButtons[0].click();

  // Pick the option that contains the requested standard text
  await page.waitForSelector('li[role="option"]', { timeout: 20000 });
  const stdPicked = await page.evaluate((wanted) => {
    const opts = Array.from(document.querySelectorAll('li[role="option"]'));
    const match = opts.find(li => (li.textContent || '').includes(wanted));
    if (match) { (match).dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }
    return false;
  }, standard);
  if (!stdPicked) throw new Error(`Standard option not found: ${standard}`);

  // --- Employees (your page uses id="numberOfEmployees") ---
  await page.waitForSelector('#numberOfEmployees', { timeout: 20000 });
  await page.click('#numberOfEmployees', { clickCount: 3 });
  await page.type('#numberOfEmployees', String(employees), { delay: 10 });

  // Helper: click a checkbox by label text or code
  async function clickByLabel(val) {
    const ok = await page.evaluate((v) => {
      const s = String(v).trim();
      const labels = Array.from(document.querySelectorAll('label'));

      // Prefer code match first: "7 " for product scopes or "P7 " for steps
      let target =
        (/^\d+$/).test(s)
          ? labels.find(l => (l.textContent || '').trim().startsWith(s + ' '))
          : (/^P\d+$/i).test(s)
          ? labels.find(l => (l.textContent || '').trim().toUpperCase().startsWith(s.toUpperCase() + ' '))
          : null;

      // Fallback to substring match
      if (!target) target = labels.find(l => (l.textContent || '').includes(s));

      if (!target) return false;
      target.scrollIntoView({ block: 'center' });
      (target).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return true;
    }, val);

    if (!ok) throw new Error('Label not found: ' + val);
  }

  // --- Product scopes (labels start with 1..11) ---
  for (const scope of (productScopes || [])) {
    await clickByLabel(scope);
  }

  // --- Processing steps (labels start with P1..P13) ---
  for (const step of (processingSteps || [])) {
    await clickByLabel(step);
  }

  // --- Click CALCULATE (enabled after selecting at least one of each) ---
  // Wait until the Calculate button is enabled
  await page.waitForFunction(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /calculate/i.test(b.textContent || ''));
    return btn && !btn.hasAttribute('disabled');
  }, { timeout: 30000 });

  const clickedCalc = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /calculate/i.test(b.textContent || ''));
    if (!btn) return false;
    (btn).scrollIntoView({ block: 'center' });
    (btn).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return true;
  });
  if (!clickedCalc) throw new Error('Calculate button not found');

  // --- Read the site’s result (we do NOT compute) ---
  // On your page the value is in the header: "Minimum audit duration: <span>... hours</span>"
  const value = await page.waitForFunction(() => {
    const p = Array.from(document.querySelectorAll('p'))
      .find(el => /Minimum audit duration:/i.test(el.textContent || ''));
    const span = p?.querySelector('span');
    const txt = (span?.textContent || '').trim();
    if (!txt) return null;
    if (txt.startsWith('-')) return null;       // still '--- hours'
    if (!/\d+\s*hours/i.test(txt)) return null; // ensure it has a number
    return txt;
  }, { timeout: 60000 });

  const resultValue = await value.jsonValue();  // e.g. "24 hours"

  await browser.close();
  return `Minimum audit duration: ${resultValue}`;
}
