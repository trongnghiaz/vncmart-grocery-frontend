<template>
  <div class="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8">
    <header class="space-y-2">
      <p class="text-sm font-semibold uppercase tracking-wider text-[#2b6954]">VNC Mart</p>
      <h1 class="text-3xl font-bold text-[#006c49]">
        {{ selectedCategory?.categoryName ?? 'Tất cả sản phẩm' }}
      </h1>
      <p class="text-gray-500">
        {{ selectedCategory?.description || 'Khám phá các sản phẩm tươi ngon theo từng danh mục.' }}
      </p>
    </header>

    <form class="flex max-w-xl gap-2" role="search" @submit.prevent="submitSearch">
      <input
        v-model.trim="searchTerm"
        class="h-11 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
        type="search"
        placeholder="Tìm theo tên hoặc mã sản phẩm..."
      />
      <button
        type="submit"
        class="rounded-xl bg-[#006c49] px-5 font-semibold text-white transition hover:bg-[#00563a]"
      >
        Tìm kiếm
      </button>
    </form>

    <nav class="hide-scrollbar flex gap-3 overflow-x-auto pb-2" aria-label="Lọc theo danh mục">
      <button
        type="button"
        class="shrink-0 rounded-full border px-5 py-2 text-sm font-semibold transition"
        :class="
          !categoryId
            ? 'border-[#006c49] bg-[#006c49] text-white'
            : 'border-gray-200 bg-white text-gray-600 hover:border-[#006c49]'
        "
        @click="selectCategory(null)"
      >
        Tất cả
      </button>
      <button
        v-for="category in catalogStore.categories"
        :key="category.categoryId"
        type="button"
        class="shrink-0 rounded-full border px-5 py-2 text-sm font-semibold transition"
        :class="
          categoryId === category.categoryId
            ? 'border-[#006c49] bg-[#006c49] text-white'
            : 'border-gray-200 bg-white text-gray-600 hover:border-[#006c49]'
        "
        @click="selectCategory(category.categoryId)"
      >
        {{ category.categoryName }}
      </button>
    </nav>

    <div v-if="isLoading" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="i in 8" :key="i" class="h-80 animate-pulse rounded-3xl bg-white shadow-sm" />
    </div>

    <div
      v-else-if="errorMessage"
      class="rounded-2xl border border-red-100 bg-red-50 p-8 text-center"
    >
      <p class="font-semibold text-red-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-4 rounded-xl bg-[#006c49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00563a]"
        @click="fetchProducts"
      >
        Thử lại
      </button>
    </div>

    <template v-else>
      <p class="text-sm text-gray-500">Tìm thấy {{ totalCount }} sản phẩm</p>

      <div
        v-if="products.length"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        <ProductCard v-for="product in products" :key="product.productId" :product="product" />
      </div>

      <p v-else class="rounded-2xl bg-white p-8 text-center text-gray-500">
        Không tìm thấy sản phẩm phù hợp. Vui lòng thử danh mục hoặc từ khóa khác.
      </p>

      <nav
        v-if="totalPages > 1"
        class="flex flex-wrap items-center justify-center gap-2 pt-4"
        aria-label="Phân trang sản phẩm"
      >
        <button
          type="button"
          class="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#006c49] disabled:opacity-40"
          :disabled="pageNumber <= 1"
          @click="goToPage(pageNumber - 1)"
        >
          Trước
        </button>

        <button
          v-for="page in visiblePages"
          :key="page"
          type="button"
          class="h-10 min-w-10 rounded-xl border px-3 text-sm font-semibold transition"
          :class="
            page === pageNumber
              ? 'border-[#006c49] bg-[#006c49] text-white'
              : 'border-gray-200 bg-white text-gray-700 hover:border-[#006c49]'
          "
          @click="goToPage(page)"
        >
          {{ page }}
        </button>

        <button
          type="button"
          class="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#006c49] disabled:opacity-40"
          :disabled="pageNumber >= totalPages"
          @click="goToPage(pageNumber + 1)"
        >
          Sau
        </button>
      </nav>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ProductCard from '@/components/customer/ProductCard.vue';
import { productService } from '@/services/customer.service';
import { useCatalogStore } from '@/stores/catalog';
import type { ProductDto } from '@/types/api';
import { extractErrorMessage } from '@/utils/adminFormat';

const PAGE_SIZE = 12;

const route = useRoute();
const router = useRouter();
const catalogStore = useCatalogStore();

const products = ref<ProductDto[]>([]);
const totalCount = ref(0);
const totalPages = ref(0);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

const searchTerm = ref(typeof route.query.search === 'string' ? route.query.search : '');

const categoryId = computed<number | null>(() => {
  const rawId = route.query.categoryId;
  if (typeof rawId === 'string') {
    const parsed = Number(rawId);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }

  // Fallback support for legacy ?category=<slug> links
  const slug = typeof route.query.category === 'string' ? route.query.category : '';
  if (slug) {
    const found = catalogStore.categories.find((category) => category.slug === slug);
    if (found) {
      return found.categoryId;
    }
  }

  return null;
});

const pageNumber = computed<number>(() => {
  const raw = route.query.page;
  const parsed = typeof raw === 'string' ? Number(raw) : 1;
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
});

const appliedSearch = computed(() =>
  typeof route.query.search === 'string' ? route.query.search.trim() : '',
);

const selectedCategory = computed(() =>
  categoryId.value === null
    ? null
    : catalogStore.categories.find((category) => category.categoryId === categoryId.value) ?? null,
);

const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = pageNumber.value;
  const start = Math.max(1, current - 2);
  const end = Math.min(total, start + 4);
  const pages: number[] = [];
  for (let p = Math.max(1, end - 4); p <= end; p += 1) {
    pages.push(p);
  }
  return pages;
});

async function fetchProducts() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    const result = await productService.getList({
      searchTerm: appliedSearch.value || undefined,
      categoryId: categoryId.value ?? undefined,
      pageNumber: pageNumber.value,
      pageSize: PAGE_SIZE,
    });
    products.value = result.items;
    totalCount.value = result.totalCount;
    totalPages.value = result.totalPages;
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách sản phẩm.');
    products.value = [];
    totalCount.value = 0;
    totalPages.value = 0;
  } finally {
    isLoading.value = false;
  }
}

function updateQuery(next: { categoryId?: number | null; search?: string; page?: number }) {
  const nextCategoryId = next.categoryId !== undefined ? next.categoryId : categoryId.value;
  const nextSearch = next.search !== undefined ? next.search : appliedSearch.value;
  const nextPage = next.page ?? 1;

  router.push({
    name: 'Products',
    query: {
      ...(nextCategoryId ? { categoryId: String(nextCategoryId) } : {}),
      ...(nextSearch ? { search: nextSearch } : {}),
      ...(nextPage > 1 ? { page: String(nextPage) } : {}),
    },
  });
}

function selectCategory(id: number | null) {
  updateQuery({ categoryId: id, page: 1 });
}

function submitSearch() {
  updateQuery({ search: searchTerm.value.trim(), page: 1 });
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) {
    return;
  }
  updateQuery({ page });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

watch(
  () => route.query.search,
  (search) => {
    searchTerm.value = typeof search === 'string' ? search : '';
  },
);

watch([categoryId, appliedSearch, pageNumber], () => {
  void fetchProducts();
});

onMounted(async () => {
  await catalogStore.fetchCategories();
  await fetchProducts();
});
</script>

<style scoped>
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
