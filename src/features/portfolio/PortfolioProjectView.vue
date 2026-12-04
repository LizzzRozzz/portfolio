<script setup lang="ts">
import './theme.css';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { UiAvatar, UiButton, UiIcon, UiIconButton } from '@/ui';
import PortfolioProjectCard from './PortfolioProjectCard.vue';
import { findPortfolioProject, portfolioProfile, portfolioProjects } from './portfolio.data';

const props = defineProps<{ slug: string }>();

const root = ref<HTMLElement | null>(null);
const project = computed(() => findPortfolioProject(props.slug));
const index = computed(() => portfolioProjects.findIndex((p) => p.slug === props.slug));
const nextProject = computed(() => portfolioProjects[(index.value + 1) % portfolioProjects.length]);
const others = computed(() => portfolioProjects.filter((p) => p.slug !== props.slug));
const metaOf = (label: string) => project.value?.meta.find((m) => m.label === label)?.value ?? '';
const facts = computed(() =>
	[
		{ label: 'Client', value: metaOf('CLIENT') },
		{ label: 'Secteur', value: metaOf('SECTEUR') },
		{ label: 'Année', value: metaOf('ANNÉE') },
		{ label: 'Rôle', value: metaOf('EXPÉRIENCE') },
	].filter((f) => f.value),
);
const tools = computed(() =>
	metaOf('OUTILS')
		.split(',')
		.map((t) => t.trim())
		.filter(Boolean),
);

// Table of contents: only the sections this case study has.
const sections = computed(() => {
	const p = project.value;
	if (!p) return [];
	return [
		{ id: 'contexte', label: 'Contexte' },
		{ id: 'retenir', label: 'À retenir' },
		p.scope.length ? { id: 'intervention', label: 'Intervention' } : null,
		{ id: 'livrables', label: 'Livrables' },
		p.testimonial ? { id: 'temoignage', label: 'Témoignage' } : null,
	].filter((s): s is { id: string; label: string } => !!s);
});
const active = ref('contexte');
const progress = ref(0);

