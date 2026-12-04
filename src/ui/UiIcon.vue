<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{ icon: string; size?: 'small' | 'medium' | 'large' | 'xlarge' }>(), {
	size: 'medium',
});

const paths: Record<string, string> = {
	copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
	menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
	x: '<path d="M18 6 6 18M6 6l12 12"/>',
	'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
	'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
	quote:
		'<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
	check: '<path d="M20 6 9 17l-5-5"/>',
};
const px = computed(() => ({ small: 14, medium: 16, large: 20, xlarge: 32 })[props.size]);
</script>

<template>
	<svg
		:width="px"
		:height="px"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		v-html="paths[icon] ?? ''"
	/>
</template>
