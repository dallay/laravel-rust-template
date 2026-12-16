<script setup lang="ts">
import { useId, type CSSProperties } from 'vue';
import Cube from './Cube.vue';

type Point = [number, number];

interface Atom {
    isBack: boolean;
    column: number;
    row: number;
    x: number;
    y: number;
    wave: number;
}

interface OxygenAtom {
    column: number;
    x: number;
    y: number;
    from: Point;
    wave: number;
}

const GRAYS = [
    '#111110',
    '#191918',
    '#222221',
    '#2a2a28',
    '#31312e',
    '#3b3a37',
    '#494844',
    '#62605b',
    '#6f6d66',
    '#7c7b74',
    '#b5b3ad',
    '#eeeeec',
] as const;

const WIDTH = 400;
const HEIGHT = 216;
const OXYGEN = { top: GRAYS[11], front: GRAYS[10], side: GRAYS[8] };
const LATTICE = { left: 71, top: 72, step: 48, rowStep: 44, columns: 6, rows: 3 };
const LATTICE_DEPTH: Point = [18, -14];
const SPREAD_MS = 110;

const ATOMS: Atom[] = [true, false].flatMap((isBack) =>
    Array.from({ length: LATTICE.columns * LATTICE.rows }, (_, index) => {
        const column = index % LATTICE.columns;
        const row = Math.floor(index / LATTICE.columns);
        const [dx, dy] = isBack ? LATTICE_DEPTH : [0, 0];

        return {
            isBack,
            column,
            row,
            x: LATTICE.left + column * LATTICE.step + dx,
            y: LATTICE.top + row * LATTICE.rowStep + dy,
            wave: column + row + (isBack ? 1 : 0),
        };
    }),
);

const BONDS = ATOMS.flatMap((atom) => {
    const neighbours = ATOMS.filter(
        (other) =>
            other.isBack === atom.isBack &&
            ((other.column === atom.column + 1 && other.row === atom.row) ||
                (other.row === atom.row + 1 && other.column === atom.column)),
    );
    const behind = atom.isBack
        ? []
        : ATOMS.filter((other) => other.isBack && other.column === atom.column && other.row === atom.row);

    return [...neighbours, ...behind].map((other) => ({ from: atom, to: other }));
});

const OXYGEN_ATOMS: OxygenAtom[] = Array.from({ length: (LATTICE.columns - 1) * (LATTICE.rows - 1) }, (_, index) => {
    const column = index % (LATTICE.columns - 1);
    const row = Math.floor(index / (LATTICE.columns - 1));
    const x = LATTICE.left + (column + 0.5) * LATTICE.step;
    const y = LATTICE.top + (row + 0.5) * LATTICE.rowStep;

    return {
        column,
        x,
        y,
        from: [x < WIDTH / 2 ? -140 : 140, row === 0 ? -60 : 60] as Point,
        wave: column + row,
    };
});

const id = useId();
const grain = `${id}-face-grain`;
const noise = `${id}-noise`;
const ironGradient = `${id}-iron`;
const oxideGradient = `${id}-oxide`;

const oxidationStyle = (wave: number): CSSProperties => ({
    transitionDelay: `${wave * SPREAD_MS + 250}ms`,
});

const oxygenStyle = (atom: OxygenAtom): CSSProperties =>
    ({
        '--from-x': `${atom.from[0]}px`,
        '--from-y': `${atom.from[1]}px`,
        transitionDelay: `${atom.wave * SPREAD_MS}ms`,
    }) as CSSProperties;
</script>

<template>
    <div class="absolute inset-0 bg-[#232321]">
        <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_52%_46%,rgba(255,255,248,0.08)_0%,rgba(0,0,0,0.28)_100%)]"
        />
        <svg
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 z-10 overflow-hidden mix-blend-overlay"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            style="opacity: 0.75"
        >
            <defs>
                <filter :id="noise">
                    <feTurbulence type="turbulence" baseFrequency="1" numOctaves="1" stitchTiles="stitch" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.8 0" />
                </filter>
            </defs>
            <rect width="100%" height="100%" :filter="`url(#${noise})`" />
        </svg>
        <svg
            aria-hidden="true"
            :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
            preserveAspectRatio="xMidYMid meet"
            class="absolute inset-0 size-full overflow-visible"
        >
            <defs>
                <filter :id="grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.9"
                        numOctaves="2"
                        stitchTiles="stitch"
                        result="turbulence"
                    />
                    <feColorMatrix
                        in="turbulence"
                        type="matrix"
                        values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"
                        result="noise"
                    />
                    <feComposite
                        in="SourceGraphic"
                        in2="noise"
                        operator="arithmetic"
                        k1="0"
                        k2="1"
                        k3="0.6"
                        k4="-0.3"
                        result="speckled"
                    />
                    <feComposite in="speckled" in2="SourceGraphic" operator="in" />
                </filter>
                <linearGradient :id="ironGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" :stop-color="GRAYS[8]" />
                    <stop offset="1" :stop-color="GRAYS[4]" />
                </linearGradient>
                <linearGradient :id="oxideGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" :stop-color="GRAYS[4]" />
                    <stop offset="1" :stop-color="GRAYS[1]" />
                </linearGradient>
            </defs>
            <g>
                <line
                    v-for="(bond, index) in BONDS"
                    :key="index"
                    :x1="bond.from.x"
                    :y1="bond.from.y"
                    :x2="bond.to.x"
                    :y2="bond.to.y"
                    :stroke="bond.from.isBack ? GRAYS[4] : GRAYS[6]"
                    stroke-width="1.25"
                />
                <g v-for="(atom, index) in ATOMS" :key="index" :opacity="atom.isBack ? 0.55 : 1">
                    <g :filter="`url(#${grain})`">
                        <Cube
                            :x="atom.x"
                            :y="atom.y"
                            :side="atom.isBack ? 14 : 18"
                            :fills="{ top: GRAYS[9], front: `url(#${ironGradient})`, side: GRAYS[2] }"
                            :highlight="GRAYS[11]"
                        />
                    </g>
                    <g
                        :style="oxidationStyle(atom.wave)"
                        class="origin-center scale-90 opacity-0 transition-[opacity,scale] duration-500 ease-out [transform-box:fill-box] group-hover:scale-110 group-hover:opacity-100 motion-reduce:transition-none"
                    >
                        <Cube
                            :x="atom.x"
                            :y="atom.y"
                            :side="atom.isBack ? 14 : 18"
                            :fills="{ top: GRAYS[5], front: `url(#${oxideGradient})`, side: GRAYS[0] }"
                        />
                    </g>
                </g>
                <g
                    v-for="(atom, index) in OXYGEN_ATOMS"
                    :key="index"
                    :style="oxygenStyle(atom)"
                    class="translate-x-(--from-x) translate-y-(--from-y) opacity-0 transition-[translate,opacity] duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
                >
                    <Cube :x="atom.x" :y="atom.y" :side="7" :fills="OXYGEN" />
                </g>
            </g>
        </svg>
    </div>
</template>