// The page can scroll inside a layout element or the window: find whichever scrolls.
let scroller: HTMLElement | Window = window;
function findScroller(el: HTMLElement | null): HTMLElement | Window {
	for (let n = el?.parentElement; n; n = n.parentElement) {
		const o = getComputedStyle(n).overflowY;
		if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n;
	}
	return window;
}
function onScroll() {
	const el = root.value;
	if (!el) return;
	const top = scroller === window ? window.scrollY : (scroller as HTMLElement).scrollTop;
	const view = scroller === window ? window.innerHeight : (scroller as HTMLElement).clientHeight;
	const max = el.scrollHeight - view;
	progress.value = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
	const offset = el.getBoundingClientRect().top;
	for (const s of [...sections.value].reverse()) {
		const node = document.getElementById(s.id);
		if (node && node.getBoundingClientRect().top - offset - top < view * 0.35 + 0) {
			if (node.getBoundingClientRect().top < view * 0.4) {
				active.value = s.id;
				return;
			}
		}
	}
	active.value = sections.value[0]?.id ?? '';
}
function goTo(id: string) {
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Lightbox for deliverables.
const lightbox = ref<number | null>(null);
const shown = computed(() => (lightbox.value === null ? null : project.value?.deliverables[lightbox.value]));
function step(d: 1 | -1) {
	const n = project.value?.deliverables.length ?? 0;
	if (lightbox.value !== null && n) lightbox.value = (lightbox.value + d + n) % n;
}
function onKey(e: KeyboardEvent) {
	if (lightbox.value === null) return;
	if (e.key === 'Escape') lightbox.value = null;
	if (e.key === 'ArrowRight') step(1);
	if (e.key === 'ArrowLeft') step(-1);
}

onMounted(() => {
	scroller = findScroller(root.value);
	scroller.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('keydown', onKey);
	onScroll();
});
onBeforeUnmount(() => {
	scroller.removeEventListener('scroll', onScroll);
	window.removeEventListener('keydown', onKey);
});

watch(
	() => props.slug,
	async () => {
		lightbox.value = null;
		await nextTick();
		root.value?.scrollIntoView({ block: 'start' });
		onScroll();
	},
	{ immediate: true },
);
</script>

<template>
	<div ref="root" :class="$style.page" data-test-id="portfolio-project">
		<div :class="$style.progress" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true" />

		<template v-if="project">
			<header :class="$style.hero">
				<img :src="project.cover" alt="" :class="$style.cover" />
				<nav :class="$style.top">
					<RouterLink :to="{ name: 'PortfolioHome' }" :class="$style.logo">xπ</RouterLink>
					<div :class="$style.topLinks">
						<RouterLink :to="{ name: 'PortfolioHome', hash: '#realisations' }">Réalisations</RouterLink>
						<RouterLink :to="{ name: 'PortfolioHome', hash: '#contact' }">Contact</RouterLink>
					</div>
				</nav>
				<div :class="$style.heroBody">
					<RouterLink :to="{ name: 'PortfolioHome', hash: '#realisations' }" :class="$style.back">
						<UiIcon icon="arrow-left" size="small" /> Toutes les réalisations
					</RouterLink>
					<p :class="$style.kicker">Étude de cas {{ String(index + 1).padStart(2, '0') }} / {{ portfolioProjects.length }}</p>
					<h1 :class="$style.title">{{ project.title }}</h1>
					<dl :class="$style.facts">
						<div v-for="fct in facts" :key="fct.label">
							<dt>{{ fct.label }}</dt>
							<dd>{{ fct.value }}</dd>
						</div>
					</dl>
				</div>
			</header>

			<div :class="$style.layout">
				<aside :class="$style.toc" aria-label="Sommaire">
					<p :class="$style.tocLabel">Sommaire</p>
					<button
						v-for="s in sections"
						:key="s.id"
						type="button"
						:class="[$style.tocItem, active === s.id && $style.tocActive]"
						:data-test-id="`portfolio-toc-${s.id}`"
						@click="goTo(s.id)"
					>
						{{ s.label }}
					</button>
					<div v-if="tools.length" :class="$style.tools">
						<p :class="$style.tocLabel">Outils & méthodes</p>
						<span v-for="t in tools" :key="t">{{ t }}</span>
					</div>
				</aside>

				<main :class="$style.content">
					<section id="contexte" :class="$style.section">
						<h2 :class="$style.h2"><span>01</span> Contexte</h2>
						<p v-for="(p, i) in project.context" :key="i" :class="[$style.p, i === 0 && $style.lead]">{{ p }}</p>
					</section>

					<section id="retenir" :class="$style.section">
						<h2 :class="$style.h2"><span>02</span> Ce qu'il faut retenir</h2>
						<div :class="$style.points">
							<article v-for="point in project.keyPoints" :key="point.title" :class="$style.point">
								<span :class="$style.pointIcon">{{ point.icon }}</span>
								<h3>{{ point.title }}</h3>
								<p>{{ point.text }}</p>
							</article>
						</div>
					</section>

					<section v-if="project.scope.length" id="intervention" :class="$style.section">
						<h2 :class="$style.h2"><span>03</span> Domaine d'intervention</h2>
						<p v-if="project.scopeIntro" :class="$style.p">{{ project.scopeIntro }}</p>
						<ul :class="$style.scope">
							<li v-for="(item, i) in project.scope" :key="i">
								<UiIcon icon="check" size="small" :class="$style.check" />
								<span><strong v-if="item.lead">{{ item.lead }} · </strong>{{ item.text }}</span>
							</li>
						</ul>
					</section>

					<section id="livrables" :class="$style.section">
						<h2 :class="$style.h2"><span>{{ project.scope.length ? '04' : '03' }}</span> Livrables</h2>
						<div :class="$style.gallery">
							<button
								v-for="(image, i) in project.deliverables"
								:key="i"
								type="button"
								:class="[$style.shot, i === 0 && $style.shotWide]"
								:data-test-id="`portfolio-deliverable-${i}`"
								@click="lightbox = i"
							>
								<img :src="image.src" :alt="image.caption ?? project.title" loading="lazy" />
								<span v-if="image.caption" :class="$style.shotCaption">{{ image.caption }}</span>
								<span :class="$style.zoom">Agrandir</span>
							</button>
						</div>
					</section>

					<section v-if="project.testimonial" id="temoignage" :class="$style.section">
						<h2 :class="$style.h2"><span>{{ project.scope.length ? '05' : '04' }}</span> {{ project.testimonial.heading.replace('.', '') }}</h2>
						<figure :class="$style.testimonial">
							<UiIcon icon="quote" size="xlarge" :class="$style.quoteIcon" />
							<blockquote v-for="(quote, i) in project.testimonial.quotes" :key="i" :class="$style.quote">
								{{ quote }}
							</blockquote>
							<figcaption v-if="project.testimonial.author" :class="$style.author">
								<UiAvatar
									:first-name="project.testimonial.author.split(' ')[0]"
									:last-name="project.testimonial.author.split(' ').slice(1).join(' ')"
									size="medium"
								/>
								<span>
									<strong>{{ project.testimonial.author }}</strong>
									<small>{{ project.testimonial.role }}</small>
								</span>
							</figcaption>
						</figure>
					</section>
				</main>
			</div>

			<RouterLink
				:to="{ name: 'PortfolioProject', params: { slug: nextProject.slug } }"
				:class="$style.next"
				:style="{ backgroundImage: `url(${nextProject.cover})` }"
				data-test-id="portfolio-next-project"
			>
				<span :class="$style.nextLabel">Projet suivant</span>
				<span :class="$style.nextTitle">{{ nextProject.title }} <UiIcon icon="arrow-right" size="xlarge" /></span>
			</RouterLink>

			<section :class="$style.more">
				<h2 :class="$style.h2">Plus à découvrir</h2>
				<div :class="$style.moreGrid">
					<PortfolioProjectCard v-for="other in others" :key="other.slug" :project="other" compact />
				</div>
				<div :class="$style.cta">
					<p>Un projet immersif ou une application métier à concevoir ?</p>
					<UiButton variant="solid" size="large" :class="$style.light" :href="`mailto:${portfolioProfile.email}`">
						Écrire à Elise
					</UiButton>
				</div>
			</section>

			<Transition name="lb">
				<div
					v-if="shown"
					:class="$style.lightbox"
					role="dialog"
					aria-modal="true"
					:aria-label="shown.caption ?? project.title"
					data-test-id="portfolio-lightbox"
					@click.self="lightbox = null"
				>
					<UiIconButton icon="x" variant="ghost" size="large" :class="[$style.lbBtn, $style.lbClose]" aria-label="Fermer" @click="lightbox = null" />
					<UiIconButton icon="arrow-left" variant="ghost" size="large" :class="[$style.lbBtn, $style.lbPrev]" aria-label="Précédent" @click="step(-1)" />
					<figure :class="$style.lbFigure">
						<img :src="shown.src" :alt="shown.caption ?? project.title" />
						<figcaption>
							{{ shown.caption ?? project.title }} · {{ (lightbox ?? 0) + 1 }} / {{ project.deliverables.length }}
						</figcaption>
					</figure>
					<UiIconButton icon="arrow-right" variant="ghost" size="large" :class="[$style.lbBtn, $style.lbNext]" aria-label="Suivant" @click="step(1)" />
				</div>
			</Transition>
		</template>

		<section v-else :class="$style.missing">
			<h2 :class="$style.h2">Projet introuvable.</h2>
			<UiButton @click="$router.push({ name: 'PortfolioHome' })">Retour aux réalisations</UiButton>
		</section>
	</div>
</template>

<style lang="scss" module>
.page {
	// Direction C: the case studies share the home's dark, immersive look.
	--background--surface: #0b0b0c;
	--text-color: #f5f5f4;
	--text-color--subtler: #a1a1aa;
	--border-color: rgba(255, 255, 255, 0.12);

	position: relative;
	width: 100%;
	min-height: 100%;
	align-self: flex-start;
	background: var(--background--surface);
	color: var(--text-color);
}

.progress {
	position: sticky;
	top: 0;
	z-index: 20;
	height: 4px;
	margin-bottom: -4px;
	box-shadow: 0 0 12px var(--accent-strong);
	background: linear-gradient(90deg, var(--accent-strong), var(--accent-2));
	transform-origin: left;
}

.hero {
	position: relative;
	height: 640px;
	display: flex;
	flex-direction: column;
	isolation: isolate;
	overflow: hidden;

	&::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(180deg, rgba(11, 11, 12, 0.5) 0%, rgba(11, 11, 12, 0.15) 35%, #0b0b0c 100%);
	}
}

.cover {
	position: absolute;
	inset: 0;
	z-index: -2;
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.top {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: var(--spacing--lg) var(--spacing--2xl);

	a {
		color: inherit;
		text-decoration: none;
	}
}

.logo {
	font-size: var(--font-size--xl);
	font-weight: var(--font-weight--bold);
}

.topLinks {
	display: flex;
	gap: var(--spacing--lg);
	font-size: var(--font-size--sm);

	a:hover {
		text-decoration: underline;
	}
}

.heroBody {
	margin-top: auto;
	padding: 0 var(--spacing--2xl) var(--spacing--2xl);
	max-width: calc(var(--content-container--width) + 2 * var(--spacing--2xl));
	width: 100%;
	margin-left: auto;
	margin-right: auto;
}

.back {
	display: inline-flex;
	align-items: center;
	gap: var(--spacing--3xs);
	margin-bottom: var(--spacing--lg);
	padding: var(--spacing--4xs) var(--spacing--xs);
	border: 1px solid rgba(255, 255, 255, 0.25);
	border-radius: var(--radius--full);
	color: inherit;
	font-size: var(--font-size--xs);
	text-decoration: none;
	backdrop-filter: blur(8px);
	background: rgba(0, 0, 0, 0.25);

	&:hover {
		border-color: white;
	}
}

.kicker {
	margin: 0 0 var(--spacing--md);
	font-size: var(--font-size--sm);
	font-weight: var(--font-weight--bold);
	text-shadow: 0 0 18px color-mix(in srgb, var(--accent-strong) 70%, transparent);
	text-transform: uppercase;
	letter-spacing: 0.12em;
	color: var(--accent);
}

.title {
	margin: 0 0 var(--spacing--xl);
	color: inherit;
	font-size: 120px;
	line-height: 0.9;
	font-weight: var(--font-weight--bold);
	letter-spacing: -0.05em;
}

.facts {
	display: flex;
	flex-wrap: wrap;
	gap: var(--spacing--2xl);
	margin: 0;
	padding-top: var(--spacing--lg);
	border-top: 1px solid rgba(255, 255, 255, 0.18);

	dt {
		margin-bottom: var(--spacing--5xs);
		font-size: var(--font-size--3xs);
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--text-color--subtler);
	}

	dd {
		margin: 0;
		font-size: var(--font-size--md);
		font-weight: var(--font-weight--medium);
		text-transform: capitalize;
	}
}

.layout {
	display: grid;
	grid-template-columns: 220px 1fr;
	gap: var(--spacing--3xl);
	max-width: calc(var(--content-container--width) + 2 * var(--spacing--2xl));
	margin: 0 auto;
	padding: var(--spacing--3xl) var(--spacing--2xl);
}

.toc {
	position: sticky;
	top: var(--spacing--xl);
	align-self: start;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--5xs);
}

