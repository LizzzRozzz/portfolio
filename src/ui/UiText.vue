<script setup lang="ts">
withDefaults(
	defineProps<{ tag?: string; size?: 'small' | 'medium' | 'large'; bold?: boolean; color?: string }>(),
	{ tag: 'span', size: 'medium' },
);
</script>

<template>
	<component
		:is="tag"
		:class="['ui-text', `ui-text--${size}`, bold && 'ui-text--bold', color === 'text-light' && 'ui-text--light']"
	>
		<slot />
	</component>
</template>

<style>
.ui-text {
	margin: 0;
	line-height: 1.6;
}
.ui-text--small {
	font-size: var(--font-size--xs);
}
.ui-text--medium {
	font-size: var(--font-size--md);
}
.ui-text--large {
	font-size: var(--font-size--lg);
}
.ui-text--bold {
	font-weight: var(--font-weight--bold);
}
.ui-text--light {
	color: var(--text-color--subtler);
}
</style>
