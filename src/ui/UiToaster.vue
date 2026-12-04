<script setup lang="ts">
import { toasts } from './useToast';
</script>

<template>
	<div class="ui-toaster" aria-live="polite">
		<TransitionGroup name="ui-toast">
			<div v-for="t in toasts" :key="t.id" class="ui-toast">
				<strong>{{ t.title }}</strong>
				<span v-if="t.message">{{ t.message }}</span>
			</div>
		</TransitionGroup>
	</div>
</template>

<style>
.ui-toaster {
	position: fixed;
	right: var(--spacing--lg);
	bottom: var(--spacing--lg);
	z-index: 100;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--2xs);
}
.ui-toast {
	display: flex;
	flex-direction: column;
	gap: 2px;
	padding: var(--spacing--xs) var(--spacing--sm);
	border-radius: var(--radius--lg);
	background: #f5f5f4;
	color: #0b0b0c;
	font-size: var(--font-size--sm);
	box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}
.ui-toast-enter-active,
.ui-toast-leave-active {
	transition: all 250ms ease;
}
.ui-toast-enter-from,
.ui-toast-leave-to {
	opacity: 0;
	transform: translateY(8px);
}
</style>