.tocLabel {
	margin: 0 0 var(--spacing--2xs);
	font-size: var(--font-size--3xs);
	text-transform: uppercase;
	letter-spacing: 0.12em;
	color: var(--text-color--subtler);
}

.tocItem {
	padding: var(--spacing--3xs) 0 var(--spacing--3xs) var(--spacing--sm);
	border: 0;
	border-left: 2px solid var(--border-color);
	background: none;
	color: var(--text-color--subtler);
	font: inherit;
	font-size: var(--font-size--sm);
	text-align: left;
	cursor: pointer;
	transition: all var(--duration--snappy) ease;

	&:hover {
		color: var(--text-color);
	}
}

.tocActive {
	border-left-color: var(--accent);
	color: var(--accent);
	font-weight: var(--font-weight--medium);
}

.tools {
	display: flex;
	flex-wrap: wrap;
	gap: var(--spacing--4xs);
	margin-top: var(--spacing--xl);

	.tocLabel {
		width: 100%;
	}

	span {
		padding: 2px var(--spacing--2xs);
		border: 1px solid var(--border-color);
		border-radius: var(--radius--full);
		font-size: var(--font-size--3xs);
		color: var(--text-color--subtler);
	}
}

.content {
	min-width: 0;
}

.section {
	scroll-margin-top: var(--spacing--xl);
	padding-bottom: var(--spacing--3xl);
	margin-bottom: var(--spacing--3xl);
	border-bottom: 1px solid var(--border-color);

	&:last-child {
		border-bottom: 0;
	}
}

