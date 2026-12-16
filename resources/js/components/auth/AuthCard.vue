<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

defineProps<{ title: string; description: string; status?: string }>();
</script>

<template>
    <Head :title="title" />
    <main class="flex min-h-svh items-center justify-center bg-muted/40 p-4 sm:p-8">
        <Card class="w-full max-w-sm">
            <CardHeader>
                <CardTitle>
                    <h1 class="text-xl">{{ title }}</h1>
                </CardTitle>
                <CardDescription>{{ description }}</CardDescription>
            </CardHeader>
            <CardContent>
                <p v-if="status" role="status" class="mb-4 text-sm text-muted-foreground">{{ status }}</p>
                <slot />
            </CardContent>
        </Card>
    </main>
</template>
