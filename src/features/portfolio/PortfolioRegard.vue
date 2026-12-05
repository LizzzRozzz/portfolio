<script setup lang="ts">
// "Regard": a short, secondary selection of photos (how Elise observes places, light, people),
// shown after the case studies. Captions say what was observed, so they read as design material.
import { ref } from 'vue';
import { t } from './portfolio.i18n';

export type PortfolioRegardPhoto = { src: string; caption: string; place?: string };

defineProps<{ intro: string; photos: PortfolioRegardPhoto[] }>();

const open = ref<number | null>(null);
</script>

<template>
	<section v-if="photos.length" id="regard" :class="$style.regard" data-test-id="portfolio-regard">
		<div :class="$style.head">
			<h2>{{ t('regard.', 'perspective.') }}</h2>
			<p>{{ intro }}</p>
		</div>
		<ul :class="$style.grid">
			<li v-for="(photo, i) in photos.slice(0, 12)" :key="photo.src">
				<button type="button" :class="$style.photo" :data-test-id="`portfolio-regard-${i}`" @click="open = i">
					<img :src="photo.src" :alt="photo.caption" loading="lazy" />
				</button>
				<p :class="$style.caption">
					{{ photo.caption }}<span v-if="photo.place"> · {{ photo.place }}</span>
				</p>
			</li>
		</ul>
		<div v-if="open !== null" :class="$style.viewer" @click="open = null">
			<img :src="photos[open].src" :alt="photos[open].caption" />
			<p>{{ photos[open].caption }}<span v-if="photos[open].place"> · {{ photos[open].place }}</span></p>
		</div>
	</section>
</template>

<style lang="scss" module>
.regard {
	scroll-margin-top: 0;
	padding: 0 var(--spacing--2xl) var(--spacing--3xl);
}

.head {
	display: flex;
	align-items: baseline;
	gap: var(--spacing--lg);
	margin-bottom: var(--spacing--lg);

	h2 {
		color: inherit;
		font-size: 28px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.03em;
		margin: 0;
	}

	p {
		margin: 0;
		max-width: 560px;
		font-size: var(--font-size--sm);
		line-height: 1.5;
		opacity: 0.6;
	}
}

.grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: var(--spacing--md) var(--spacing--sm);
	margin: 0;
	padding: 0;
	list-style: none;
}

.photo {
	display: block;
	width: 100%;
	padding: 0;
	border: 0;
	border-radius: 12px;
	overflow: hidden;
	background: rgba(255, 255, 255, 0.04);
	cursor: zoom-in;

	img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		filter: saturate(0.85);
		transition: transform var(--duration--snappy, 0.2s) ease, filter var(--duration--snappy, 0.2s) ease;
	}

	&:hover img {
		transform: scale(1.03);
		filter: saturate(1);
	}
}

.caption {
	margin: var(--spacing--2xs) 0 0;
	font-size: var(--font-size--xs);
	line-height: 1.45;
	opacity: 0.6;

	span {
		opacity: 0.7;
	}
}

.viewer {
	position: fixed;
	inset: 0;
	z-index: 50;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: var(--spacing--sm);
	padding: var(--spacing--2xl);
	background: rgba(0, 0, 0, 0.9);
	color: #fff;
	cursor: zoom-out;

	img {
		max-width: 100%;
		max-height: 82vh;
		border-radius: 8px;
	}

	p {
		margin: 0;
		font-size: var(--font-size--sm);
		opacity: 0.75;
	}
}

@media (max-width: 900px) {
	.regard {
		padding: 0 var(--spacing--lg) var(--spacing--2xl);
	}

	.head {
		flex-direction: column;
		gap: var(--spacing--2xs);
	}

	.grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}
</style>
