export type Category = 'LAPTOP' | 'CAMERA' | 'AUDIO';
export const CATEGORY_LABELS: Record<Category, string> = {
  LAPTOP: 'Ordinateurs',
  CAMERA: 'Caméras',
  AUDIO: 'Audio',
};
export interface User { id: number; email: string; name: string; role: 'STUDENT' | 'ADMIN' }
export interface Item { id: number; name: string; category: Category; available: boolean }
export interface Page<T> { data: T[]; total: number; page: number; limit: number }
export interface Loan {
  id: number; userId: number; itemId: number;
  borrowedAt: string; dueAt: string; returnedAt: string | null;
  item: { id: number; name: string; category: Category };
}
