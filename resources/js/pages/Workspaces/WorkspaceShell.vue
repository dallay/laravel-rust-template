<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';

import { escapeHeadText } from '@/lib/head-text';

defineProps<{ title: string }>();
</script>
<template>
    <Head>
        <title>{{ escapeHeadText(title) }}</title>
    </Head>
    <main class="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
        <nav aria-label="Workspace navigation" class="flex flex-wrap gap-4 text-sm">
            <Link href="/" class="underline underline-offset-4">Dashboard</Link>
            <Link href="/workspaces" class="underline underline-offset-4">Workspaces</Link>
            <Link href="/workspaces/archived" class="underline underline-offset-4">Archived</Link>
            <Link href="/logout" method="post" as="button" class="ml-auto underline underline-offset-4">Sign out</Link>
        </nav>
        <h1 class="text-2xl font-semibold tracking-tight">{{ title }}</h1>
        <slot />
    </main>
</template>
