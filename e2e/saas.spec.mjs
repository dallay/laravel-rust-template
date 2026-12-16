import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { enroll, makeWorkspace, password } from './fixtures/saas.mjs';

const base = new URL(process.env.SAAS_SMOKE_URL);

test('two accounts share an invited workspace without leaking the owner’s private space', async ({ browser }) => {
    const ownerContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const memberContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try {
        const owner = await ownerContext.newPage();
        const member = await memberContext.newPage();
        await enroll(owner, { name: 'Workspace Owner', email: 'owner@example.test' });
        const privatePath = await makeWorkspace(owner, 'Private Space');
        const sharedPath = await makeWorkspace(owner, 'Shared Space');

        await owner.getByLabel('Invite email').fill('member@example.test');
        await owner.getByRole('button', { name: 'Generate invitation link' }).click();
        const inviteInput = owner.getByLabel('Copy this link now.');
        await expect(inviteInput).toBeVisible();
        const invite = new URL(await inviteInput.inputValue());
        expect(invite.origin).toBe(base.origin);
        expect(invite.hash).toMatch(/^#invite=[a-f0-9]{64}$/);

        await enroll(member, { name: 'Invited Member', email: 'member@example.test', invite: invite.href });
        await member.goto('/workspaces');
        await expect(member.getByText('Shared Space', { exact: false })).toBeVisible();
        await expect(member.getByText('Private Space', { exact: false })).toHaveCount(0);
        const foreignRead = await member.request.get(privatePath, { maxRedirects: 0 });
        const csrf = (await memberContext.cookies(base.origin)).find((cookie) => cookie.name === 'XSRF-TOKEN');
        expect(Boolean(csrf), 'browser CSRF cookie').toBe(true);
        const foreignSelect = await member.request.post(privatePath + '/select', {
            data: {},
            headers: { Accept: 'application/json', 'X-XSRF-TOKEN': decodeURIComponent(csrf.value) },
            maxRedirects: 0,
        });
        expect(foreignRead.status()).toBe(404);
        expect(foreignSelect.status()).toBe(404);

        const row = member.getByRole('listitem').filter({ hasText: 'Shared Space' });
        await row.getByRole('button').click();
        await expect(member).toHaveURL(new URL(sharedPath, base).href);
        await expect(member.getByRole('heading', { name: 'Invitations', exact: true })).toHaveCount(0);

        execFileSync(process.env.SAAS_SMOKE_BIN, ['outbox:dispatch'], { stdio: 'ignore' });
        await member.goto('/');
        await expect(member.getByRole('heading', { name: 'Shared Space' })).toBeVisible();
        await expect(member.getByText('Invitation accepted', { exact: true })).toBeVisible();
        await expect(member.getByText('Open invitations', { exact: true })).toHaveCount(0);

        await member.getByRole('button', { name: 'Open navigation' }).click();
        await member.getByRole('link', { name: 'Workspaces', exact: true }).click();
        await expect(member).toHaveURL(/\/workspaces$/);
        await expect(member.getByRole('listitem').filter({ hasText: 'Shared Space' })).toBeVisible();
        await expect.poll(() => member.evaluate(() => history.state?.page instanceof ArrayBuffer)).toBe(true);
        await member.getByRole('button', { name: 'Sign out' }).click();
        await expect(member).toHaveURL(/\/login$/);
        await member.goBack({ waitUntil: 'commit', timeout: 5000 });
        await expect(member).toHaveURL(/\/login$/);
        await expect(member.getByText('Shared Space', { exact: false })).toHaveCount(0);
        await member.goto(sharedPath);
        await expect(member).toHaveURL(/\/login$/);
    } finally {
        await memberContext.close();
        await ownerContext.close();
    }
});

test('password recovery changes the credential and refuses a second use of the reset link', async ({ page }) => {
    const email = 'recovery@example.test';
    const newPassword = 'second-smoke-password';
    await enroll(page, { name: 'Recovery User', email });
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login$/);

    const logStart = readFileSync(process.env.SAAS_SMOKE_LOG).length;
    await page.getByRole('link', { name: 'Forgot your password?' }).click();
    await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByRole('button', { name: 'Send reset link' }).click();
    await expect(page.getByText('If that email has an account', { exact: false })).toBeVisible();

    let resetLink;
    await expect
        .poll(
            () => {
                const log = readFileSync(process.env.SAAS_SMOKE_LOG)
                    .subarray(logStart)
                    .toString()
                    .replaceAll('&amp;', '&');
                const candidates =
                    log.match(/http:\/\/127\.0\.0\.1:\d+\/reset-password\/[\w-]+\?email=[\w.%@+-]+/g) ?? [];
                resetLink = candidates.find((candidate) => {
                    const url = new URL(candidate);
                    return url.origin === base.origin && url.searchParams.get('email') === email;
                });
                return Boolean(resetLink);
            },
            { message: 'Reset link appears in the local test mailer' },
        )
        .toBe(true);

    const submitPassword = async (value) => {
        await page.getByLabel('New password', { exact: true }).fill(value);
        await page.getByLabel('Confirm new password', { exact: true }).fill(value);
        await page.getByRole('button', { name: 'Save new password' }).click();
    };
    await page.goto(resetLink);
    await submitPassword(newPassword);
    await expect(page).toHaveURL(/\/login$/);

    await page.goto(resetLink);
    await submitPassword('unauthorized-replay-password');
    await expect(page.getByRole('alert')).toContainText(/invalid|expired/i);

    await page.goto('/login');
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText(/credentials/i);
    await expect(page.getByLabel('Email', { exact: true })).toHaveValue(email);
    await expect(page.getByLabel('Password', { exact: true })).toHaveValue('');
    await page.getByLabel('Password', { exact: true }).fill(newPassword);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Personal workspace' })).toBeVisible();
});
