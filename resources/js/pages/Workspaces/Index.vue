<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import WorkspaceShell from './WorkspaceShell.vue';
import { message, post } from '@/lib/workspace-requests';

const props = defineProps<{
    workspaces: { id: number; name: string; role: string }[];
    selected?: number;
    csrfToken: string;
}>();
const name = ref('');
const token = ref('');
const error = ref('');
const busy = ref(false);

function inviteCode(value: string): string {
    const cleaned = value.trim();
    const fragment = cleaned.split('#').pop() || '';
    return new URLSearchParams(fragment).get('invite') || fragment;
}

async function submit(url: string, data: Record<string, string | number>) {
    if (busy.value) return;
    busy.value = true;
    error.value = '';
    try {
        const result = await post(url, data, props.csrfToken);
        if (result.next) router.visit(result.next);
    } catch (reason) {
        error.value = message(reason);
    } finally {
        busy.value = false;
    }
}
</script>
<template>
    <WorkspaceShell title="Workspaces">
        <p v-if="error" role="alert" class="text-destructive">{{ error }}</p>
        <p v-if="!workspaces.length" class="text-muted-foreground">You do not belong to an active workspace.</p>
        <ul v-else class="divide-y rounded-lg border">
            <li
                v-for="space in workspaces"
                :key="space.id"
                class="flex flex-wrap items-center justify-between gap-3 p-4"
            >
                <span>{{ space.name }} <small class="text-muted-foreground">{{ space.role }}</small></span>
                <Button
                    type="button"
                    variant="outline"
                    :disabled="busy"
                    @click="submit('/workspaces/' + space.id + '/select', {})"
                >
                    {{ selected === space.id ? 'Open current workspace' : 'Switch to this workspace' }}
                </Button>
            </li>
        </ul>
        <form class="space-y-2 rounded-lg border p-4" @submit.prevent="submit('/workspaces', { name })">
            <label for="new-workspace" class="block font-medium">New workspace name</label>
            <input
                id="new-workspace"
                v-model="name"
                required
                maxlength="120"
                class="w-full rounded-md border bg-background p-2"
            />
            <Button :disabled="busy">Create workspace</Button>
        </form>
        <form
            class="space-y-2 rounded-lg border p-4"
            @submit.prevent="submit('/workspaces/invitations/accept', { token: inviteCode(token) })"
        >
            <label for="invite-link" class="block font-medium">Invitation link or code</label>
            <input
                id="invite-link"
                v-model="token"
                autocomplete="off"
                required
                class="w-full rounded-md border bg-background p-2"
            />
            <Button :disabled="busy" variant="outline">Accept invitation</Button>
        </form>
    </WorkspaceShell>
</template>
