<script setup lang="ts">
import { ref } from 'vue';
import type { PortfolioMockupKind } from './portfolio.data';

// Presents a raw deliverable as a packshot: the image in a device or as a printed sheet, on a studio backdrop.
// bare: no studio backdrop (the slide is the backdrop); tilt: which way the device turns, in 3D.
const props = withDefaults(
	defineProps<{ src: string; alt?: string; kind?: PortfolioMockupKind; bare?: boolean; tilt?: 'left' | 'right' }>(),
	{ alt: '', kind: 'print', bare: false, tilt: undefined },
);

// Natural ratio, for the kinds that keep the whole image (browser, print, stage).
const ratio = ref(1.5);
function onLoad(e: Event) {
	const img = e.target as HTMLImageElement;
	if (img.naturalWidth && img.naturalHeight) ratio.value = img.naturalWidth / img.naturalHeight;
}
</script>

<template>
	<div :class="[$style.stage, props.bare && $style.bare]" :style="{ '--r': ratio }" :data-mockup="props.kind" :data-tilt="props.tilt">
		<div v-if="props.kind === 'laptop'" :class="$style.laptopWrap">
			<div :class="$style.lid">
				<span :class="$style.camera" />
				<div :class="$style.screen"><img :src="src" :alt="alt" loading="lazy" @load="onLoad" /></div>
			</div>
			<div :class="$style.base"><span :class="$style.notch" /></div>
		</div>

		<div v-else-if="props.kind === 'tablet'" :class="$style.tabletBody">
			<div :class="$style.screen"><img :src="src" :alt="alt" loading="lazy" @load="onLoad" /></div>
		</div>

		<div v-else-if="props.kind === 'display'" :class="$style.displayWrap">
			<div :class="$style.monitor">
				<div :class="$style.screen"><img :src="src" :alt="alt" loading="lazy" @load="onLoad" /></div>
			</div>
			<span :class="$style.neck" />
			<span :class="$style.foot" />
		</div>

		<div v-else-if="props.kind === 'browser'" :class="$style.window">
			<div :class="$style.bar"><i /><i /><i /><span :class="$style.url" /></div>
			<img :src="src" :alt="alt" loading="lazy" @load="onLoad" />
		</div>

		<div v-else-if="props.kind === 'print'" :class="$style.sheetWrap">
			<span :class="$style.sheetBack" />
			<div :class="$style.sheet"><img :src="src" :alt="alt" loading="lazy" @load="onLoad" /></div>
		</div>

		<img v-else :class="$style.object" :src="src" :alt="alt" loading="lazy" @load="onLoad" />
	</div>
</template>

<style lang="scss" module>
.stage {
	--r: 1.5;
	position: relative;
	display: grid;
	place-items: center;
	width: 100%;
	height: 100%;
	container-type: size;
	overflow: hidden;
	isolation: isolate;
	// Seamless studio backdrop, lit from above.
	background:
		radial-gradient(ellipse 70% 60% at 50% 30%, #ffffff 0%, rgba(255, 255, 255, 0) 70%),
		linear-gradient(180deg, #ececee 0%, #dcdce0 62%, #cfcfd4 100%);

	// Floor contact shadow.
	&::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 7%;
		z-index: -1;
		width: 70%;
		height: 9%;
		transform: translateX(-50%);
		background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0) 70%);
		filter: blur(6px);
	}

	img {
		display: block;
	}
}

.screen {
	position: relative;
	overflow: hidden;
	background: #fff;

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
	}

	// Glass reflection.
	&::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(115deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 38%);
		pointer-events: none;
	}
}

/* Laptop */
.laptopWrap {
	width: min(80cqw, 112cqh);
	display: flex;
	flex-direction: column;
	align-items: center;
	transition: transform 400ms ease;
}

