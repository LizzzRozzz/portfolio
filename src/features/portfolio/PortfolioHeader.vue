<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { UiIconButton } from '@/ui';
import { t } from './portfolio.i18n';

const menuOpen = ref(false);
</script>

<template>
	<header :class="$style.header" data-test-id="portfolio-header">
		<RouterLink :to="{ name: 'PortfolioHome' }" :class="$style.logo" @click="menuOpen = false">xπ</RouterLink>
		<nav v-if="menuOpen" :class="$style.nav">
			<RouterLink :to="{ name: 'PortfolioHome', hash: '#realisations' }" @click="menuOpen = false">
				{{ t('Mes réalisations', 'My work') }}
			</RouterLink>
			<RouterLink :to="{ name: 'PortfolioHome', hash: '#contact' }" @click="menuOpen = false">
				Contact
			</RouterLink>
		</nav>
		<UiIconButton
			:icon="menuOpen ? 'x' : 'menu'"
			variant="ghost"
			size="large"
			:aria-label="menuOpen ? t('Fermer le menu', 'Close menu') : t('Ouvrir le menu', 'Open menu')"
			@click="menuOpen = !menuOpen"
		/>
	</header>
</template>

<style lang="scss" module>
.header {
	position: sticky;
	top: 0;
	z-index: 5;
	display: flex;
	align-items: center;
	gap: var(--spacing--lg);
	padding: var(--spacing--sm) var(--spacing--lg);
	background: var(--background--surface);
	border-bottom: var(--border-width) solid var(--border-color);
}

.logo {
	font-size: var(--font-size--lg);
	font-weight: var(--font-weight--bold);
	color: var(--text-color);
	text-decoration: none;
	margin-right: auto;
}

.nav {
	display: flex;
	gap: var(--spacing--lg);

	a {
		color: var(--text-color);
		font-size: var(--font-size--sm);
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}
}
</style>
