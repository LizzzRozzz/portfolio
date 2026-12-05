<script setup lang="ts">
import './theme.css';
import { nextTick, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useClipboard } from '@/ui/useClipboard';
import { useToast } from '@/ui/useToast';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { UiButton, UiIconButton } from '@/ui';
import type { PortfolioProject } from './portfolio.data';
import PortfolioComingSoon from './PortfolioComingSoon.vue';
import PortfolioRegard from './PortfolioRegard.vue';
import PortfolioAbout from './PortfolioAbout.vue';
import { portfolioLang, setPortfolioLang, t } from './portfolio.i18n';
import { portfolioProfile as profile, portfolioProjects, portfolioSite } from './portfolio.data';

const route = useRoute();
watch(
	() => route.hash,
	async (hash) => {
		await nextTick();
		const target = hash ? document.getElementById(hash.slice(1)) : null;
		(target ?? document.querySelector('[data-test-id="portfolio-home"]'))?.scrollIntoView({
			block: 'start',
			behavior: hash ? 'smooth' : 'auto',
		});
	},
	{ immediate: true },
);

const clipboard = useClipboard();
const { showToast } = useToast();
async function copyEmail() {
	await clipboard.copy(profile.email);
	showToast({ type: 'success', title: t('Email copié', 'Email copied'), message: profile.email });
}
const metaOf = (p: PortfolioProject, label: string) => p.meta.find((m) => m.label === label)?.value ?? '';

const positioning = computed(() => portfolioSite.positioning);
const pillars = computed(() => portfolioSite.pillars);

// Featured project in the hero rotates on its own until the visitor picks one.
const current = ref(0);
const featured = computed(() => portfolioProjects[current.value]);
let timer: ReturnType<typeof setInterval> | undefined;
const stop = () => timer && clearInterval(timer);
onMounted(() => {
	timer = setInterval(() => (current.value = (current.value + 1) % portfolioProjects.length), 5000);
});
onBeforeUnmount(stop);
function pick(i: number) {
	stop();
	current.value = i;
}

const strip = ref<HTMLElement | null>(null);
const scrollStrip = (dir: 1 | -1) => strip.value?.scrollBy({ left: dir * 520, behavior: 'smooth' });
</script>

