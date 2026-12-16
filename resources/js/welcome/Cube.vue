<script setup lang="ts">
import { computed } from 'vue';

type Point = [number, number];

interface Props {
    x: number;
    y: number;
    side: number;
    fills: { top: string; front: string; side: string };
    highlight?: string;
}

const props = defineProps<Props>();

const CUBE_DEPTH: Point = [0.45, -0.35];

const faces = computed(() => {
    const half = props.side / 2;
    const [dx, dy] = [CUBE_DEPTH[0] * props.side, CUBE_DEPTH[1] * props.side];
    const left = props.x - half;
    const right = props.x + half;
    const top = props.y - half;
    const bottom = props.y + half;
    const toPoints = (...corners: Point[]) => corners.map(([cx, cy]) => `${cx},${cy}`).join(' ');

    return {
        ridge: toPoints([left, top], [right, top], [right + dx, top + dy]),
        front: toPoints([left, top], [right, top], [right, bottom], [left, bottom]),
        top: toPoints([left, top], [left + dx, top + dy], [right + dx, top + dy], [right, top]),
        side: toPoints([right, top], [right + dx, top + dy], [right + dx, bottom + dy], [right, bottom]),
    };
});
</script>

<template>
    <g>
        <polygon :points="faces.side" :fill="props.fills.side" />
        <polygon :points="faces.top" :fill="props.fills.top" />
        <polygon :points="faces.front" :fill="props.fills.front" />
        <polyline
            v-if="props.highlight"
            :points="faces.ridge"
            fill="none"
            :stroke="props.highlight"
            stroke-opacity="0.5"
            stroke-width="0.75"
            stroke-linejoin="round"
            stroke-linecap="round"
        />
    </g>
</template>
