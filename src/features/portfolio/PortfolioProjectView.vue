<script setup lang="ts">
import './theme.css';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { UiAvatar, UiButton, UiIcon, UiIconButton } from '@/ui';
import PortfolioMockup from './PortfolioMockup.vue';
import { portfolioLang, setPortfolioLang, t } from './portfolio.i18n';
import PortfolioProjectCard from './PortfolioProjectCard.vue';
import { findPortfolioProject, portfolioProfile, portfolioProjects } from './portfolio.data';

const props = defineProps<{ slug: string }>();

const route = useRoute();
const look = computed(() => String(route.query.look ?? 'night'));
const tilted = computed(() => look.value === 'tilt' || look.value === 'night');

const root = ref<HTMLElement | null>(null);
const project = computed(() => findPortfolioProject(props.slug));
const index = computed(() => portfolioProjects.findIndex((p) => p.slug === props.slug));
const nextProject = computed(() => portfolioProjects[(index.value + 1) % portfolioProjects.length]);
const others = computed(() => portfolioProjects.filter((p) => p.slug !== props.slug));
const metaOf = (label: string) => project.value?.meta.find((m) => m.label === label)?.value ?? '';
const facts = computed(() =>
	[
		{ label: t('Client', 'Client'), value: metaOf('CLIENT') },
		{ label: t('Secteur', 'Sector'), value: metaOf('SECTEUR') },
		{ label: t('Année', 'Year'), value: metaOf('ANNÉE') },
		{ label: t('Rôle', 'Role'), value: metaOf('EXPÉRIENCE') },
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
		{ id: 'contexte', label: t('Contexte', 'Context') },
		{ id: 'retenir', label: t('À retenir', 'Key points') },
		p.scope.length ? { id: 'intervention', label: t('Intervention', 'Scope') } : null,
		{ id: 'livrables', label: t('Livrables', 'Deliverables') },
		p.testimonial ? { id: 'temoignage', label: t('Témoignage', 'Testimonial') } : null,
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
						<RouterLink :to="{ name: 'PortfolioHome', hash: '#realisations' }">{{ t('Réalisations', 'Work') }}</RouterLink>
						<RouterLink :to="{ name: 'PortfolioHome', hash: '#contact' }">Contact</RouterLink>
						<button type="button" :class="$style.langSwitch" data-test-id="portfolio-lang" :aria-label="t('Read in English', 'Lire en français')" @click="setPortfolioLang(portfolioLang === 'fr' ? 'en' : 'fr')">{{ portfolioLang === 'fr' ? 'EN' : 'FR' }}</button>
					</div>
				</nav>
				<div :class="$style.heroBody">
					<RouterLink :to="{ name: 'PortfolioHome', hash: '#realisations' }" :class="$style.back">
						<UiIcon icon="arrow-left" size="small" /> {{ t('Toutes les réalisations', 'All work') }}
					</RouterLink>
					<p :class="$style.kicker">{{ t('Étude de cas', 'Case study') }} {{ String(index + 1).padStart(2, '0') }} / {{ portfolioProjects.length }}</p>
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
				<aside :class="$style.toc" :aria-label="t('Sommaire', 'Contents')">
					<p :class="$style.tocLabel">{{ t('Sommaire', 'Contents') }}</p>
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
						<p :class="$style.tocLabel">{{ t('Outils & méthodes', 'Tools & methods') }}</p>
						<span v-for="t in tools" :key="t">{{ t }}</span>
					</div>
				</aside>

				<main :class="$style.content">
					<section id="contexte" :class="$style.section">
						<h2 :class="$style.h2"><span>01</span> {{ t('Contexte', 'Context') }}</h2>
						<p v-for="(p, i) in project.context" :key="i" :class="[$style.p, i === 0 && $style.lead]">{{ p }}</p>
					</section>

					<section id="retenir" :class="$style.section">
						<h2 :class="$style.h2"><span>02</span> {{ t("Ce qu'il faut retenir", 'Key takeaways') }}</h2>
						<div :class="$style.points">
							<article v-for="point in project.keyPoints" :key="point.title" :class="$style.point">
								<span :class="$style.pointIcon">{{ point.icon }}</span>
								<h3>{{ point.title }}</h3>
								<p>{{ point.text }}</p>
							</article>
						</div>
					</section>

					<section v-if="project.scope.length" id="intervention" :class="$style.section">
						<h2 :class="$style.h2"><span>03</span> {{ t("Domaine d'intervention", 'Scope of work') }}</h2>
						<p v-if="project.scopeIntro" :class="$style.p">{{ project.scopeIntro }}</p>
						<ul :class="$style.scope">
							<li v-for="(item, i) in project.scope" :key="i">
								<UiIcon icon="check" size="small" :class="$style.check" />
								<span><strong v-if="item.lead">{{ item.lead }} · </strong>{{ item.text }}</span>
							</li>
						</ul>
					</section>

					<section id="livrables" :class="$style.section">
						<h2 :class="$style.h2"><span>{{ project.scope.length ? '04' : '03' }}</span> {{ t('Livrables', 'Deliverables') }}</h2>
						<button
							type="button"
							:class="$style.cover"
							:data-look="look"
							data-test-id="portfolio-deliverables-cover"
							@click="lightbox = 0"
						>
							<svg :class="$style.deco" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
								<polyline points="0,84 18,84 24,76 58,76 64,68 100,68" />
								<polyline points="62,0 62,10 70,16 70,30" />
							</svg>
							<span :class="$style.coverText">
								<span :class="$style.slideNum">{{ project.deliverables.length }} {{ t('livrables', 'deliverables') }}</span>
								<strong :class="$style.coverTitle">{{ project.title }}</strong>
								<span :class="$style.slideBody">{{ metaOf('SECTEUR') || metaOf('CLIENT') }}</span>
							</span>
							<span :class="$style.iso" aria-hidden="true">
								<span
									v-for="(image, i) in project.deliverables.slice(0, 3)"
									:key="i"
									:class="$style.isoCard"
									:style="{ '--i': i }"
								>
									<img :src="image.src" alt="" />
								</span>
							</span>
						</button>
						<div :class="$style.slides" :data-look="look">
							<button
								v-for="(image, i) in project.deliverables"
								:key="i"
								type="button"
								:class="[$style.slide, i % 2 === 1 && $style.slideFlip]"
								:data-test-id="`portfolio-deliverable-${i}`"
								@click="lightbox = i"
							>
								<svg :class="$style.deco" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
									<polyline v-if="i % 2" points="100,18 80,18 74,26 46,26" />
									<polyline v-else points="0,18 20,18 26,26 54,26" />
								</svg>
								<span :class="$style.slideVisual">
									<span :class="$style.slideDevice">
										<PortfolioMockup
											:src="image.src"
											:alt="image.title ?? image.caption ?? project.title"
											:kind="image.mockup"
											:tilt="tilted ? (i % 2 ? 'left' : 'right') : undefined"
											bare
										/>
									</span>
								</span>
								<span :class="$style.slideText">
									<span :class="$style.slideNum">{{ String(i + 1).padStart(2, '0') }}{{ image.caption ? ` · ${image.caption}` : '' }}</span>
									<strong :class="$style.slideTitle">{{ image.title ?? image.caption ?? project.title }}</strong>
									<span v-if="image.text" :class="$style.slideBody">{{ image.text }}</span>
									<span :class="$style.slideCta">{{ t('Agrandir', 'Enlarge') }} <UiIcon icon="arrow-right" size="small" /></span>
								</span>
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
				<span :class="$style.nextLabel">{{ t('Projet suivant', 'Next project') }}</span>
				<span :class="$style.nextTitle">{{ nextProject.title }} <UiIcon icon="arrow-right" size="xlarge" /></span>
			</RouterLink>

			<section :class="$style.more">
				<h2 :class="$style.h2">{{ t('Plus à découvrir', 'More to explore') }}</h2>
				<div :class="$style.moreGrid">
					<PortfolioProjectCard v-for="other in others" :key="other.slug" :project="other" compact />
				</div>
				<div :class="$style.cta">
					<p>{{ t('Un projet immersif ou une application métier à concevoir ?', 'An immersive project or a business app to design?') }}</p>
					<UiButton variant="solid" size="large" :class="$style.light" :href="`mailto:${portfolioProfile.email}`">
						{{ t('Écrire à Elise', 'Email Elise') }}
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
					<UiIconButton icon="x" variant="ghost" size="large" :class="[$style.lbBtn, $style.lbClose]" :aria-label="t('Fermer', 'Close')" @click="lightbox = null" />
					<UiIconButton icon="arrow-left" variant="ghost" size="large" :class="[$style.lbBtn, $style.lbPrev]" :aria-label="t('Précédent', 'Previous')" @click="step(-1)" />
					<figure :class="$style.lbFigure">
						<img :src="shown.src" :alt="shown.caption ?? project.title" />
						<figcaption>
							{{ shown.caption ?? project.title }} · {{ (lightbox ?? 0) + 1 }} / {{ project.deliverables.length }}
						</figcaption>
					</figure>
					<UiIconButton icon="arrow-right" variant="ghost" size="large" :class="[$style.lbBtn, $style.lbNext]" :aria-label="t('Suivant', 'Next')" @click="step(1)" />
				</div>
			</Transition>
		</template>

		<section v-else :class="$style.missing">
			<h2 :class="$style.h2">{{ t('Projet introuvable.', 'Project not found.') }}</h2>
			<UiButton @click="$router.push({ name: 'PortfolioHome' })">{{ t('Retour aux réalisations', 'Back to work') }}</UiButton>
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

// Deliverables as presentation slides: a light board per visual, the device turned toward its story.
.cover,
.slide {
	--board-ink: #13204a;
	position: relative;
	display: grid;
	align-items: center;
	width: 100%;
	padding: 0;
	border: 0;
	border-radius: 28px;
	overflow: hidden;
	isolation: isolate;
	background: radial-gradient(90% 90% at 25% 15%, #f8fafc 0%, #e9edf3 60%, #dfe4ec 100%);
	color: var(--board-ink);
	font: inherit;
	text-align: left;
	cursor: zoom-in;

	// Dot texture in a corner.
	&::before {
		content: '';
		position: absolute;
		right: 4%;
		bottom: 6%;
		z-index: -1;
		width: 22%;
		height: 26%;
		background-image: radial-gradient(rgba(19, 32, 74, 0.16) 1.2px, transparent 1.4px);
		background-size: 14px 14px;
	}
}

.cover {
	grid-template-columns: 40% 1fr;
	aspect-ratio: 16 / 9;
	margin-bottom: var(--spacing--lg);
}

.coverText {
	display: flex;
	flex-direction: column;
	gap: var(--spacing--xs);
	padding-left: 56px;
}

.coverTitle {
	font-size: 64px;
	line-height: 1.05;
	font-weight: 800;
	letter-spacing: -0.04em;
	color: var(--board-ink);
}

// Isometric stack of the first deliverables.
.iso {
	position: absolute;
	top: 50%;
	right: -8%;
	width: 68%;
	aspect-ratio: 1.3;
	transform: translateY(-46%) rotateX(54deg) rotateZ(-36deg);
	transform-style: preserve-3d;
	pointer-events: none;
}

.isoCard {
	position: absolute;
	left: calc(var(--i) * 15%);
	top: calc(var(--i) * -12%);
	width: 64%;
	aspect-ratio: 16 / 10;
	padding: 1.2%;
	border-radius: 10px;
	background: #fff;
	box-shadow: -18px 26px 40px -10px rgba(19, 32, 74, 0.35);
	transform: translateZ(calc(var(--i) * 46px));
	transition: transform 500ms ease;

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
		border-radius: 6px;
	}
}

.cover:hover .isoCard {
	transform: translateZ(calc(var(--i) * 70px));
}

.slides {
	display: flex;
	flex-direction: column;
	gap: var(--spacing--lg);
}

.slide {
	grid-template-columns: 58% 42%;
	aspect-ratio: 16 / 10;
}

.slideFlip {
	grid-template-columns: 42% 58%;

	.slideVisual {
		order: 2;
	}

	.slideDevice {
		inset: 8% -14% 8% 0;
	}

	.slideText {
		padding: 0 var(--spacing--xs) 0 56px;
	}
}

.slideVisual {
	position: relative;
	height: 100%;
}

// Wider than its half: the device bleeds off the slide's edge.
.slideDevice {
	position: absolute;
	inset: 8% 0 8% -14%;
}

.slideText {
	display: flex;
	flex-direction: column;
	gap: var(--spacing--xs);
	padding: 0 56px 0 var(--spacing--xs);
}

.slideNum {
	font-size: var(--font-size--2xs);
	font-weight: var(--font-weight--bold);
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--accent-strong);
}

.slideTitle {
	font-size: 34px;
	line-height: 1.08;
	font-weight: 800;
	letter-spacing: -0.025em;
	color: var(--board-ink);
}

.slideBody {
	max-width: 34ch;
	font-size: var(--font-size--md);
	line-height: 1.6;
	color: #4a5878;
}

.slideCta {
	display: inline-flex;
	align-items: center;
	gap: var(--spacing--4xs);
	margin-top: var(--spacing--2xs);
	font-size: var(--font-size--xs);
	font-weight: var(--font-weight--bold);
	color: var(--board-ink);
	opacity: 0.5;
	transition: opacity var(--duration--snappy) ease;
}

.slide:hover .slideCta {
	opacity: 1;
}

.deco {
	position: absolute;
	inset: 0;
	z-index: -1;
	width: 100%;
	height: 100%;
	pointer-events: none;

	polyline {
		fill: none;
		stroke: var(--accent-strong);
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
		opacity: 0.55;
	}
}

@media (max-width: 900px) {
	.cover,
	.slide,
	.slideFlip {
		grid-template-columns: 1fr;
		aspect-ratio: auto;
	}

	.slideVisual {
		height: 320px;
		order: 0 !important;
	}

	.slideDevice,
	.slideFlip .slideDevice {
		inset: 4%;
	}

	.slideText,
	.slideFlip .slideText,
	.coverText {
		padding: var(--spacing--lg);
	}

	.iso {
		display: none;
	}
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


// Presentation looks, picked with ?look=: tilt (default), flat, iso, night.
.slides[data-look='flat'] .slide {
	background: linear-gradient(160deg, #f6f3ee, #ebe5dc);
}

.slides[data-look='flat'] .slideDevice,
.slides[data-look='flat'] .slideFlip .slideDevice {
	inset: 10% 6%;
}

.slides[data-look='iso'] .slide {
	background: radial-gradient(90% 90% at 30% 20%, #f5f3ff, #e7e3f8 60%, #dcd6f2);
}

.slides[data-look='iso'] .slideDevice,
.slides[data-look='iso'] .slideFlip .slideDevice {
	inset: 4% 2%;
	transform: rotateX(48deg) rotateZ(-30deg) scale(0.92);
	transform-style: preserve-3d;
}

.slides[data-look='iso'] .slideFlip .slideDevice {
	transform: rotateX(48deg) rotateZ(30deg) scale(0.92);
}

.slides[data-look='night'] .slide,
.cover[data-look='night'] {
	--board-ink: #fff;
	background: radial-gradient(90% 90% at 25% 15%, #24357a, #13204a 60%, #0b1433);
}

.slides[data-look='night'] .slideBody,
.cover[data-look='night'] .slideBody {
	color: rgba(255, 255, 255, 0.7);
}

.slides[data-look='night'] .slide::before,
.cover[data-look='night']::before {
	opacity: 0.25;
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
