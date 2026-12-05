<script setup lang="ts">
// "À propos": one paragraph about Elise, with her photo and LinkedIn, shown before "regard.".
import { UiButton } from '@/ui';
import { t } from './portfolio.i18n';

export type PortfolioAbout = { text: string };

defineProps<{ about: PortfolioAbout; avatar?: string; linkedin?: string }>();
</script>

<template>
	<section v-if="about.text" id="a-propos" :class="$style.about" data-test-id="portfolio-about">
		<img v-if="avatar" :src="avatar" alt="" :class="$style.avatar" />
		<div>
			<h2>{{ t('à propos.', 'about.') }}</h2>
			<p :class="$style.text">{{ about.text }}</p>
			<UiButton v-if="linkedin" variant="ghost" size="large" :class="$style.ghostLight" :href="linkedin" target="_blank">
				{{ t('Mon parcours sur LinkedIn', 'My background on LinkedIn') }}
			</UiButton>
		</div>
	</section>
</template>

<style lang="scss" module>
.about {
	scroll-margin-top: 0;
	display: flex;
	align-items: flex-start;
	gap: var(--spacing--xl);
	padding: var(--spacing--xl) var(--spacing--2xl) var(--spacing--3xl);

	h2 {
		color: inherit;
		font-size: 40px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.03em;
		margin: 0 0 var(--spacing--md);
	}
}

.avatar {
	flex: none;
	width: 120px;
	height: 120px;
	border-radius: var(--radius--full);
	object-fit: cover;
}

.text {
	max-width: 760px;
	margin: 0 0 var(--spacing--md);
	font-size: 20px;
	line-height: 1.6;
	opacity: 0.85;
}

.ghostLight {
	color: #f5f5f4 !important;
	margin-left: calc(-1 * var(--spacing--xs));
}

@media (max-width: 900px) {
	.about {
		flex-direction: column;
		gap: var(--spacing--md);
		padding: var(--spacing--lg);
	}

	.avatar {
		width: 80px;
		height: 80px;
	}
}
</style>
