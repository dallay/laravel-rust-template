<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ref } from 'vue';
import { PanelLeftIcon, TrendingDownIcon, TrendingUpIcon } from '@lucide/vue';
import DashboardChart from '@/components/dashboard/DashboardChart.vue';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar.vue';
import DashboardTable from '@/components/dashboard/DashboardTable.vue';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const sidebar = ref<{ open: () => void } | null>(null);
const table = ref<{ addSection: () => Promise<void> } | null>(null);
const mobileNavigationOpen = ref(false);

const metrics = [
    {
        title: 'Total Revenue',
        value: '$1,250.00',
        change: '+12.5%',
        detail: 'Trending up this month',
        note: 'Visitors for the last 6 months',
        direction: 'up',
    },
    {
        title: 'New Customers',
        value: '1,234',
        change: '-20%',
        detail: 'Down 20% this period',
        note: 'Acquisition needs attention',
        direction: 'down',
    },
    {
        title: 'Active Accounts',
        value: '45,678',
        change: '+12.5%',
        detail: 'Strong user retention',
        note: 'Engagement exceed targets',
        direction: 'up',
    },
    {
        title: 'Growth Rate',
        value: '4.5%',
        change: '+4.5%',
        detail: 'Steady performance increase',
        note: 'Meets growth projections',
        direction: 'up',
    },
];

function openNavigation() {
    sidebar.value?.open();
}

async function selectNavigationItem(item: string) {
    if (item === 'Quick Create') {
        await table.value?.addSection();
        document.getElementById('document-table')?.scrollIntoView({ block: 'start' });
        return;
    }
}
</script>

<template>
    <Head title="Documents | Acme Inc." />

    <div class="min-h-dvh bg-background text-foreground lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <DashboardSidebar ref="sidebar" @select="selectNavigationItem" @open-change="mobileNavigationOpen = $event" />

        <div class="min-h-0 min-w-0 lg:flex lg:flex-col">
            <header class="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border px-4 sm:px-6">
                <div class="flex min-w-0 items-center gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        class="shrink-0 lg:hidden"
                        aria-label="Open navigation"
                        :aria-expanded="mobileNavigationOpen"
                        @click="openNavigation"
                    >
                        <PanelLeftIcon aria-hidden="true" />
                    </Button>
                    <PanelLeftIcon class="hidden size-4 shrink-0 text-muted-foreground lg:block" aria-hidden="true" />
                    <span class="hidden h-5 w-px bg-border lg:block" aria-hidden="true"></span>
                    <span class="truncate text-sm font-medium">Documents</span>
                </div>

                <a
                    href="https://github.com/unovue/shadcn-vue"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-sm hover:underline"
                >
                    GitHub
                </a>
            </header>

            <main
                id="dashboard-content"
                class="@container/main flex min-w-0 w-full flex-col gap-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto"
            >
                <div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                    <section
                        aria-label="Analytics overview"
                        class="grid min-w-0 grid-cols-1 gap-4 px-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 lg:px-6"
                    >
                        <Card
                            v-for="metric in metrics"
                            :key="metric.title"
                            class="h-[12.5rem] min-w-0 justify-between gap-0 bg-gradient-to-t from-primary/5 to-card pt-1.5"
                        >
                            <CardHeader class="px-4 pt-4 pb-0">
                                <CardDescription>{{ metric.title }}</CardDescription>
                                <CardTitle class="mt-1 text-3xl font-semibold tabular-nums">
                                    {{ metric.value }}
                                </CardTitle>
                                <CardAction>
                                    <span
                                        class="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium"
                                    >
                                        <TrendingDownIcon
                                            v-if="metric.direction === 'down'"
                                            class="size-3"
                                            aria-hidden="true"
                                        />
                                        <TrendingUpIcon v-else class="size-3" aria-hidden="true" />
                                        {{ metric.change }}
                                    </span>
                                </CardAction>
                            </CardHeader>
                            <CardFooter
                                class="mt-auto flex-col items-start gap-1.5 border-0 bg-transparent px-4 pt-3 pb-11 text-sm"
                            >
                                <div class="flex w-full items-start justify-between gap-2 font-medium">
                                    <span class="min-w-0 flex-1">{{ metric.detail }}</span>
                                    <TrendingDownIcon
                                        v-if="metric.direction === 'down'"
                                        class="mt-0.5 size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <TrendingUpIcon v-else class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                </div>
                                <div class="text-muted-foreground">{{ metric.note }}</div>
                            </CardFooter>
                        </Card>
                    </section>

                    <div class="px-4 lg:px-6">
                        <DashboardChart />
                    </div>
                    <div class="px-4 lg:px-6">
                        <DashboardTable ref="table" />
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
