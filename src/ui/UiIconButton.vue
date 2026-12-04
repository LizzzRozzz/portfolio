<script setup lang="ts">
import UiIcon from './UiIcon.vue';

withDefaults(
	defineProps<{ icon: string; variant?: 'solid' | 'outline' | 'ghost'; size?: 'small' | 'medium' | 'large' }>(),
	{ variant: 'ghost', size: 'medium' },
);
</script>

<template>
	<button type="button" :class="['ui-icon-button', `ui-button--${variant}`, `ui-icon-button--${size}`]">
		<UiIcon :icon="icon" :size="size === 'large' ? 'large' : 'medium'" />
	</button>
</template>

<style>
.ui-icon-button {
	display: inline-grid;
	place-items: center;
	padding: 0;
	border: 1px solid transparent;
	border-radius: var(--radius--full);
	cursor: pointer;
}
.ui-icon-button.ui-button--outline {
	border-color: var(--border-color);
	background: transparent;
	color: var(--text-color);
}
.ui-icon-button.ui-button--solid {
	background: var(--text-color);
	color: var(--background--surface);
}
.ui-icon-button.ui-button--ghost {
	background: transparent;
	color: inherit;
}
.ui-icon-button:hover {
	background: rgba(255, 255, 255, 0.1);
}
.ui-icon-button--small {
	width: 24px;
	height: 24px;
}
.ui-icon-button--medium {
	width: 32px;
	height: 32px;
}
.ui-icon-button--large {
	width: 40px;
	height: 40px;
}
</style>
