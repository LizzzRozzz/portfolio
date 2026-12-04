// Site content lives in /content (JSON), editable from /admin (Decap CMS) or by hand.
import site from '../../../content/site.json';

export type PortfolioImage = { src: string; caption?: string };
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

const files = import.meta.glob<PortfolioProject>('../../../content/projects/*.json', { eager: true, import: 'default' });

export const portfolioProjects: PortfolioProject[] = Object.values(files)
	.map((p) => ({ ...p, scope: p.scope ?? [], deliverables: p.deliverables ?? [], keyPoints: p.keyPoints ?? [], context: p.context ?? [] }))
	.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

export const portfolioSite = site;
export const portfolioProfile = site.profile;

export const findPortfolioProject = (slug: string) => portfolioProjects.find((p) => p.slug === slug);
