<template>
  <div class="space-y-10">
    <section
      class="relative mt-4 flex min-h-90 items-center overflow-hidden bg-[#006c49] sm:min-h-[420px]"
    >
      <div class="absolute inset-0 z-0">
        <div
          class="h-full w-full bg-cover bg-center opacity-80 mix-blend-overlay"
          style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuBTSmdSdMJPGEQ2Xvn4mpYk-VvuOWwTmygMs3uzZjCioYXpSZDhUEAzKDU7pMEZHjJAA9QNCML0W08hO4I3UMdQYimR591iKKSG8INrmOjhFLwhf2O4jdzo60ADM2YW6ouRhZUcPf-DIIJH4V2VYQK-hpAmaZ693j3Rlf4RnmTdw9SZar755wEhT865SqKJwHQngIimXDwK2zS9WvkpbhCZ9KBiYpMwQ8wRUuhI4SwrM1zdM3HHqhfwBS6JVwADR_sb5aph9l6WZ1GG')"
        ></div>
        <div class="absolute inset-0 bg-gradient-to-r from-[#006c49] via-[#006c49]/70 to-transparent"></div>
      </div>
      <div class="relative z-10 max-w-2xl px-6 py-12 sm:px-12">
        <span
          class="mb-6 inline-block rounded-full bg-[#6ffbbe] px-4 py-1.5 text-xs font-semibold text-[#002113]"
          >Thực phẩm tươi mỗi ngày</span
        >
        <h1 class="mb-6 text-3xl font-bold leading-tight text-white sm:text-4xl">
          Thực phẩm tươi ngon giao tận cửa nhà bạn.
        </h1>
        <p class="mb-8 max-w-md text-base text-[#6ffbbe]/90 sm:text-lg">
          Sản phẩm được tuyển chọn kỹ lưỡng mỗi ngày từ nhà cung cấp uy tín, giao nhanh tiện lợi.
        </p>
        <RouterLink
          :to="{ name: 'Products' }"
          class="inline-block rounded-xl bg-white px-8 py-4 font-bold text-[#006c49] shadow-lg transition-all hover:shadow-[#006c49]/20 active:scale-95"
        >
          Mua sắm ngay
        </RouterLink>
      </div>
      <div class="float-element absolute right-12 top-1/2 hidden -translate-y-1/2 xl:block">
        <div class="glass-panel flex items-center gap-4 rounded-3xl p-6 shadow-xl">
          <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
            <span class="material-symbols-outlined text-4xl text-[#006c49]">rocket_launch</span>
          </div>
          <div>
            <div class="font-semibold text-gray-800">Giao nhanh</div>
            <div class="text-sm text-gray-500">Tươi ngon tận nơi</div>
          </div>
        </div>
      </div>
    </section>

    <div v-if="isLoading" class="space-y-8 px-4 sm:px-8">
      <div v-for="n in 2" :key="n" class="space-y-4">
        <div class="h-8 w-56 animate-pulse rounded-lg bg-emerald-100" />
        <div class="flex gap-6 overflow-hidden">
          <div
            v-for="i in 4"
            :key="i"
            class="h-80 w-[min(76vw,280px)] shrink-0 animate-pulse rounded-3xl bg-white shadow-sm"
          />
        </div>
      </div>
    </div>

    <div
      v-else-if="errorMessage"
      class="mx-4 rounded-2xl border border-red-100 bg-red-50 p-8 text-center sm:mx-8"
    >
      <p class="font-semibold text-red-700">{{ errorMessage }}</p>
      <button
        type="button"
        class="mt-4 rounded-xl bg-[#006c49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00563a]"
        @click="loadHomeCatalog"
      >
        Thử lại
      </button>
    </div>

    <div
      v-else-if="visibleSections.length === 0"
      class="mx-4 rounded-2xl bg-white p-10 text-center text-gray-500 sm:mx-8"
    >
      Chưa có sản phẩm nào để hiển thị.
    </div>

    <template v-else>
      <section
        v-for="category in visibleSections"
        :key="category.categoryId"
        class="product-section"
        :aria-labelledby="`category-${category.categoryId}`"
      >
        <div class="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 :id="`category-${category.categoryId}`" class="text-2xl font-bold text-[#006c49]">
              {{ category.categoryName || 'Danh mục sản phẩm' }}
            </h2>
            <p class="mt-1 text-sm text-gray-500">
              {{ category.productCount }} sản phẩm đang có sẵn
            </p>
          </div>
          <RouterLink
            :to="{ name: 'Products', query: { categoryId: String(category.categoryId) } }"
            class="flex shrink-0 items-center gap-1 font-semibold text-[#006c49] hover:underline"
          >
            Xem tất cả
            <span class="material-symbols-outlined text-xl">arrow_forward</span>
          </RouterLink>
        </div>

        <div
          class="product-row hide-scrollbar"
          tabindex="0"
          :aria-label="`Sản phẩm thuộc ${category.categoryName || 'danh mục'}`"
        >
          <ProductCard
            v-for="product in category.products"
            :key="product.productId"
            :product="product"
            :category-name="category.categoryName || ''"
            :enforce-stock="false"
            layout="carousel"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import ProductCard from '@/components/customer/ProductCard.vue';
import { homeService } from '@/services/customer.service';
import type { HomeCategoryProductsDto } from '@/types/api';
import { extractErrorMessage } from '@/utils/adminFormat';

const sections = ref<HomeCategoryProductsDto[]>([]);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

// Defensive filter because backend HomeService does not filter p.IsVisible yet.
const visibleSections = computed(() =>
  sections.value
    .map((category) => ({
      ...category,
      products: category.products.filter((product) => product.isVisible !== false).slice(0, 6),
    }))
    .filter((category) => category.products.length > 0),
);

async function loadHomeCatalog() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    sections.value = await homeService.getCategoryProducts();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách sản phẩm trang chủ.');
  } finally {
    isLoading.value = false;
  }
}

onMounted(loadHomeCatalog);
</script>

<style scoped>
.glass-panel {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.float-element {
  animation: subtle-float 6s ease-in-out infinite;
}

.product-section {
  padding: 0 2rem;
}

.product-row {
  display: flex;
  gap: 1.5rem;
  overflow-x: auto;
  padding: 0.5rem 0 1.5rem;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}

.product-row :deep(.product-card) {
  scroll-snap-align: start;
}

.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

@keyframes subtle-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
</style>
