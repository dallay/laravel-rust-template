<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import WorkspaceShell from './WorkspaceShell.vue';
import { message, post } from '@/lib/workspace-requests';

const props = defineProps<{ workspaces: { id: number; name: string }[]; csrfToken: string }>();
const busy = ref(false);
const error = ref('');
async function restore(id: number) {
    if (busy.value) return;
    busy.value = true;
    error.value = '';
    try {
        const result = await post('/workspaces/' + id + '/actions', { action: 'restore' }, props.csrfToken);
        if (result.next) router.visit(result.next);
    } catch (reason) {
        error.value = message(reason);
    } finally {
        busy.value = false;
    }
}
</script>
<template>
    <WorkspaceShell title="Archived workspaces">
        <p class="text-muted-foreground">An empty workspace can be restored for 30 days.</p>
        <p v-if="error" role="alert" class="text-destructive">{{ error }}</p>
        <p v-if="!workspaces.length">No recoverable workspaces.</p>
        <ul v-else class="divide-y rounded-lg border">
            <li v-for="space in workspaces" :key="space.id" class="flex items-center justify-between gap-3 p-4">
                {{ space.name }}
                <Button type="button" variant="outline" :disabled="busy" @click="restore(space.id)">Restore</Button>
            </li>
        </ul>
    </WorkspaceShell>
</template>
