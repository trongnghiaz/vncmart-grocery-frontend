import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { CategoryDto } from '@/types/api';
import { categoryService } from '@/services/customer.service';
import { extractErrorMessage } from '@/utils/adminFormat';

export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<CategoryDto[]>([]);
  const isLoaded = ref(false);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function fetchCategories(force = false): Promise<CategoryDto[]> {
    if (isLoaded.value && !force) {
      return categories.value;
    }

    isLoading.value = true;
    error.value = null;

    try {
      const all = await categoryService.getAll();
      // Backend GET /api/category does not filter by IsVisible yet.
      categories.value = all
        .filter((category) => category.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);
      isLoaded.value = true;
      return categories.value;
    } catch (err) {
      error.value = extractErrorMessage(err, 'Không thể tải danh mục sản phẩm.');
      return categories.value;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    categories,
    isLoaded,
    isLoading,
    error,
    fetchCategories,
  };
});
