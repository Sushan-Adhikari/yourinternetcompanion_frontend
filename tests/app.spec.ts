import { expect, test as base, type Page } from '@playwright/test';

/** Opens a page for one more person. In the browser copy that is a second tab, on the server a separate browser. */
const test = base.extend<{ visit: (path?: string) => Promise<Page> }>({
  visit: async ({ browser }, use, info) => {
    const server = info.project.name === 'server', shared = await browser.newContext(), all = [shared], errors: string[] = [];
    await use(async (path = '') => {
      const context = server ? await browser.newContext() : shared;
      if (server) all.push(context);
      const page = await context.newPage();
      // never the address of the public server: the tests make accounts
      await page.route('**/server.json', r => r.fulfill({ json: { url: server ? 'http://127.0.0.1:8791' : null } }));
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`/${path}`);
      return page;
    });
    for (const c of all) await c.close();
    expect(errors, 'errors in the page').toEqual([]);
  },
});
let count = 0;
const PASSWORD = 'a long password';
async function join(page: Page, name: string, hobbies = ['Reading', 'Pets', 'Writing'], user = `${name.toLowerCase().replace(/\W/g, '')}${Date.now() % 1e7}${count++}`) {
  await page.goto('/#/join');
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Username').fill(user);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Make account' }).click();
  const code = await page.getByTestId('code').innerText();
  await page.getByRole('button', { name: 'I have saved it' }).click();
  for (const h of hobbies) await page.getByRole('button', { name: h, exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'See my matches' }).click();
  await expect(page.getByText('Match of the day')).toBeVisible();
  return { user, code };
}
const nav = (page: Page, name: string) => page.getByRole('navigation', { name: 'Main' }).first().getByRole('link', { name }).click();

