import { expect, test, type BrowserContext, type Page, type Request } from '@playwright/test';

const ANALYTICS_REQUEST = /(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com|\/g\/collect(?:\?|$))/i;
const ANALYTICS_COOKIE = /^(?:_ga(?:_.+)?|_gid|_gat|_gac_.+)$/;

type AnalyticsProbe = {
  attempted: string[];
  reset: () => void;
};

async function blockAnalytics(context: BrowserContext): Promise<AnalyticsProbe> {
  const attempted: string[] = [];
  const remember = (request: Request) => {
    if (ANALYTICS_REQUEST.test(request.url())) attempted.push(request.url());
  };
  context.on('request', remember);
  await context.route('**/*', async route => {
    if (ANALYTICS_REQUEST.test(route.request().url())) return route.abort('blockedbyclient');
    return route.continue();
  });
  return {attempted, reset: () => attempted.splice(0)};
}

async function assertNoAnalyticsState(context: BrowserContext, probe: AnalyticsProbe) {
  expect(probe.attempted, 'Google analytics/tag-manager requests must not start without analytics consent').toEqual([]);
  const cookies = await context.cookies();
  expect(cookies.filter(cookie => ANALYTICS_COOKIE.test(cookie.name)), 'Google analytics cookies must be absent').toEqual([]);
}

async function settle(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(500);
}

async function openConsentSettings(page: Page) {
  const button = page.getByRole('button', {name: /cookie settings|privacy settings|manage consent|manage cookies/i}).first();
  await expect(button, 'A persistent consent-settings control is required so consent can be withdrawn').toBeVisible();
  await button.click();
}

test('initial state starts with analytics denied and no Google request', async ({context, page}) => {
  const probe = await blockAnalytics(context);
  await page.goto('/');
  await settle(page);
  await assertNoAnalyticsState(context, probe);
});

test('declined state persists with no Google request or analytics cookie', async ({context, page}) => {
  const probe = await blockAnalytics(context);
  await page.goto('/');
  const decline = page.getByRole('button', {name: /reject all|decline|essential only|necessary only/i}).first();
  await expect(decline, 'The initial consent choice must offer an explicit analytics rejection').toBeVisible();
  await decline.click();
  probe.reset();
  await page.reload();
  await settle(page);
  await assertNoAnalyticsState(context, probe);
});

test('accepted state permits an analytics request without sending it in the test', async ({context, page}) => {
  const probe = await blockAnalytics(context);
  await page.goto('/');
  const accept = page.getByRole('button', {name: /accept all|allow analytics|accept analytics/i}).first();
  await expect(accept, 'The initial consent choice must offer explicit analytics acceptance').toBeVisible();
  probe.reset();
  await accept.click();
  await expect.poll(() => probe.attempted.length, {message: 'Acceptance should permit at least one intercepted analytics request'}).toBeGreaterThan(0);
});

test('withdrawn state stops later analytics and clears analytics cookies', async ({context, page}) => {
  const probe = await blockAnalytics(context);
  await page.goto('/');
  const accept = page.getByRole('button', {name: /accept all|allow analytics|accept analytics/i}).first();
  await expect(accept).toBeVisible();
  await accept.click();
  await context.addCookies([{name:'_ga',value:'test-only',domain:'.energymix.info',path:'/'}]);
  await openConsentSettings(page);
  const withdraw = page.getByRole('button', {name: /withdraw|reject all|disable analytics|essential only|necessary only/i}).first();
  await expect(withdraw, 'Consent settings must allow analytics consent to be withdrawn').toBeVisible();
  await withdraw.click();
  probe.reset();
  await page.reload();
  await settle(page);
  await assertNoAnalyticsState(context, probe);
});