.h2 {
	display: flex;
	align-items: baseline;
	gap: var(--spacing--xs);
	margin: 0 0 var(--spacing--xl);
	color: inherit;
	font-size: 40px;
	font-weight: var(--font-weight--medium);
	letter-spacing: -0.03em;
	text-transform: lowercase;

	span {
		font-size: var(--font-size--xl);
		font-weight: var(--font-weight--bold);
		color: var(--accent);
		font-variant-numeric: tabular-nums;
	}

	&::first-letter {
		text-transform: uppercase;
	}
}

.p {
	max-width: 760px;
	margin: 0 0 var(--spacing--sm);
	font-size: var(--font-size--lg);
	line-height: 1.65;
	color: #d4d4d8;
}

.lead {
	font-size: 24px;
	line-height: 1.45;
	color: var(--text-color);
}

.points {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	gap: var(--spacing--md);
}

.point {
	display: flex;
	flex-direction: column;
	gap: var(--spacing--2xs);
	padding: var(--spacing--xl);
	border: 1px solid color-mix(in srgb, var(--accent) 33%, transparent);
	border-radius: var(--radius--xl);
	background: radial-gradient(120% 120% at 0% 0%, color-mix(in srgb, var(--accent-strong) 27%, transparent), rgba(255, 255, 255, 0.02));

	h3 {
		margin: 0;
		color: inherit;
		font-size: 22px;
		font-weight: var(--font-weight--medium);
	}

	p {
		margin: 0;
		font-size: var(--font-size--md);
		line-height: 1.6;
		color: #d4d4d8;
	}
}

