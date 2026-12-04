<script setup lang="ts">
withDefaults(
	defineProps<{
		variant?: 'solid' | 'outline' | 'ghost';
		size?: 'small' | 'medium' | 'large';
		href?: string;
		target?: string;
	}>(),
	{ variant: 'solid', size: 'medium' },
);
</script>

<template>
	<component
		:is="href ? 'a' : 'button'"
		:href="href"
		:target="target"
		:rel="target === '_blank' ? 'noopener' : undefined"
		:type="href ? undefined : 'button'"
		:class="['ui-button', `ui-button--${variant}`, `ui-button--${size}`]"
	>
		<slot />
	</component>
</template>

<style>
.ui-button {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--spacing--3xs);
	border: 1px solid transparent;
	border-radius: var(--radius--full);
	font: inherit;
	font-weight: var(--font-weight--medium);
	text-decoration: none;
	white-space: nowrap;
	cursor: pointer;
	transition:
		background var(--duration--snappy) ease,
		color var(--duration--snappy) ease,
		border-color var(--duration--snappy) ease;
}
.ui-button--small {
	height: 28px;
	padding: 0 var(--spacing--xs);
	font-size: var(--font-size--xs);
}
.ui-button--medium {
	height: 34px;
	padding: 0 var(--spacing--sm);
	font-size: var(--font-size--sm);
}
.ui-button--large {
	height: 40px;
	padding: 0 var(--spacing--md);
	font-size: var(--font-size--sm);
}
.ui-button--solid {
	background: var(--text-color);
	color: var(--background--surface);
}
.ui-button--solid:hover {
	opacity: 0.88;
}
.ui-button--outline {
	background: transparent;
	color: var(--text-color);
	border-color: var(--border-color);
}
.ui-button--outline:hover {
	border-color: var(--text-color);
}
.ui-button--ghost {
	background: transparent;
	color: var(--text-color);
}
.ui-button--ghost:hover {
	background: rgba(255, 255, 255, 0.08);
}
.ui-button:focus-visible {
	outline: 2px solid var(--text-color);
	outline-offset: 2px;
}
</style>