<template>
	<div :class="$style.page" data-test-id="portfolio-home">
		<section :class="$style.hero">
			<Transition name="xfade" mode="out-in">
				<div :key="featured.slug" :class="$style.bg" :style="{ backgroundImage: `url(${featured.cover})` }" />
			</Transition>
			<header :class="$style.top">
				<RouterLink :to="{ name: 'PortfolioHome' }" :class="$style.logo">xπ</RouterLink>
				<nav :class="$style.nav">
					<RouterLink :to="{ name: 'PortfolioHome', hash: '#realisations' }">{{ t('Réalisations', 'Work') }}</RouterLink>
					<RouterLink :to="{ name: 'PortfolioHome', hash: '#a-propos' }">{{ t('À propos', 'About') }}</RouterLink>
					<RouterLink :to="{ name: 'PortfolioHome', hash: '#regard' }">{{ t('Regard', 'Perspective') }}</RouterLink>
					<RouterLink :to="{ name: 'PortfolioHome', hash: '#contact' }">Contact</RouterLink>
					<button type="button" :class="$style.langSwitch" data-test-id="portfolio-lang" :aria-label="t('Read in English', 'Lire en français')" @click="setPortfolioLang(portfolioLang === 'fr' ? 'en' : 'fr')">{{ portfolioLang === 'fr' ? 'EN' : 'FR' }}</button>
				</nav>
			</header>

			<div :class="$style.heroBody">
				<div>
					<p :class="$style.kicker"><span :class="$style.dot" /> {{ positioning.kicker }}</p>
					<h1 :class="$style.name">{{ profile.firstName }}<br />{{ profile.lastName }}</h1>
					<p :class="$style.headline">{{ positioning.headline }}</p>
				</div>
				<div :class="$style.featured">
					<span :class="$style.featLabel">{{ t('Projet à la une', 'Featured project') }} · {{ metaOf(featured, 'CLIENT') }}</span>
					<span :class="$style.featTitle">{{ featured.title }}</span>
					<UiButton
						variant="solid"
						size="large"
						:class="$style.light"
						data-test-id="portfolio-featured-cta"
						@click="$router.push({ name: 'PortfolioProject', params: { slug: featured.slug } })"
					>
						{{ t('Découvrir le projet', 'View the project') }}
					</UiButton>
				</div>
			</div>

			<ol :class="$style.tabs" :aria-label="t('Projets à la une', 'Featured projects')">
				<li v-for="(p, i) in portfolioProjects" :key="p.slug">
					<button
						type="button"
						:class="[$style.tab, i === current && $style.active]"
						:aria-current="i === current"
						:data-test-id="`portfolio-feature-${p.slug}`"
						@click="pick(i)"
					>
						<span :class="$style.bar" />
						{{ p.title }}
					</button>
				</li>
			</ol>
		</section>

		<section :class="$style.pillars" data-test-id="portfolio-immersive-pillars">
			<h2>{{ t("ce que j'apporte à l'immersif.", 'what I bring to immersive.') }}</h2>
			<p :class="$style.pillarsIntro">{{ positioning.intro }}</p>
			<ol>
				<li v-for="(pl, i) in pillars" :key="pl.title">
					<span>{{ String(i + 1).padStart(2, '0') }}</span>
					<strong>{{ pl.title }}</strong>
					<p>{{ pl.text }}</p>
				</li>
			</ol>
		</section>

		<div :class="$style.comingWrap"><PortfolioComingSoon dark /></div>

		<section id="realisations" :class="$style.works">
			<div :class="$style.worksHead">
				<h2>{{ t('toutes mes réalisations.', 'all my work.') }}</h2>
				<div :class="$style.arrows">
					<UiIconButton icon="arrow-left" variant="outline" :aria-label="t('Précédent', 'Previous')" @click="scrollStrip(-1)" />
					<UiIconButton icon="arrow-right" variant="outline" :aria-label="t('Suivant', 'Next')" @click="scrollStrip(1)" />
				</div>
			</div>
			<div ref="strip" :class="$style.strip">
				<RouterLink
					v-for="p in portfolioProjects"
					:key="p.slug"
					:to="{ name: 'PortfolioProject', params: { slug: p.slug } }"
					:class="$style.tile"
					:data-test-id="`portfolio-card-${p.slug}`"
				>
					<img :src="p.cover" :alt="p.title" loading="lazy" />
					<span :class="$style.tileText">
						<small>{{ metaOf(p, 'SECTEUR') }} · {{ metaOf(p, 'ANNÉE') }}</small>
						<strong>{{ p.title }}</strong>
					</span>
				</RouterLink>
			</div>
		</section>

		<PortfolioAbout v-if="portfolioSite.about" :about="portfolioSite.about" :avatar="profile.avatar" :linkedin="profile.linkedin" />

		<PortfolioRegard v-if="portfolioSite.regard" :intro="portfolioSite.regard.intro" :photos="portfolioSite.regard.photos ?? []" />

		<section id="contact" :class="$style.contact">
			<img :src="profile.avatar" alt="" :class="$style.avatar" />
			<h2>{{ portfolioSite.contactTitle }}</h2>
			<div :class="$style.contactActions">
				<UiButton variant="solid" size="large" :class="$style.light" :href="`mailto:${profile.email}`">
					{{ t('Écrire à Elise', 'Email Elise') }}
				</UiButton>
				<UiButton variant="ghost" size="large" :class="$style.ghostLight" :href="profile.linkedin" target="_blank">
					LinkedIn
				</UiButton>
				<span :class="$style.email">
					{{ profile.email }}
					<UiIconButton
						icon="copy"
						variant="ghost"
						size="small"
						:class="$style.ghostLight"
						:aria-label="t('Copier l\'email', 'Copy email')"
						data-test-id="portfolio-copy-email"
						@click="copyEmail"
					/>
				</span>
			</div>
		</section>
	</div>
