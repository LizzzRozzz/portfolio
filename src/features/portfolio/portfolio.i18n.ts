// Language of the portfolio: ?lang= in the address, else the visitor's last choice, else their browser's language.
import { ref, watch } from 'vue';

export type PortfolioLang = 'fr' | 'en';
const KEY = 'portfolio-lang';
const isLang = (v: unknown): v is PortfolioLang => v === 'fr' || v === 'en';

function initialLang(): PortfolioLang {
	const fromUrl = new URLSearchParams(window.location.search).get('lang');
	if (isLang(fromUrl)) return fromUrl;
	const saved = window.localStorage.getItem(KEY);
	if (isLang(saved)) return saved;
	// Automatic: French for French-speaking browsers, English for everyone else.
	const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
	return langs.some((l) => l?.toLowerCase().startsWith('fr')) ? 'fr' : 'en';
}

export const portfolioLang = ref<PortfolioLang>(initialLang());

export function setPortfolioLang(l: PortfolioLang) {
	portfolioLang.value = l;
	window.localStorage.setItem(KEY, l);
}

watch(portfolioLang, (l) => (document.documentElement.lang = l), { immediate: true });

// Picks the French or English text for the current language.
export const t = (fr: string, en: string) => (portfolioLang.value === 'en' ? en : fr);
