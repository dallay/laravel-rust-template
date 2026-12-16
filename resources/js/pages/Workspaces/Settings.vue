<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import WorkspaceShell from './WorkspaceShell.vue';
import { message, post } from '@/lib/workspace-requests';

const props = defineProps<{
    workspace: {
        id: number;
        name: string;
        owner: boolean;
        personal: boolean;
        actor: number;
        members: { user_id: number; name: string; role: string }[];
        invitations: { id: number; email: string; state: string; expires_at: number }[];
    };
    csrfToken: string;
}>();
const name = ref(props.workspace.name);
const email = ref('');
const password = ref('');
const link = ref('');
const error = ref('');
const busy = ref(false);
const endpoint = '/workspaces/' + props.workspace.id;
async function submit(path: string, data: Record<string, string | number>, confirm?: string) {
    if (busy.value || (confirm && !window.confirm(confirm))) return;
    error.value = '';
    busy.value = true;
    try {
        const result = await post(endpoint + path, data, props.csrfToken);
        if (result.path) {
            link.value = new URL(result.path, window.location.origin).href;
            email.value = '';
            router.reload();
        }
        if (result.next) router.visit(result.next);
    } catch (reason) {
        error.value = message(reason);
    } finally {
        busy.value = false;
        password.value = '';
    }
}
</script>
<template>
    <WorkspaceShell :title="workspace.name">
        <p v-if="error" role="alert" class="text-destructive">{{ error }}</p>
        <form
            v-if="workspace.owner"
            class="space-y-2 rounded-lg border p-4"
            @submit.prevent="submit('/actions', { action: 'rename', name })"
        >
            <label for="workspace-name" class="block font-medium">Workspace name</label>
            <input
                id="workspace-name"
                v-model="name"
                required
                maxlength="120"
                class="w-full rounded-md border bg-background p-2"
            />
            <Button :disabled="busy">Save name</Button>
        </form>
        <section v-if="workspace.owner" class="space-y-2 rounded-lg border p-4">
            <h2 class="font-medium">Members</h2>
            <ul class="divide-y">
                <li
                    v-for="member in workspace.members"
                    :key="member.user_id"
                    class="flex flex-wrap items-center gap-2 py-2"
                >
                    <span class="mr-auto">{{ member.name }} ({{ member.role }})</span>
                    <template v-if="member.user_id !== workspace.actor">
                        <Button
                            v-if="!workspace.personal"
                            type="button"
                            variant="outline"
                            :disabled="busy"
                            @click="
                                submit(
                                    '/actions',
                                    { action: 'transfer', member_id: member.user_id },
                                    'Transfer ownership to this member?',
                                )
                            "
                            >Transfer ownership</Button
                        >
                        <Button
                            type="button"
                            variant="outline"
                            :disabled="busy"
                            @click="
                                submit(
                                    '/actions',
                                    { action: 'remove', member_id: member.user_id },
                                    'Remove this member?',
                                )
                            "
                            >Remove</Button
                        >
                    </template>
                </li>
            </ul>
        </section>
        <section v-if="workspace.owner && !workspace.personal" class="space-y-3 rounded-lg border p-4">
            <h2 class="font-medium">Invitations</h2>
            <form class="space-y-2" @submit.prevent="submit('/invitations', { email })">
                <label for="invitation-email" class="block">Invite email</label>
                <input
                    id="invitation-email"
                    v-model="email"
                    type="email"
                    required
                    maxlength="254"
                    class="w-full rounded-md border bg-background p-2"
                />
                <Button :disabled="busy">Generate invitation link</Button>
            </form>
            <label v-if="link" class="block"
                >Copy this link now.
                <input :value="link" readonly class="mt-1 w-full rounded-md border bg-background p-2" />
            </label>
            <ul class="divide-y">
                <li
                    v-for="invitation in workspace.invitations"
                    :key="invitation.id"
                    class="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                    {{ invitation.email }} ({{
                        invitation.state === 'pending' && invitation.expires_at * 1000 <= Date.now()
                            ? 'expired'
                            : invitation.state
                    }})
                    <Button
                        v-if="invitation.state === 'pending'"
                        type="button"
                        variant="outline"
                        :disabled="busy"
                        @click="submit('/actions', { action: 'revoke', invitation_id: invitation.id })"
                        >Revoke</Button
                    >
                </li>
            </ul>
        </section>
        <section class="space-y-3 rounded-lg border p-4">
            <h2 class="font-medium">Leave or delete workspace</h2>
            <p class="text-sm text-muted-foreground">
                Transfer ownership before leaving if members remain. An empty workspace is archived for 30 days.
            </p>
            <Button
                type="button"
                variant="outline"
                :disabled="busy"
                @click="submit('/actions', { action: 'leave' }, 'Leave this workspace?')"
                >Leave workspace</Button
            >
            <form
                v-if="workspace.owner && workspace.members.length === 1"
                class="space-y-2"
                @submit.prevent="
                    submit(
                        '/actions',
                        { action: 'delete', password },
                        'Permanently delete this workspace? This cannot be undone.',
                    )
                "
            >
                <label for="delete-confirmation" class="block">Password confirmation</label>
                <input
                    id="delete-confirmation"
                    v-model="password"
                    type="password"
                    autocomplete="current-password"
                    required
                    class="w-full rounded-md border bg-background p-2"
                />
                <Button variant="destructive" :disabled="busy">Permanently delete workspace</Button>
            </form>
        </section>
    </WorkspaceShell>
</template>
