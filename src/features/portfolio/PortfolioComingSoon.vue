<script setup lang="ts">
import './theme.css';
import { UiButton } from '@/ui';
import { computed } from 'vue';
import { portfolioProfile, portfolioSite } from './portfolio.data';
import { t } from './portfolio.i18n';

defineProps<{ dark?: boolean }>();

// Immersive projects still in design: teaser only, case studies to come.
const coming = computed(() => portfolioSite.comingSoon);
const upcoming = computed(() => coming.value.items);
</script>

<template>
	<section :class="[$style.box, dark && $style.dark]" data-test-id="portfolio-coming-soon">
		<div :class="$style.text">
			<p :class="$style.label"><span :class="$style.pulse" /> {{ t('En cours de conception', 'In design') }}</p>
			<h2 :class="$style.title">{{ coming.title }}</h2>
			<p :class="$style.desc">{{ coming.text }}</p>
			<UiButton
				variant="outline"
				:class="dark && $style.light"
				:href="`mailto:${portfolioProfile.email}?subject=${t('Projets immersifs', 'Immersive projects')}`"
			>
				{{ t('En savoir plus en avant-première', 'Get an early preview') }}
			</UiButton>
		</div>
		<ul :class="$style.cards">
			<li v-for="u in upcoming" :key="u.title" :class="$style.card" :style="{ '--hue': u.hue }">
				<span :class="$style.visual" aria-hidden="true">
					<span :class="$style.orb" />
					<span :class="$style.grid" />
				</span>
				<span :class="$style.badge">{{ t('Bientôt', 'Soon') }}</span>
				<strong>{{ u.title }}</strong>
				<span :class="$style.tags">
					<span v-for="t in u.tags" :key="t">{{ t }}</span>
				</span>
			</li>
		</ul>
	</section>
</template>

<style lang="scss" module>
.box {
	display: grid;
	grid-template-columns: minmax(280px, 1fr) 1.4fr;
	gap: var(--spacing--xl);
	align-items: center;
	padding: var(--spacing--xl);
	border: 1px dashed color-mix(in srgb, var(--accent-strong) 68%, transparent);
	border-radius: var(--radius--xl, 16px);
	background: color-mix(in srgb, var(--accent-strong) 6%, transparent);
}

.label {
	display: flex;
	align-items: center;
	gap: var(--spacing--2xs);
	margin: 0 0 var(--spacing--xs);
	font-size: var(--font-size--xs);
	text-transform: uppercase;
	letter-spacing: 0.1em;
	color: var(--accent);
}

.pulse {
	width: 8px;
	height: 8px;
	border-radius: var(--radius--full);
	background: var(--accent-strong);
	animation: pulse 1.8s ease-in-out infinite;
}

@keyframes pulse {
	0%,
	100% {
		box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent-strong) 75%, transparent);
	}
	50% {
		box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent-strong) 0%, transparent);
	}
}

.title {
	color: inherit;
	font-size: 28px;
	line-height: 1.15;
	font-weight: var(--font-weight--medium);
	letter-spacing: -0.02em;
	margin: 0 0 var(--spacing--xs);
}

.desc {
	margin: 0 0 var(--spacing--lg);
	font-size: var(--font-size--sm);
	line-height: 1.5;
	opacity: 0.75;
}

.cards {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: var(--spacing--sm);
	list-style: none;
	margin: 0;
	padding: 0;
}

.card {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--3xs);
	padding: var(--spacing--sm);
	border-radius: var(--radius--lg);
	background: var(--background--surface);
	border: var(--border-width) solid var(--border-color);

	strong {
		font-size: var(--font-size--md);
		font-weight: var(--font-weight--medium);
	}
}

.visual {
	position: relative;
	display: block;
	height: 140px;
	margin-bottom: var(--spacing--2xs);
	border-radius: var(--radius);
	overflow: hidden;
	background: hsl(var(--hue) 40% 12%);
}

.orb {
	position: absolute;
	inset: 15% 25%;
	border-radius: 50%;
	background: radial-gradient(circle at 35% 35%, hsl(var(--hue) 90% 75%), hsl(var(--hue) 80% 45%) 45%, transparent 70%);
	filter: blur(14px);
	animation: float 6s ease-in-out infinite;
}

.grid {
	position: absolute;
	inset: 0;
	background-image:
		linear-gradient(hsl(var(--hue) 80% 80% / 0.12) 1px, transparent 1px),
		linear-gradient(90deg, hsl(var(--hue) 80% 80% / 0.12) 1px, transparent 1px);
	background-size: 18px 18px;
	transform: perspective(200px) rotateX(45deg) translateY(30%);
	transform-origin: bottom;
}

@keyframes float {
	0%,
	100% {
		transform: translateY(0);
	}
	50% {
		transform: translateY(-8px);
	}
}

.badge {
	position: absolute;
	top: calc(var(--spacing--sm) + 8px);
	left: calc(var(--spacing--sm) + 8px);
	padding: 2px 8px;
	border-radius: var(--radius--full);
	background: rgba(255, 255, 255, 0.9);
	color: #111;
	font-size: var(--font-size--3xs, 11px);
	font-weight: var(--font-weight--medium);
}

.tags {
	display: flex;
	flex-wrap: wrap;
	gap: var(--spacing--4xs);

	span {
		font-size: var(--font-size--3xs, 11px);
		opacity: 0.65;
	}

	span + span::before {
		content: '· ';
	}
}

.dark {
	color: #f5f5f4;
	border-color: color-mix(in srgb, var(--accent) 60%, transparent);
	background: color-mix(in srgb, var(--accent-strong) 9%, transparent);

	.label {
		color: var(--accent);
	}

	.card {
		background: rgba(255, 255, 255, 0.04);
		border-color: rgba(255, 255, 255, 0.1);
	}
}

.light {
	color: #f5f5f4 !important;
	border-color: rgba(255, 255, 255, 0.4) !important;
	background: transparent !important;
}
</style>
