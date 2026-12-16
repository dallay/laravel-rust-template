import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { parse } from '@vue/compiler-sfc';

const navigationPath = new URL('../../resources/js/components/dashboard/DashboardNavigation.vue', import.meta.url);
const dashboardPath = new URL('../../resources/js/pages/Dashboard.vue', import.meta.url);

function parseTemplate(path) {
    const source = readFileSync(fileURLToPath(path), 'utf8');
    const { descriptor, errors } = parse(source, { filename: fileURLToPath(path) });

    assert.deepEqual(errors, []);
    assert.ok(descriptor.template, `Expected a template in ${path.pathname}`);

    return descriptor.template.ast;
}

function elements(node) {
    if (!node || typeof node !== 'object') return [];

    return [...(node.type === 1 ? [node] : []), ...(node.children ?? []).flatMap(elements)];
}

function textContent(node) {
    if (node.type === 2) return node.content;
    if (node.type === 5) return node.content.content;

    return (node.children ?? []).map(textContent).join(' ');
}

function staticAttribute(element, name) {
    return element.props.find((prop) => prop.type === 6 && prop.name === name)?.value?.content;
}

test('the profile trigger opens a dropdown with the account actions', () => {
    const template = parseTemplate(navigationPath);
    const dropdown = elements(template).find(
        (element) =>
            element.tag === 'DropdownMenu' &&
            elements(element).some((child) => staticAttribute(child, 'aria-label') === 'Open account menu'),
    );

    assert.ok(dropdown, 'Expected the profile area to use DropdownMenu');

    const dropdownElements = elements(dropdown);

    assert.ok(dropdownElements.some((element) => element.tag === 'DropdownMenuTrigger'));
    assert.ok(dropdownElements.some((element) => element.tag === 'DropdownMenuContent'));

    const menuItems = dropdownElements.filter((element) => element.tag === 'DropdownMenuItem');
    const items = menuItems.map((element) => textContent(element).trim());

    assert.deepEqual(items, ['Account', 'Billing', 'Notifications', 'Log out']);
    assert.ok(
        menuItems.every((element) =>
            element.props
                .find((prop) => prop.type === 6 && prop.name === 'class')
                ?.value?.content.includes('data-[highlighted]:bg-accent'),
        ),
        'Expected pointer and keyboard focus to highlight each action',
    );
});

test('the closed sidebar account area matches the reference appearance', () => {
    const template = parseTemplate(navigationPath);
    const dropdown = elements(template).find(
        (element) =>
            element.tag === 'DropdownMenu' &&
            elements(element).some((child) => staticAttribute(child, 'aria-label') === 'Open account menu'),
    );
    const trigger = elements(dropdown).find((element) => element.tag === 'DropdownMenuTrigger');
    const button = elements(trigger).find((element) => element.tag === 'Button');
    const avatar = elements(trigger).find((element) => element.tag === 'CircleUserRoundIcon');
    const buttonClasses = staticAttribute(button, 'class');
    const footer = elements(template).find(
        (element) => element.tag === 'div' && staticAttribute(element, 'class')?.includes('mt-auto'),
    );
    const footerActions = elements(footer).filter(
        (element) =>
            element.tag === 'Button' && ['Settings', 'Get Help', 'Search'].includes(textContent(element).trim()),
    );

    assert.ok(button, 'Expected a button for the closed account trigger');
    assert.doesNotMatch(buttonClasses, /(?:^|\s)bg-sidebar-accent(?:\s|$)/);
    assert.match(buttonClasses, /hover:bg-sidebar-accent/);
    assert.match(buttonClasses, /data-\[state=open\]:bg-sidebar-accent/);
    assert.ok(avatar, 'Expected the profile image to be visible while the menu is closed');
    assert.equal(staticAttribute(avatar, 'aria-hidden'), 'true');
    assert.ok(footer, 'Expected the sidebar footer actions');
    assert.doesNotMatch(staticAttribute(footer, 'class'), /border-t/);
    assert.deepEqual(
        footerActions.map((action) => textContent(action).trim()),
        ['Settings', 'Get Help', 'Search'],
    );
    assert.ok(footerActions.every((action) => !staticAttribute(action, 'class').includes('text-muted-foreground')));
});

test('the dashboard shell fills the viewport without an enclosing frame', () => {
    const template = parseTemplate(dashboardPath);
    const shell = elements(template).find((element) => element.tag === 'div');
    const main = elements(template).find((element) => element.tag === 'main');
    const classes = [shell, main]
        .map((element) => element?.props.find((prop) => prop.type === 6 && prop.name === 'class')?.value?.content ?? '')
        .join(' ');

    assert.doesNotMatch(
        classes,
        /(?:\bsm:p-4\b|\blg:px-8\b|\blg:pt-4\b|\bsm:rounded-xl\b|\bsm:border\b|\bmx-auto\b|max-w-\[1600px\])/,
    );
});
