import { ref } from 'vue';

export type Toast = { id: number; title: string; message?: string; type?: 'success' | 'error' | 'info' };
export const toasts = ref<Toast[]>([]);
let next = 1;

export function useToast() {
	return {
		showToast(t: Omit<Toast, 'id'>) {
			const id = next++;
			toasts.value.push({ id, ...t });
			setTimeout(() => (toasts.value = toasts.value.filter((x) => x.id !== id)), 3000);
		},
	};
}
