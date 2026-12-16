import { readFileSync, writeFileSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';

const base = new URL(process.env.SAAS_SMOKE_URL);
const password = 'smoke-test-only-password';

async function enroll(page, { name, email }) {
    const logStart = readFileSync(process.env.SAAS_SMOKE_LOG).length;
    await page.goto('/register');
    await page.getByLabel('Name', { exact: true }).fill(name);
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByLabel('Confirm password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Create an account', exact: true }).click();
    await expect(page).toHaveURL(/\/verify-email$/);
    const blocked = await page.request.get('/workspaces', { maxRedirects: 0 });
    expect(blocked.status()).toBe(302);
    expect(blocked.headers().location).toContain('/verify-email');

    let verification;
    await expect
        .poll(
            () => {
                const log = readFileSync(process.env.SAAS_SMOKE_LOG)
                    .subarray(logStart)
                    .toString()
                    .replaceAll('&amp;', '&');
                const candidates =
                    log.match(
                        /http:\/\/127\.0\.0\.1:\d+\/verify-email\/\d+\/[a-f0-9]+\?expires=\d+&signature=[a-f0-9]+/g,
                    ) ?? [];
                verification = candidates.find((candidate) => new URL(candidate).origin === base.origin);
                return Boolean(verification);
            },
            { message: 'Verification link appears in the local test mailer' },
        )
        .toBe(true);
    const verified = await page.goto(verification);
    expect(verified?.ok()).toBe(true);
    await page.goto('/workspaces');
    await expect(page.getByRole('listitem').filter({ hasText: 'Personal workspace' })).toBeVisible();
}

async function makeWorkspace(page, name) {
    await page.goto('/workspaces');
    await page.getByLabel('New workspace name').fill(name);
    await page.getByRole('button', { name: 'Create workspace' }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    return new URL(page.url()).pathname;
}

const browser = await chromium.launch();
try {
    const context = await browser.newContext({ baseURL: base.origin });
    const page = await context.newPage();
    await enroll(page, { name: 'Stress Owner', email: 'stress-owner@example.test' });
    await makeWorkspace(page, 'Stress fixture');
    const cookies = Object.fromEntries((await context.cookies(base.origin)).map(({ name, value }) => [name, value]));
    writeFileSync(process.env.STRESS_COOKIES, JSON.stringify(cookies), { mode: 0o600 });
} finally {
    await browser.close();
}