.lid {
	position: relative;
	width: 100%;
	padding: 3.2% 3.2% 4%;
	border-radius: 3.5% / 5.5%;
	background: linear-gradient(180deg, #2b2b2f, #111113);
	box-shadow: inset 0 0 0 1.5px #3c3c41, 0 30px 50px -28px rgba(0, 0, 0, 0.55);

	.screen {
		aspect-ratio: 16 / 10;
		border-radius: 0.6%;
	}
}

.camera {
	position: absolute;
	top: 1.3%;
	left: 50%;
	width: 0.8%;
	aspect-ratio: 1;
	border-radius: 50%;
	transform: translateX(-50%);
	background: #3d3d44;
}

.base {
	position: relative;
	width: 114%;
	height: calc(min(80cqw, 112cqh) * 0.032);
	border-radius: 0 0 40% 40% / 0 0 100% 100%;
	background: linear-gradient(180deg, #e7e7ea 0%, #b9b9bf 55%, #8d8d94 100%);
	box-shadow: 0 18px 24px -14px rgba(0, 0, 0, 0.45);
}

.notch {
	position: absolute;
	top: 0;
	left: 50%;
	width: 14%;
	height: 38%;
	transform: translateX(-50%);
	border-radius: 0 0 8px 8px;
	background: linear-gradient(180deg, #a3a3aa, #c7c7cc);
}

/* Tablet (landscape) */
.tabletBody {
	width: min(78cqw, 98cqh);
	padding: 2.6%;
	border-radius: 4.5% / 6%;
	background: #18181b;
	box-shadow: inset 0 0 0 2px #3a3a40, 0 34px 50px -26px rgba(0, 0, 0, 0.55);
	transform: perspective(1600px) rotateX(6deg) rotateZ(-2deg);
	transition: transform 400ms ease;

	.screen {
		aspect-ratio: 4 / 3;
		border-radius: 1.6%;
	}
}

/* Presentation display */
.displayWrap {
	width: min(80cqw, 104cqh);
	display: flex;
	flex-direction: column;
	align-items: center;
	transition: transform 400ms ease;
}

.monitor {
	width: 100%;
	padding: 1.4%;
	border-radius: 1.6%;
	background: linear-gradient(180deg, #2a2a2e, #141416);
	box-shadow: 0 30px 44px -28px rgba(0, 0, 0, 0.6);

	.screen {
		aspect-ratio: 16 / 9;
	}
}

.neck {
	width: 16%;
	height: calc(min(80cqw, 104cqh) * 0.1);
	background: linear-gradient(90deg, #a8a8ae, #e4e4e7 50%, #a8a8ae);
	clip-path: polygon(12% 0, 88% 0, 100% 100%, 0 100%);
}

.foot {
	width: 34%;
	height: calc(min(80cqw, 104cqh) * 0.016);
	border-radius: 2px 2px 6px 6px;
	background: linear-gradient(180deg, #e4e4e7, #9c9ca3);
	box-shadow: 0 10px 16px -8px rgba(0, 0, 0, 0.5);
}

/* Browser window */
.window {
	width: min(86cqw, calc((80cqh - 26px) * var(--r)));
	border-radius: 10px;
	overflow: hidden;
	background: #fff;
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 40px 60px -30px rgba(0, 0, 0, 0.5);
	transform: perspective(1800px) rotateY(-7deg) rotateX(3deg);
	transition: transform 400ms ease;

	img {
		width: 100%;
		height: auto;
	}
}

.bar {
	display: flex;
	align-items: center;
	gap: 6px;
	height: 26px;
	padding: 0 10px;
	background: #f1f1f3;
	border-bottom: 1px solid #e2e2e6;

	i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: #ff5f57;

		&:nth-child(2) {
			background: #febc2e;
		}

		&:nth-child(3) {
			background: #28c840;
		}
	}
}

.url {
	flex: 1;
	max-width: 46%;
	height: 13px;
	margin: 0 auto;
	border-radius: 7px;
	background: #e3e3e8;
}

/* Printed sheet (workshops, documents, boards) */
.sheetWrap {
	position: relative;
	width: min(78cqw, calc(76cqh * var(--r)));
	transform: rotate(-2deg);
	transition: transform 400ms ease;
}

.sheet,
.sheetBack {
	border-radius: 3px;
	background: #fff;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12), 0 26px 40px -22px rgba(0, 0, 0, 0.5);
}

.sheet {
	position: relative;
	padding: 2.2%;

	img {
		width: 100%;
		height: auto;
	}
}

.sheetBack {
	position: absolute;
	inset: 0;
	transform: rotate(4deg) translate(2%, 1%);
	background: #f6f6f7;
}

/* Already presented (an existing mockup): just stage it */
.object {
	max-width: 84cqw;
	max-height: 84cqh;
	object-fit: contain;
	filter: drop-shadow(0 26px 26px rgba(0, 0, 0, 0.28));
	transition: transform 400ms ease;
}

.bare {
	background: none;

	&::after {
		bottom: 3%;
		width: 80%;
		opacity: 0.8;
	}
}

// Devices turned in 3D, facing the slide's text.
.stage[data-tilt='right'] {
	.laptopWrap,
	.displayWrap {
		transform: perspective(2000px) rotateY(20deg) rotateX(8deg) rotateZ(-1deg);
	}

	.tabletBody {
		transform: perspective(1800px) rotateX(14deg) rotateY(18deg) rotateZ(-4deg);
	}

	.window {
		transform: perspective(1800px) rotateY(16deg) rotateX(6deg);
	}

	.sheetWrap {
		transform: perspective(1800px) rotateY(14deg) rotateX(8deg) rotateZ(-3deg);
	}

	.object {
		transform: perspective(1800px) rotateY(12deg) rotateX(4deg);
	}
}

.stage[data-tilt='left'] {
	.laptopWrap,
	.displayWrap {
		transform: perspective(2000px) rotateY(-20deg) rotateX(8deg) rotateZ(1deg);
	}

	.tabletBody {
		transform: perspective(1800px) rotateX(14deg) rotateY(-18deg) rotateZ(4deg);
	}

	.window {
		transform: perspective(1800px) rotateY(-16deg) rotateX(6deg);
	}

	.sheetWrap {
		transform: perspective(1800px) rotateY(-14deg) rotateX(8deg) rotateZ(3deg);
	}

	.object {
		transform: perspective(1800px) rotateY(-12deg) rotateX(4deg);
	}
}

:global(button:hover) .stage {
	.laptopWrap,
	.displayWrap,
	.object {
		transform: translateY(-6px) scale(1.015);
	}

	.tabletBody {
		transform: perspective(1600px) rotateX(0deg) rotateZ(0deg) scale(1.02);
	}

	.window {
		transform: perspective(1800px) rotateY(0deg) rotateX(0deg) scale(1.01);
	}

	.sheetWrap {
		transform: rotate(0deg) scale(1.02);
	}
}
</style>