.pointIcon {
	font-size: 28px;
}

.scope {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: var(--spacing--sm) var(--spacing--xl);
	list-style: none;
	margin: var(--spacing--md) 0 0;
	padding: 0;

	li {
		display: flex;
		gap: var(--spacing--xs);
		font-size: var(--font-size--md);
		line-height: 1.55;
		color: #d4d4d8;
	}

	strong {
		color: var(--text-color);
	}
}

.check {
	flex: none;
	margin-top: 4px;
	color: var(--accent);
}

.gallery {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: var(--spacing--md);
}

.shot {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--2xs);
	padding: var(--spacing--md);
	border: 1px solid var(--border-color);
	border-radius: var(--radius--xl);
	background: rgba(255, 255, 255, 0.03);
	color: inherit;
	font: inherit;
	cursor: zoom-in;
	transition: border-color var(--duration--snappy) ease;

	img {
		width: 100%;
		height: 300px;
		object-fit: contain;
	}

	&:hover {
		border-color: color-mix(in srgb, var(--accent) 90%, transparent);

		.zoom {
			opacity: 1;
		}
	}
}

.shotWide {
	grid-column: 1 / -1;

	img {
		height: 460px;
	}
}

.shotCaption {
	font-size: var(--font-size--sm);
	color: var(--text-color--subtler);
}

