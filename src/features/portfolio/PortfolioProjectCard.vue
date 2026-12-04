<script setup lang="ts">
import { RouterLink } from 'vue-router';
import type { PortfolioProject } from './portfolio.data';
import { portfolioProfile } from './portfolio.data';

defineProps<{ project: PortfolioProject; compact?: boolean }>();
</script>

<template>
	<RouterLink
		:to="{ name: 'PortfolioProject', params: { slug: project.slug } }"
		:class="[$style.card, compact && $style.compact]"
		:style="{ backgroundImage: `url(${project.cover})` }"
		:data-test-id="`portfolio-card-${project.slug}`"
	>
		<span :class="$style.title">{{ project.title }}</span>
		<span :class="$style.discipline">{{ portfolioProfile.discipline }}</span>
	</RouterLink>
</template>

<style lang="scss" module>
.card {
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	aspect-ratio: 0.62;
	padding: var(--spacing--xl) var(--spacing--lg);
	background-size: cover;
	background-position: center;
	color: white;
	text-decoration: none;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.15);
		transition: background var(--duration--snappy) ease;
	}

	&:hover::before {
		background: rgba(0, 0, 0, 0.4);
	}

	> * {
		position: relative;
	}
}

.title {
	margin-top: 20%;
	font-size: 44px;
	line-height: 1.05;
	font-weight: var(--font-weight--medium);
	letter-spacing: -0.03em;
}

.discipline {
	align-self: flex-end;
	font-size: var(--font-size--md);
	font-weight: var(--font-weight--medium);
}

.compact {
	aspect-ratio: 1;
	padding: var(--spacing--xs);

	.title {
		margin-top: 15%;
		font-size: 26px;
	}

	.discipline {
		font-size: var(--font-size--xs);
	}
}
</style>