test('the front page matches people live and carries the hobbies into the new account', async ({ visit }) => {
  const page = await visit();
  const first = page.locator('main li').first(), before = await first.innerText();
  for (const h of ['Physics', 'Chemistry', 'Biology']) await page.getByRole('button', { name: h, exact: true }).click();
  await expect(first).not.toHaveText(before);
  await page.getByRole('button', { name: 'Join with these hobbies' }).click();
  await page.getByLabel('Your name').fill('Maya'); await page.getByLabel('Username').fill(`maya${Date.now() % 1e8}`); await page.getByLabel('Password').fill('short');
  await page.getByRole('button', { name: 'Make account' }).click();
  await expect(page.getByText('Use at least 8 characters.')).toBeVisible();
  await page.getByLabel('Password').fill(PASSWORD); await page.getByRole('button', { name: 'Make account' }).click();
  await page.getByRole('button', { name: 'I have saved it' }).click();
  await expect(page.getByRole('button', { name: 'Physics', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('the page on how it works calculates with the hobbies you pick', async ({ visit }) => {
  const page = await visit('#/how'), parts = page.getByText('Estimated chance').locator('xpath=../..').getByRole('listitem');
  await expect(parts).toHaveCount(4);
  await page.getByRole('button', { name: 'Physics', exact: true }).click();
  await expect(parts).toHaveCount(5);
  // the parts have to add up to the total, except for rounding
  const values = (await parts.allInnerTexts()).map(t => Number(t.split('\n').at(-1)!.replace('−', '-'))), total = Number((await page.getByText('Estimated chance').locator('xpath=..').innerText()).match(/(\d+)%/)![1]);
  expect(Math.abs(values.reduce((a, b) => a + b, 0) - total)).toBeLessThan(1);
});

test('signing out and in, a wrong password, and the recovery code', async ({ visit }) => {
  const page = await visit(), { user, code } = await join(page, 'Nabin');
  await page.reload();
  await expect(page.getByText('Match of the day')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByLabel('Username').fill(user); await page.getByLabel('Password').fill('not the password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('do not match an account')).toBeVisible();
  await page.getByRole('button', { name: 'I forgot my password' }).click();
  await page.getByLabel('Recovery code').fill(code); await page.getByLabel('New password').fill('another password');
  await page.getByRole('button', { name: 'Set password and sign in' }).click();
  await expect(page.getByText('Match of the day')).toBeVisible();
});

test('two people meet, chat live, and see typing and seen marks', async ({ visit }) => {
  const a = await visit(), b = await visit();
  const asha = await join(a, 'Asha Rai', ['Reading', 'Pets', 'Gardening']), bikash = await join(b, 'Bikash KC', ['Reading', 'Pets', 'Cars']);
  await a.getByRole('button', { name: 'Search' }).first().click(); await a.getByLabel('Search people').fill(bikash.user);
  await a.getByRole('link', { name: /Bikash KC/ }).click();
  await a.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(a.getByRole('button', { name: 'Request sent' })).toBeVisible();
  await nav(b, 'Discover'); await b.getByRole('link', { name: /Connections/ }).click();
  await b.getByRole('button', { name: 'Accept' }).click();
  await expect(a.getByRole('button', { name: 'Connected' })).toBeVisible();
  await a.getByRole('button', { name: 'Message' }).click();
  await a.getByLabel('Message', { exact: true }).fill('Hello Bikash!'); await a.getByRole('button', { name: 'Send', exact: true }).click();
  await nav(b, 'Messages'); await b.getByRole('link', { name: /Asha Rai/ }).first().click();
  await b.bringToFront();
  await expect(b.getByRole('log').getByText('Hello Bikash!')).toBeVisible();
  await expect(a.getByRole('log').getByLabel('Seen')).toBeVisible();
  await b.getByLabel('Message', { exact: true }).pressSequentially('Hi');
  await expect(a.getByText('Typing…')).toBeVisible();
  await b.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(a.getByRole('log').getByText('Hi', { exact: true })).toBeVisible();
  expect(asha.user).not.toBe(bikash.user);
});

test('the second-tab link opens the site as somebody else', async ({ visit }, info) => {
  test.skip(info.project.name === 'server', 'a server needs no second tab');
  const a = await visit(); await join(a, 'First'); await nav(a, 'Messages');
  const [b] = await Promise.all([a.context().waitForEvent('page'), a.getByRole('link', { name: 'play the second person in a new tab' }).click()]);
  await expect(b.getByRole('heading', { name: 'Make an account' })).toBeVisible();
  await a.reload(); await expect(a.getByRole('heading', { name: 'Messages' })).toBeVisible();
});

test('an invited friend signs up and lands on the profile', async ({ visit }, info) => {
  test.skip(info.project.name === 'browser', 'without a server nobody else could open the link');
  const a = await visit(); await join(a, 'Sarita');
  await a.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await nav(a, 'Messages'); await a.getByRole('button', { name: 'Invite a friend' }).click();
  await expect(a.getByText('Link copied. Send it to a friend.')).toBeVisible();
  const link = await a.evaluate(() => navigator.clipboard.readText()), b = await visit(link.split('/').slice(3).join('/'));
  await expect(b.getByText('A friend invited you.')).toBeVisible();
  await b.getByLabel('Your name').fill('Milan'); await b.getByLabel('Username').fill(`milan${Date.now() % 1e8}`); await b.getByLabel('Password').fill(PASSWORD);
  await b.getByRole('button', { name: 'Make account' }).click(); await b.getByRole('button', { name: 'I have saved it' }).click();
  for (const h of ['Reading', 'Pets', 'Writing']) await b.getByRole('button', { name: h, exact: true }).click();
  await b.getByRole('button', { name: 'Continue' }).click(); await b.getByRole('button', { name: 'See my matches' }).click();
  await expect(b.getByRole('heading', { name: 'Posts by Sarita' })).toBeVisible();
  await b.getByRole('button', { name: 'Connect', exact: true }).click(); await expect(b.getByRole('button', { name: 'Request sent' })).toBeVisible();
});

test('the check for people is shown when the server asks for it, and its answer is sent', async ({ visit }, info) => {
  test.skip(info.project.name === 'browser', 'only a server asks');
  const page = await visit(); let sent: { human?: string } = {};
  await page.route('**/api/v1/status', async r => { const answer = await r.fetch(); await r.fulfill({ response: answer, json: { ...(await answer.json()), check: '1x00000000000000000000AA' } }); });
  await page.route('**/api/v1/auth/register', r => { sent = r.request().postDataJSON() as typeof sent; return r.continue(); });
  await page.goto('/#/join'); await page.reload();
  await page.getByLabel('Your name').fill('Person'); await page.getByLabel('Username').fill(`person${Date.now() % 1e8}`); await page.getByLabel('Password').fill(PASSWORD);
  await expect(page.locator('[name=cf-turnstile-response]')).toHaveValue(/.+/, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Make account' }).click(); await expect(page.getByTestId('code')).toBeVisible();
  expect(sent.human).toBe('XXXX.DUMMY.TOKEN.XXXX');
});

test('a post with a poll and a picture is seen, liked, answered and deleted', async ({ visit }) => {
  const a = await visit(), b = await visit(); await join(a, 'Prakriti'); await join(b, 'Hari');
  const text = `My first post ${Date.now()} #hello`;
  await a.getByRole('button', { name: 'Share what’s on your mind…' }).click();
  await a.getByLabel('Your post').fill(text);
  await a.getByRole('button', { name: 'Add a poll' }).click(); await a.getByLabel('Question').fill('Tea or coffee?'); await a.getByLabel('Answer 1').fill('Tea'); await a.getByLabel('Answer 2').fill('Coffee');
  await a.getByLabel('Add a picture').setInputFiles('public/samples/food.webp');
  await a.getByRole('button', { name: 'Post', exact: true }).click();
  const mine = a.getByRole('article').filter({ hasText: text }), theirs = b.getByRole('article').filter({ hasText: text });
  await expect(mine.getByRole('img', { name: /Picture shared/ })).toBeVisible();
  await b.getByRole('button', { name: 'Show new posts' }).click();
  await theirs.getByRole('button', { name: 'Tea' }).click(); await expect(theirs.getByText('100%')).toBeVisible();
  await theirs.getByRole('button', { name: /^Like/ }).click();
  await theirs.getByRole('button', { name: '0 comments' }).click(); await theirs.getByLabel('Write a comment').fill('Tea, always.'); await theirs.getByRole('button', { name: 'Send comment' }).click();
  await expect(mine.getByRole('button', { name: 'Like, 1 like' })).toBeVisible();
  await mine.getByRole('button', { name: '1 comment' }).click(); await expect(mine.getByText('Tea, always.')).toBeVisible();
  await expect.poll(() => mine.getByRole('img', { name: /Picture shared/ }).evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(100);
  await mine.getByRole('button', { name: 'More' }).click(); await a.getByRole('button', { name: 'Delete', exact: true }).click(); await a.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(mine).toHaveCount(0);
});

test('hosting an event, joining a circle, and a sample person who answers', async ({ visit }) => {
  const page = await visit(); await join(page, 'Rojina', ['Technology', 'Computers', 'Mathematics']);
  await nav(page, 'Events'); await page.getByRole('button', { name: 'Host an event' }).click();
  await page.getByLabel('Title').fill('Tea and code'); await page.getByLabel('Place').fill('Online');
  const soon = new Date(Date.now() + 2 * 864e5); soon.setMinutes(soon.getMinutes() - soon.getTimezoneOffset());
  await page.getByLabel('Date and time').fill(soon.toISOString().slice(0, 16)); await page.getByRole('button', { name: 'Create event' }).click();
  await expect(page.getByRole('dialog')).toContainText('Hosted by Rojina');
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0); await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  await nav(page, 'Discover'); await page.getByRole('link', { name: 'Circles' }).click();
  await page.getByRole('listitem').filter({ hasText: 'Photography' }).getByRole('button', { name: 'Join' }).click();
  await nav(page, 'Discover'); await page.getByRole('button', { name: 'Connect', exact: true }).click(); await page.getByRole('button', { name: 'Say hello' }).click();
  await page.getByRole('button', { name: 'Suggest something to say' }).click(); await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('log').getByText(/a program is writing this/)).toBeVisible();
  await expect(page.getByText('Automatic reply').first()).toBeVisible();
});

test('a report reaches the admin, who can remove the post', async ({ visit }, info) => {
  const boss = await visit(), a = await visit();
  // in the browser copy the first account runs the site, on the server the one named in the settings
  await join(boss, 'Boss', undefined, info.project.name === 'server' ? 'boss' : undefined); await join(a, 'Kabita');
  const post = a.getByRole('article').filter({ hasText: 'urban sketching' });
  await post.getByRole('button', { name: 'More' }).click(); await a.getByRole('button', { name: 'Report' }).click(); await a.getByRole('button', { name: 'Send report' }).click();
  await expect(a.getByText('Report sent. Thank you.')).toBeVisible();
  await nav(boss, 'Admin portal'); await boss.getByRole('button', { name: 'Reports' }).click(); await boss.getByRole('button', { name: 'Remove post' }).click();
  await expect(boss.getByText('Handled')).toBeVisible();
  await a.reload(); await expect(a.getByText('Match of the day')).toBeVisible(); await expect(post).toHaveCount(0);
  await expect(a.getByRole('link', { name: 'Admin portal' })).toHaveCount(0);
});

test('deleting the account removes it', async ({ visit }) => {
  const page = await visit(), { user } = await join(page, 'Leaving');
  await nav(page, 'Settings'); await page.getByRole('button', { name: 'Delete account' }).click(); await page.getByLabel(`Type ${user} to confirm`).fill(user); await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByRole('button', { name: 'Sign in' }).click(); await page.getByLabel('Username').fill(user); await page.getByLabel('Password').fill(PASSWORD); await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('do not match an account')).toBeVisible();
});

test('nothing is wider than a phone', async ({ visit }) => {
  const page = await visit(); await page.setViewportSize({ width: 360, height: 740 });
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth), page.url()).toBeLessThanOrEqual(360);
  await fits(); await join(page, 'Phone');
  for (const r of ['home', 'discover', 'discover/circles', 'messages', 'events', 'notifications', 'profile', 'settings', 'circle/Music', 'help', 'how', 'about', 'privacy', 'terms']) { await page.goto(`/#/${r}`); await expect(page.locator('h1').first()).toBeVisible(); await page.waitForTimeout(150); await fits(); }
});
