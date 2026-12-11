// Site content lives in /content (JSON), editable from /admin (Decap CMS) or by hand.
// Each file holds the French text, and its "en" block the English one.
import { reactive, watch } from 'vue';
import site from '../../../content/site.json';
import { portfolioLang } from './portfolio.i18n';

// How a deliverable is presented: in a device, as a printed sheet, or staged as is (already a mockup).
export type PortfolioMockupKind = 'laptop' | 'browser' | 'tablet' | 'display' | 'print' | 'stage';
export type PortfolioImage = { src: string; caption?: string; mockup?: PortfolioMockupKind; title?: string; text?: string };
export type PortfolioListItem = { lead?: string; text: string };
export type PortfolioTestimonial = { heading: string; quotes: string[]; author?: string; role?: string };
export type PortfolioProject = {
	order: number;
	slug: string;
	title: string;
	cover: string;
	meta: { label: string; value: string }[];
	context: string[];
	keyPoints: { icon: string; title: string; text: string }[];
	scopeIntro?: string;
	scope: PortfolioListItem[];
	deliverables: PortfolioImage[];
	testimonial?: PortfolioTestimonial;
};
type ProjectEn = Partial<Omit<PortfolioProject, 'deliverables'>> & {
	deliverables?: Array<{ caption?: string; title?: string; text?: string }>;
};
type ProjectFile = PortfolioProject & { en?: ProjectEn };

const files = import.meta.glob<ProjectFile>('../../../content/projects/*.json', { eager: true, import: 'default' });

const filled = <T,>(v: T[] | undefined): v is T[] => Array.isArray(v) && v.length > 0;
const defined = (o: Record<string, unknown> = {}) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

const raw: ProjectFile[] = Object.values(files)
	.map((p) => ({ ...p, scope: p.scope ?? [], deliverables: p.deliverables ?? [], keyPoints: p.keyPoints ?? [], context: p.context ?? [] }))
	.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

// A testimonial shows only when it has at least one real quote ("-" or "." alone do not count).
const realText = (q: unknown) => typeof q === 'string' && q.trim().replace(/^[-.\s]+$/, '') !== '';
const testimonialOf = (t: Partial<PortfolioTestimonial> | undefined, fallback: string): PortfolioTestimonial | undefined => {
	const quotes = (t?.quotes ?? []).filter(realText);
	if (!quotes.length) return undefined;
	const heading = realText(t?.heading) ? (t!.heading as string) : fallback;
	return { ...t, heading, quotes };
};
const french = ({ en: _en, ...p }: ProjectFile): PortfolioProject => ({ ...p, testimonial: testimonialOf(p.testimonial, 'témoignage.') });
// English: each field the "en" block fills replaces the French one; an empty one keeps the French.
const english = (p: ProjectFile): PortfolioProject => {
	const e = p.en ?? {};
	return {
		...french(p),
		meta: filled(e.meta) ? e.meta : p.meta,
		context: filled(e.context) ? e.context : p.context,
		keyPoints: filled(e.keyPoints) ? e.keyPoints : p.keyPoints,
		scopeIntro: e.scopeIntro || p.scopeIntro,
		scope: filled(e.scope) ? e.scope : p.scope,
		deliverables: p.deliverables.map((d, i) => ({ ...d, ...defined(e.deliverables?.[i]) })),
		testimonial: testimonialOf(e.testimonial, 'testimonial.') ?? testimonialOf(p.testimonial, 'testimonial.'),
	};
};

type Site = typeof site;
const { en: siteEn, ...siteFr } = site as Site & { en?: Partial<Site> };
const siteEnglish = {
	...siteFr,
	...defined(siteEn as Record<string, unknown>),
	profile: { ...siteFr.profile, ...defined(siteEn?.profile) },
	// À propos: each English field filled replaces the French one; the CV stays the same file.
	about: siteFr.about && { ...siteFr.about, ...defined(siteEn?.about) },
	// Regard: the photos stay the French ones; English gives the intro and one caption per photo.
	regard: siteFr.regard && {
		intro: siteEn?.regard?.intro || siteFr.regard.intro,
		photos: siteFr.regard.photos.map((p, i) => ({ ...p, caption: siteEn?.regard?.captions?.[i]?.text || p.caption })),
	},
} as typeof siteFr;

// Reactive, so every view follows the language switch.
export const portfolioSite = reactive({ ...siteFr });
export const portfolioProfile = reactive({ ...siteFr.profile });
export const portfolioProjects = reactive<PortfolioProject[]>(raw.map(french));
watch(
	portfolioLang,
	(l) => {
		const s = l === 'en' ? siteEnglish : siteFr;
		Object.assign(portfolioSite, s);
		Object.assign(portfolioProfile, s.profile);
		portfolioProjects.splice(0, portfolioProjects.length, ...raw.map(l === 'en' ? english : french));
	},
	{ immediate: true },
);

export const findPortfolioProject = (slug: string) => portfolioProjects.find((p) => p.slug === slug);