.zoom {
	position: absolute;
	top: var(--spacing--sm);
	right: var(--spacing--sm);
	padding: 2px var(--spacing--2xs);
	border-radius: var(--radius--full);
	background: white;
	color: black;
	font-size: var(--font-size--3xs);
	font-weight: var(--font-weight--medium);
	opacity: 0;
	transition: opacity var(--duration--snappy) ease;
}

.testimonial {
	display: flex;
	flex-direction: column;
	gap: var(--spacing--lg);
	margin: 0;
	padding: var(--spacing--2xl);
	border-radius: var(--radius--xl);
	background: linear-gradient(135deg, color-mix(in srgb, var(--accent-strong) 33%, transparent), color-mix(in srgb, var(--accent-2) 15%, transparent));
}

.quoteIcon {
	color: var(--accent);
}

.quote {
	margin: 0;
	font-size: 28px;
	line-height: 1.35;
	letter-spacing: -0.02em;
}

.author {
	display: flex;
	align-items: center;
	gap: var(--spacing--xs);

	span {
		display: flex;
		flex-direction: column;
	}

	small {
		font-size: var(--font-size--sm);
		color: var(--text-color--subtler);
	}
}

.next {
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	gap: var(--spacing--2xs);
	height: 360px;
	padding: var(--spacing--2xl);
	background-size: cover;
	background-position: center;
	color: white;
	text-decoration: none;
	isolation: isolate;
	overflow: hidden;

	&::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(90deg, rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0.3));
		transition: background 300ms ease;
	}

	&:hover::after {
		background: linear-gradient(90deg, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.1));
	}
}

.nextLabel {
	font-size: var(--font-size--sm);
	font-weight: var(--font-weight--bold);
	text-transform: uppercase;
	letter-spacing: 0.12em;
	color: var(--accent);
}

.nextTitle {
	display: flex;
	align-items: center;
	gap: var(--spacing--sm);
	font-size: 80px;
	font-weight: var(--font-weight--bold);
	letter-spacing: -0.05em;
	line-height: 1;
}

.more {
	max-width: calc(var(--content-container--width) + 2 * var(--spacing--2xl));
	margin: 0 auto;
	padding: var(--spacing--3xl) var(--spacing--2xl);
}

.moreGrid {
	display: grid;
	grid-template-columns: repeat(6, 1fr);
	gap: var(--spacing--2xs);
}

.cta {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: var(--spacing--lg);
	margin-top: var(--spacing--3xl);
	padding-top: var(--spacing--2xl);
	border-top: 1px solid var(--border-color);

	p {
		margin: 0;
		font-size: 32px;
		letter-spacing: -0.02em;
	}
}

.light {
	background: #f5f5f4 !important;
	color: #0b0b0c !important;
	border-color: #f5f5f4 !important;
}

.lightbox {
	position: fixed;
	inset: 0;
	z-index: 50;
	display: grid;
	grid-template-columns: 80px 1fr 80px;
	align-items: center;
	padding: var(--spacing--2xl) var(--spacing--md);
	background: rgba(5, 5, 6, 0.92);
	backdrop-filter: blur(6px);
}

.lbFigure {
	grid-column: 2;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: var(--spacing--sm);
	margin: 0;
	max-height: 100%;

	img {
		max-width: 100%;
		max-height: calc(100vh - 160px);
		object-fit: contain;
		border-radius: var(--radius--lg);
	}

	figcaption {
		font-size: var(--font-size--sm);
		color: var(--text-color--subtler);
	}
}

.lbBtn {
	color: white !important;
	justify-self: center;
}

.lbClose {
	position: absolute;
	top: var(--spacing--md);
	right: var(--spacing--md);
}

.lbPrev {
	grid-column: 1;
	grid-row: 1;
}

.lbNext {
	grid-column: 3;
	grid-row: 1;
}

.missing {
	padding: var(--spacing--3xl) var(--spacing--2xl);
}

:global(.lb-enter-active),
:global(.lb-leave-active) {
	transition: opacity 200ms ease;
}
:global(.lb-enter-from),
:global(.lb-leave-to) {
	opacity: 0;
}
</style>