</template>

<style lang="scss" module>
.page {
	width: 100%;
	min-height: 100%;
	align-self: flex-start;
	background: #0b0b0c;
	color: #f5f5f4;
}

.hero {
	position: relative;
	height: 900px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	isolation: isolate;
}

.bg {
	position: absolute;
	inset: 0;
	z-index: -1;
	background-size: cover;
	background-position: center;

	&::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.2) 40%, rgba(0, 0, 0, 0.85) 100%);
	}
}

.top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: var(--spacing--lg) var(--spacing--2xl);
}

.logo,
.nav a {
	color: inherit;
	text-decoration: none;
}

.logo {
	font-size: var(--font-size--xl);
	font-weight: var(--font-weight--bold);
}

.nav {
	display: flex;
	gap: var(--spacing--lg);
	font-size: var(--font-size--sm);

	a:hover {
		text-decoration: underline;
	}
}

.heroBody {
	flex: 1;
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
	gap: var(--spacing--2xl);
	padding: 0 var(--spacing--2xl) var(--spacing--2xl);
}

.kicker,
.featLabel {
	font-size: var(--font-size--xs);
	text-transform: uppercase;
	letter-spacing: 0.12em;
	opacity: 0.75;
}

.dot {
	display: inline-block;
	width: 8px;
	height: 8px;
	margin-right: var(--spacing--2xs);
	border-radius: var(--radius--full);
	background: var(--accent);
	box-shadow: 0 0 12px 2px color-mix(in srgb, var(--accent) 100%, transparent);
	vertical-align: middle;
}

.pillars {
	padding: var(--spacing--3xl) var(--spacing--2xl) 0;

	h2 {
		color: inherit;
		font-size: 40px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.03em;
		margin: 0 0 var(--spacing--xs);
	}

	ol {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--spacing--md);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	li {
		display: flex;
		flex-direction: column;
		gap: var(--spacing--2xs);
		padding: var(--spacing--xl);
		border: 1px solid color-mix(in srgb, var(--accent) 38%, transparent);
		border-radius: var(--radius--xl, 16px);
		background: radial-gradient(120% 120% at 0% 0%, color-mix(in srgb, var(--accent-strong) 33%, transparent), rgba(255, 255, 255, 0.02));
	}

	span {
		font-size: var(--font-size--sm);
		opacity: 0.6;
	}

	strong {
		font-size: 26px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.02em;
	}

	p {
		margin: 0;
		font-size: var(--font-size--md);
		line-height: 1.5;
		opacity: 0.75;
	}
}

.comingWrap {
	padding: var(--spacing--2xl) var(--spacing--2xl) 0;
}

.pillarsIntro {
	max-width: 760px;
	margin: 0 0 var(--spacing--xl) !important;
	font-size: 20px !important;
}

.kicker {
	margin: 0 0 var(--spacing--lg);
	color: var(--accent);
	opacity: 1;
	font-weight: var(--font-weight--bold);
	text-shadow: 0 0 18px color-mix(in srgb, var(--accent-strong) 70%, transparent);
}

.name {
	color: inherit;
	font-size: 136px;
	line-height: 0.9;
	font-weight: var(--font-weight--bold);
	letter-spacing: -0.06em;
	margin: 0 0 var(--spacing--lg);
}

.headline {
	max-width: 620px;
	font-size: 24px;
	line-height: 1.3;
	margin: 0;
	opacity: 0.9;
}

.featured {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	gap: var(--spacing--xs);
	text-align: right;
}

.featTitle {
	font-size: 56px;
	font-weight: var(--font-weight--medium);
	letter-spacing: -0.03em;
	line-height: 1;
	margin-bottom: var(--spacing--xs);
}

