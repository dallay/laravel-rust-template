import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from '@vue/compiler-sfc';

function source(path) {
    const file = readFileSync(new URL(path, import.meta.url), 'utf8');
    assert.deepEqual(parse(file).errors, []);
    return file;
}

test('sidebar links point to real workspace and account actions', () => {
    const navigation = source('../../resources/js/components/dashboard/DashboardNavigation.vue');
    assert.match(navigation, /aria-label="Switch workspace"/);
    assert.match(navigation, /aria-label="Open account menu"/);
    assert.match(navigation, /href="\/workspaces"/);
    assert.match(navigation, /router\.post\('\/logout'\)/);
    assert.doesNotMatch(navigation, /Acme Inc\.|m@example\.com|Quick Create|Billing/);
});

test('dashboard stays usable in narrow and desktop viewports', () => {
    const dashboard = source('../../resources/js/pages/Dashboard.vue');
    assert.match(dashboard, /lg:grid-cols-\[18rem_minmax\(0,1fr\)\]/);
    assert.match(dashboard, /aria-label="Open navigation"/);
    assert.match(dashboard, /aria-label="Workspace metrics"/);
});
