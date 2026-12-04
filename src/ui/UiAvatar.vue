<script setup lang="ts">
defineProps<{ firstName?: string; lastName?: string; size?: string }>();
</script>

<template>
	<span class="ui-avatar" aria-hidden="true">{{ (firstName?.[0] ?? '') + (lastName?.[0] ?? '') }}</span>
</template>

<style>
.ui-avatar {
	display: inline-grid;
	place-items: center;
	width: 40px;
	height: 40px;
	border-radius: var(--radius--full);
	background: linear-gradient(135deg, #8b5cf6, #3b82f6);
	color: white;
	font-size: var(--font-size--sm);
	font-weight: var(--font-weight--bold);
	text-transform: uppercase;
}
</style>