.light {
	--button--color--background: #f5f5f4;
	--button--color--text: #0b0b0c;
	background: #f5f5f4 !important;
	color: #0b0b0c !important;
	border-color: #f5f5f4 !important;
}

.ghostLight {
	color: #f5f5f4 !important;
}

.tabs {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	gap: var(--spacing--xs);
	list-style: none;
	margin: 0;
	padding: 0 var(--spacing--2xl) var(--spacing--xl);
}

.tab {
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--2xs);
	padding: 0;
	background: none;
	border: 0;
	color: inherit;
	font: inherit;
	font-size: var(--font-size--xs);
	text-align: left;
	opacity: 0.55;
	cursor: pointer;
	transition: opacity var(--duration--snappy) ease;

	&:hover,
	&.active {
		opacity: 1;
	}
}

.bar {
	height: 2px;
	background: currentColor;
	opacity: 0.4;
}

.active .bar {
	opacity: 1;
}

.works {
	scroll-margin-top: 0;
	padding: var(--spacing--3xl) 0;
}

.worksHead {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 var(--spacing--2xl) var(--spacing--lg);

	h2 {
		color: inherit;
		font-size: 40px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.03em;
		margin: 0;
	}
}

.arrows {
	display: flex;
	gap: var(--spacing--2xs);
}

.strip {
	display: flex;
	gap: var(--spacing--md);
	overflow-x: auto;
	scroll-snap-type: x mandatory;
	padding: 0 var(--spacing--2xl) var(--spacing--sm);
	scrollbar-width: none;
}

.tile {
	position: relative;
	flex: 0 0 480px;
	height: 600px;
	border-radius: var(--radius--xl, 16px);
	overflow: hidden;
	scroll-snap-align: start;
	color: inherit;
	text-decoration: none;

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 600ms ease;
	}

	&::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, transparent 50%, rgba(0, 0, 0, 0.8));
	}

	&:hover img {
		transform: scale(1.05);
	}
}

.tileText {
	position: absolute;
	left: var(--spacing--lg);
	right: var(--spacing--lg);
	bottom: var(--spacing--lg);
	z-index: 1;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--4xs);

	small {
		font-size: var(--font-size--xs);
		text-transform: uppercase;
		letter-spacing: 0.1em;
		opacity: 0.75;
	}

	strong {
		font-size: 40px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.03em;
	}
}

.contact {
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
	gap: var(--spacing--lg);
	padding: var(--spacing--3xl) var(--spacing--2xl) calc(var(--spacing--3xl) * 1.5);
	border-top: 1px solid rgba(255, 255, 255, 0.12);

	h2 {
		color: inherit;
		max-width: 900px;
		font-size: 48px;
		font-weight: var(--font-weight--medium);
		letter-spacing: -0.03em;
		line-height: 1.1;
		margin: 0;
	}
}

.avatar {
	width: 96px;
	height: 96px;
	border-radius: var(--radius--full);
	object-fit: cover;
}

.contactActions {
	display: flex;
	align-items: center;
	gap: var(--spacing--xs);
}

.email {
	display: inline-flex;
	align-items: center;
	gap: var(--spacing--5xs);
	opacity: 0.7;
	font-size: var(--font-size--sm);
}

:global(.xfade-enter-active),
:global(.xfade-leave-active) {
	transition: opacity 500ms ease;
}
:global(.xfade-enter-from),
:global(.xfade-leave-to) {
	opacity: 0;
}

// FR / EN switch beside the nav links.
.langSwitch {
	padding: 2px 10px;
	border: 1px solid rgba(255, 255, 255, 0.35);
	border-radius: 999px;
	background: none;
	color: inherit;
	font: inherit;
	font-size: var(--font-size--2xs);
	font-weight: var(--font-weight--bold);
	letter-spacing: 0.08em;
	cursor: pointer;

	&:hover {
		background: rgba(255, 255, 255, 0.12);
	}
}
</style>
