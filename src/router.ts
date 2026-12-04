import { createRouter, createWebHistory } from 'vue-router';

export const router = createRouter({
	history: createWebHistory(),
	routes: [
		{ path: '/', name: 'PortfolioHome', component: () => import('./features/portfolio/PortfolioHomeView.vue') },
		{
			path: '/projet/:slug',
			name: 'PortfolioProject',
			component: () => import('./features/portfolio/PortfolioProjectView.vue'),
			props: true,
		},
		{ path: '/:pathMatch(.*)*', redirect: '/' },
	],
	scrollBehavior(to, _from, saved) {
		if (saved) return saved;
		if (to.hash) return { el: to.hash, behavior: 'smooth' };
		return { top: 0 };
	},
});
