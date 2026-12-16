<script setup lang="ts">
import { ref, type Component } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import {
    ActivityIcon,
    BellIcon,
    BookOpenIcon,
    BriefcaseBusinessIcon,
    CircleDotIcon,
    CirclePlusIcon,
    CircleUserRoundIcon,
    CreditCardIcon,
    EllipsisVerticalIcon,
    FileTextIcon,
    LayoutDashboardIcon,
    LifeBuoyIcon,
    LogOutIcon,
    MailIcon,
    MoreHorizontalIcon,
    SearchIcon,
    Settings2Icon,
    UsersRoundIcon,
} from '@lucide/vue';
import {
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRoot as DropdownMenu,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from 'reka-ui';
import { message, post } from '@/lib/workspace-requests';
import { Button } from '@/components/ui/button';

const props = defineProps<{
    activeItem: string;
}>();

type Workspace = { id: number; name: string };
const page = usePage<{
    activeWorkspace?: Workspace;
    workspaces?: Workspace[];
    accountName?: string;
    csrfToken?: string;
}>();

const emit = defineEmits<{
    select: [item: string];
}>();

const primaryItems: { label: string; icon: Component }[] = [
    { label: 'Dashboard', icon: LayoutDashboardIcon },
    { label: 'Lifecycle', icon: ActivityIcon },
    { label: 'Analytics', icon: ActivityIcon },
    { label: 'Projects', icon: BriefcaseBusinessIcon },
    { label: 'Team', icon: UsersRoundIcon },
];

const documentItems: { label: string; icon: Component }[] = [
    { label: 'Data Library', icon: BookOpenIcon },
    { label: 'Reports', icon: FileTextIcon },
    { label: 'Word Assistant', icon: BookOpenIcon },
    { label: 'More', icon: MoreHorizontalIcon },
];

const switching = ref(false);
const switchError = ref('');

async function switchWorkspace(id: number) {
    if (switching.value || !page.props.csrfToken) return;
    switching.value = true;
    switchError.value = '';
    try {
        await post('/workspaces/' + id + '/select', {}, page.props.csrfToken);
        router.visit('/');
    } catch (error) {
        switchError.value = message(error);
    } finally {
        switching.value = false;
    }
}

function selectItem(item: string) {
    emit('select', item);
}
</script>

<template>
    <div class="flex h-full flex-col px-4 pt-4 pb-0">
        <a href="/" class="mb-3 flex h-9 items-center gap-2 rounded-md px-2 font-semibold tracking-tight">
            <CircleDotIcon class="size-5" aria-hidden="true" />
            <span class="truncate">{{ page.props.activeWorkspace?.name ?? 'Dashboard' }}</span>
        </a>

        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <Button variant="outline" class="mb-2 justify-start" aria-label="Switch workspace">
                    <UsersRoundIcon aria-hidden="true" />
                    Switch workspace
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

        <p v-if="switchError" role="alert" class="mb-2 text-sm text-destructive">{{ switchError }}</p>

        <div class="mb-2 flex gap-2">
            <Button
                class="h-11 min-w-0 flex-1 justify-start gap-2 rounded-lg bg-emerald-500 px-3 text-primary-foreground hover:bg-emerald-400 lg:h-8"
                size="sm"
                @click="selectItem('Quick Create')"
            >
                <CirclePlusIcon data-icon="inline-start" aria-hidden="true" />
                Quick Create
            </Button>
            <Button
                variant="outline"
                size="icon-sm"
                class="size-8 shrink-0"
                aria-label="Open inbox"
                @click="selectItem('Inbox')"
            >
                <MailIcon aria-hidden="true" />
            </Button>
        </div>

        <nav aria-label="Primary navigation" class="flex flex-col gap-1">
            <Button
                v-for="item in primaryItems"
                :key="item.label"
                :variant="props.activeItem === item.label ? 'secondary' : 'ghost'"
                size="sm"
                class="min-h-11 justify-start gap-3 px-3 lg:h-8 lg:min-h-8"
                :aria-current="props.activeItem === item.label ? 'page' : undefined"
                @click="selectItem(item.label)"
            >
                <component :is="item.icon" data-icon="inline-start" aria-hidden="true" />
                {{ item.label }}
            </Button>
        </nav>

        <div class="mt-6 flex items-center justify-between px-3 text-xs font-medium text-muted-foreground">
            <span>Documents</span>
            <Button variant="ghost" size="icon-xs" aria-label="More document options" @click="selectItem('More')">
                <MoreHorizontalIcon aria-hidden="true" />
            </Button>
        </div>

        <nav aria-label="Document navigation" class="mt-1 flex flex-col gap-1">
            <Button
                v-for="item in documentItems"
                :key="item.label"
                :variant="props.activeItem === item.label ? 'secondary' : 'ghost'"
                size="sm"
                class="min-h-11 justify-start gap-3 px-3 lg:h-8 lg:min-h-8"
                :aria-current="props.activeItem === item.label ? 'page' : undefined"
                @click="selectItem(item.label)"
            >
                <component :is="item.icon" data-icon="inline-start" aria-hidden="true" />
                {{ item.label }}
            </Button>
        </nav>

        <div class="mt-auto flex flex-col gap-1">
            <Button
                variant="ghost"
                size="sm"
                class="min-h-11 justify-start gap-3 px-3 lg:min-h-9"
                @click="selectItem('Settings')"
            >
                <Settings2Icon data-icon="inline-start" aria-hidden="true" />
                Settings
            </Button>
            <Button
                variant="ghost"
                size="sm"
                class="min-h-11 justify-start gap-3 px-3 lg:min-h-9"
                @click="selectItem('Get Help')"
            >
                <LifeBuoyIcon data-icon="inline-start" aria-hidden="true" />
                Get Help
            </Button>
            <Button
                variant="ghost"
                size="sm"
                class="min-h-11 justify-start gap-3 px-3 lg:min-h-9"
                @click="selectItem('Search')"
            >
                <SearchIcon data-icon="inline-start" aria-hidden="true" />
                Search
            </Button>

            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <Button
                        variant="ghost"
                        size="sm"
                        class="h-auto min-h-12 w-full justify-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-sidebar-accent data-[state=open]:bg-sidebar-accent"
                        aria-label="Open account menu"
                    >
                        <CircleUserRoundIcon class="size-8 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <div class="min-w-0 flex-1">
                            <p class="truncate text-sm font-medium">{{ page.props.accountName }}</p>
                            <p class="truncate text-xs text-muted-foreground">Signed in</p>
                        </div>
                        <EllipsisVerticalIcon class="size-4 shrink-0" aria-hidden="true" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    side="right"
                    align="end"
                    fallback-axis-side-direction="start"
                    :side-offset="8"
                    class="z-50 w-64 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
                >
                    <DropdownMenuGroup>
                        <DropdownMenuLabel class="flex items-center gap-3 px-2 py-2 font-normal">
                            <CircleUserRoundIcon class="size-8 shrink-0 text-muted-foreground" aria-hidden="true" />
                            <div class="min-w-0">
                                <p class="truncate text-sm font-medium">{{ page.props.accountName }}</p>
                                <p class="truncate text-xs text-muted-foreground">Signed in</p>
                            </div>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator class="my-1 h-px bg-border" />
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            class="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                            @select="selectItem('Account')"
                        >
                            <CircleUserRoundIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            Account
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            class="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                            @select="selectItem('Billing')"
                        >
                            <CreditCardIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            Billing
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            class="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                            @select="selectItem('Notifications')"
                        >
                            <BellIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            Notifications
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator class="my-1 h-px bg-border" />
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            class="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                            @select="router.post('/logout')"
                        >
                            <LogOutIcon class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </div>
</template>
