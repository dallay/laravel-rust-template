<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { PanelLeftIcon } from '@lucide/vue';
import { ref } from 'vue';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar.vue';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const props = defineProps<{
    activeWorkspace: { id: number; name: string; role: string };
    overview: {
        memberCount: number;
        pendingInvites: number | null;
        recentActivity: { eventId: number; action: string; occurredAt: number }[];
    };
}>();

const sidebar = ref<{ open: () => void } | null>(null);
const mobileNavigationOpen = ref(false);

const actions: Record<string, string> = {
    created: 'Workspace created',
    renamed: 'Workspace renamed',
    member_removed: 'Member removed',
    ownership_transferred: 'Ownership transferred',
    member_left: 'Member left the workspace',
    archived: 'Workspace archived',
    recovered: 'Workspace restored',
    invitation_issued: 'Invitation created',
    invitation_accepted: 'Invitation accepted',
    invitation_revoked: 'Invitation revoked',
    account_registered: 'Personal workspace provisioned',
};

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });
function formatActivityTime(timestamp: number) {
    return dateFormat.format(new Date(timestamp * 1000));
}
function workspaceUrl() {
    return '/workspaces/' + props.activeWorkspace.id;
}
</script>

<template>
    <Head>
        <title>Workspace overview</title>
    </Head>
    <div class="min-h-dvh bg-background text-foreground lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <DashboardSidebar ref="sidebar" @open-change="mobileNavigationOpen = $event" />
        <div class="min-h-0 min-w-0 lg:flex lg:flex-col">
            <header class="flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
                <Button
                    variant="ghost"
                    size="icon"
                    class="shrink-0 lg:hidden"
                    aria-label="Open navigation"
                    :aria-expanded="mobileNavigationOpen"
                    @click="sidebar?.open()"
                >
                    <PanelLeftIcon aria-hidden="true" />
                </Button>
                <span class="truncate text-sm font-medium">Workspace overview</span>
            </header>
            <main id="dashboard-content" class="min-w-0 space-y-6 p-4 sm:p-6 lg:overflow-y-auto">
                <div class="flex flex-wrap items-start justify-between gap-4">
                    <div class="min-w-0 space-y-1">
                        <p class="text-sm text-muted-foreground">Current workspace</p>
                        <h1 class="text-2xl font-semibold break-words">{{ activeWorkspace.name }}</h1>
                        <p class="text-sm text-muted-foreground">Role: {{ activeWorkspace.role }}</p>
                    </div>
                    <Button as-child variant="outline">
                        <Link :href="workspaceUrl()">Workspace settings</Link>
                    </Button>
                </div>

                <section aria-label="Workspace metrics" class="grid gap-3 sm:grid-cols-2">
                    <Card class="gap-1">
                        <CardHeader>
                            <CardTitle>Members</CardTitle>
                            <CardDescription>People with access to this workspace</CardDescription>
                        </CardHeader>
                        <CardContent class="text-3xl font-semibold tabular-nums">{{
                            overview.memberCount
                        }}</CardContent>
                    </Card>
                    <Card v-if="overview.pendingInvites !== null" class="gap-1">
                        <CardHeader>
                            <CardTitle>Open invitations</CardTitle>
                            <CardDescription>Invitations that have not expired or been accepted</CardDescription>
                        </CardHeader>
                        <CardContent class="text-3xl font-semibold tabular-nums">{{
                            overview.pendingInvites
                        }}</CardContent>
                    </Card>
                </section>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent activity</CardTitle>
                        <CardDescription>Events from this workspace only</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p v-if="!overview.recentActivity.length" class="text-sm text-muted-foreground">
                            No activity yet. New changes appear when events are processed.
                        </p>
                        <ul v-else class="divide-y">
                            <li
                                v-for="event in overview.recentActivity"
                                :key="event.eventId"
                                class="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm"
                            >
                                <span>{{ actions[event.action] ?? 'Workspace activity' }}</span>
                                <time
                                    class="text-muted-foreground"
                                    :datetime="new Date(event.occurredAt * 1000).toISOString()"
                                    >{{ formatActivityTime(event.occurredAt) }}</time
                                >
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </main>
        </div>
    </div>
</template>
