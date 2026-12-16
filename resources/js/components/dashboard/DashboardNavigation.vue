<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3';
import {
    Building2Icon,
    CircleUserRoundIcon,
    EllipsisVerticalIcon,
    LayoutDashboardIcon,
    LogOutIcon,
    Settings2Icon,
    UsersRoundIcon,
} from '@lucide/vue';
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuRoot as DropdownMenu, DropdownMenuTrigger } from 'reka-ui';
import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import { message, post } from '@/lib/workspace-requests';

defineProps<{ activeItem: string }>();
const emit = defineEmits<{ select: [item: string] }>();
type Workspace = { id: number; name: string };
const page = usePage<{
    activeWorkspace?: Workspace;
    workspaces?: Workspace[];
    accountName?: string;
    csrfToken?: string;
}>();
const switching = ref(false);
const error = ref('');

async function switchWorkspace(id: number) {
    if (switching.value || !page.props.csrfToken) return;
    switching.value = true;
    error.value = '';
    try {
        await post('/workspaces/' + id + '/select', {}, page.props.csrfToken);
        emit('select', 'Overview');
        router.visit('/');
    } catch (reason) {
        error.value = message(reason);
    } finally {
        switching.value = false;
    }
}
</script>

<template>
    <div class="flex h-full flex-col gap-3 p-4">
        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <Button variant="outline" class="min-w-0 justify-start" aria-label="Switch workspace">
                    <Building2Icon aria-hidden="true" />
                    <span class="truncate">{{ page.props.activeWorkspace?.name ?? 'Workspaces' }}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" class="z-50 min-w-48 rounded-md border bg-popover p-1 shadow-lg">
                <DropdownMenuItem
                    v-for="space in page.props.workspaces ?? []"
                    :key="space.id"
                    :disabled="switching"
                    class="block w-full truncate rounded px-2 py-1.5 text-left text-sm data-[highlighted]:bg-accent"
                    :aria-current="space.id === page.props.activeWorkspace?.id ? 'true' : undefined"
                    @select="switchWorkspace(space.id)"
                >
                    {{ space.name }}
                </DropdownMenuItem>
                <DropdownMenuItem as-child>
                    <Link href="/workspaces" class="block rounded px-2 py-1.5 text-sm data-[highlighted]:bg-accent"
                        >Manage workspaces</Link
                    >
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>

        <nav aria-label="Primary navigation" class="flex flex-col gap-1">
            <Button as-child variant="secondary" class="justify-start">
                <Link href="/" aria-current="page"><LayoutDashboardIcon aria-hidden="true" /> Overview</Link>
            </Button>
            <Button as-child variant="ghost" class="justify-start">
                <Link href="/workspaces"><UsersRoundIcon aria-hidden="true" /> Workspaces</Link>
            </Button>
        </nav>

        <div class="mt-auto">
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <Button
                        variant="ghost"
                        class="h-auto min-h-12 w-full justify-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-sidebar-accent data-[state=open]:bg-sidebar-accent"
                        aria-label="Open account menu"
                    >
                        <CircleUserRoundIcon class="size-8 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span class="min-w-0 flex-1 truncate">{{ page.props.accountName }}</span>
                        <EllipsisVerticalIcon aria-hidden="true" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    side="right"
                    align="end"
                    fallback-axis-side-direction="start"
                    :side-offset="8"
                    class="z-50 min-w-48 rounded-md border bg-popover p-1 shadow-lg"
                >
                    <DropdownMenuItem v-if="page.props.activeWorkspace" as-child>
                        <Link
                            :href="'/workspaces/' + page.props.activeWorkspace.id"
                            class="flex items-center gap-2 rounded px-2 py-1.5 text-sm data-[highlighted]:bg-accent"
                        >
                            <Settings2Icon class="size-4" aria-hidden="true" />
                            Workspace settings
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        class="flex items-center gap-2 rounded px-2 py-1.5 text-sm data-[highlighted]:bg-accent"
                        @select="router.post('/logout')"
                    >
                        <LogOutIcon aria-hidden="true" /> Sign out
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </div>
</template>
