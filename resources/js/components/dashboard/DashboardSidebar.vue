<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import { XIcon } from '@lucide/vue';
import DashboardNavigation from '@/components/dashboard/DashboardNavigation.vue';
import { Button } from '@/components/ui/button';

const emit = defineEmits<{
    select: [item: string];
    openChange: [isOpen: boolean];
}>();

const navigationDialog = useTemplateRef<HTMLDialogElement>('navigationDialog');
const isDesktop = useMediaQuery('(min-width: 64rem)');
const activeItem = ref('Dashboard');
let keepDialogOpenAfterEscape = false;

watch(isDesktop, (desktop) => {
    if (desktop) close();
});

function open() {
    if (!isDesktop.value && navigationDialog.value && !navigationDialog.value.open) {
        navigationDialog.value.showModal();
        emit('openChange', true);
    }
}

function close() {
    if (navigationDialog.value?.open) navigationDialog.value.close();
    else emit('openChange', false);
}

function onDialogClick(event: MouseEvent) {
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const dialog = navigationDialog.value;
    if (!dialog || event.target !== dialog) return;

    const bounds = dialog.getBoundingClientRect();
    const clickedInside =
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom;

    if (!clickedInside) close();
}

function onDialogKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;

    keepDialogOpenAfterEscape = Boolean(navigationDialog.value?.querySelector('[role="menu"][data-state="open"]'));
}

function onDialogCancel(event: Event) {
    if (!keepDialogOpenAfterEscape) return;

    event.preventDefault();
    keepDialogOpenAfterEscape = false;
}

function onSelect(item: string) {
    if (item !== 'Quick Create') activeItem.value = item;
    emit('select', item);
    close();
}

defineExpose({ open });
</script>

<template>
    <aside class="hidden h-full border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:block">
        <DashboardNavigation :active-item="activeItem" @select="onSelect" />
    </aside>

    <dialog
        v-if="!isDesktop"
        ref="navigationDialog"
        class="dashboard-navigation-dialog"
        closedby="any"
        aria-labelledby="dashboard-navigation-title"
        @click="onDialogClick"
        @keydown.capture="onDialogKeydown"
        @cancel="onDialogCancel"
        @close="emit('openChange', false)"
    >
        <div class="dashboard-navigation-dialog__panel">
            <h2 id="dashboard-navigation-title" class="sr-only">Navigation menu</h2>
            <Button
                variant="ghost"
                size="icon"
                class="absolute top-3 right-3"
                aria-label="Close navigation"
                autofocus
                @click="close"
            >
                <XIcon aria-hidden="true" />
            </Button>
            <DashboardNavigation :active-item="activeItem" @select="onSelect" />
        </div>
    </dialog>
</template>

<style>
.dashboard-navigation-dialog {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    width: min(18rem, calc(100vw - 2rem));
    height: 100dvh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    overflow: visible;
    border: 0;
    background: transparent;
    color: inherit;
}

.dashboard-navigation-dialog:modal {
    overscroll-behavior: contain;
}

.dashboard-navigation-dialog::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background: rgb(0 0 0 / 60%);
}

.dashboard-navigation-dialog__panel {
    position: relative;
    width: 100%;
    height: 100%;
    background: var(--sidebar);
    color: var(--sidebar-foreground);
}
</style>
