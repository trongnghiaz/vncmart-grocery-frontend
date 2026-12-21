<template>
  <article
    :class="[
      'product-card group relative flex flex-col rounded-3xl bg-white p-4 shadow-[0px_4px_20px_rgba(0,0,0,0.04)] transition-all duration-300 hover:shadow-xl',
      layout === 'carousel' ? 'w-[min(76vw,280px)] shrink-0' : 'w-full min-w-0',
    ]"
  >
    <div class="absolute left-6 top-6 z-10 flex flex-col gap-2">
      <span
        v-if="discountPercent > 0"
        class="rounded-full bg-red-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-600"
      >
        -{{ discountPercent }}%
      </span>
      <span
        v-if="isOutOfStock"
        class="rounded-full bg-gray-800/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
      >
        Hết hàng
      </span>
    </div>

    <RouterLink
      :to="{ name: 'ProductDetail', params: { id: product.productId } }"
      class="mb-4 block aspect-square overflow-hidden rounded-2xl bg-gray-50"
      :aria-label="`Xem ${product.productName}`"
    >
      <img
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        :src="imageSrc"
        :alt="product.productName"
        @error="onProductImageError"
      />
    </RouterLink>

    <div class="flex flex-1 flex-col px-1">
      <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-[#2b6954]">
        {{ displayCategoryName }}
      </p>
      <RouterLink :to="{ name: 'ProductDetail', params: { id: product.productId } }">
        <h3
          class="mb-2 line-clamp-2 min-h-[2.75rem] text-base font-bold text-gray-800 transition-colors hover:text-[#006c49]"
        >
          {{ product.productName }}
        </h3>
      </RouterLink>

      <div v-if="product.ratingAverage > 0" class="mb-3 flex items-center gap-1">
        <span class="material-symbols-outlined style-filled text-sm text-amber-400">star</span>
        <span class="text-sm font-semibold text-gray-800">{{ product.ratingAverage.toFixed(1) }}</span>
      </div>

      <div class="mt-auto flex items-center justify-between gap-2 pt-2">
        <div class="min-w-0">
          <div class="text-lg font-bold text-[#006c49]">{{ formatVnd(product.price) }}</div>
          <div
            v-if="product.originalPrice && product.originalPrice > product.price"
            class="text-sm text-gray-400 line-through"
          >
            {{ formatVnd(product.originalPrice) }}
          </div>
        </div>
        <button
          type="button"
          :disabled="isOutOfStock || isAdding"
          :aria-label="`Thêm ${product.productName} vào giỏ hàng`"
          :title="addError || (isOutOfStock ? 'Sản phẩm đã hết hàng' : 'Thêm vào giỏ hàng')"
          :class="[
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50',
            added ? 'bg-[#2b6954]' : 'bg-[#006c49] hover:bg-[#00563a]',
          ]"
          @click="handleAddToCart"
        >
          <span
            v-if="isAdding"
            class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
          />
          <span v-else class="material-symbols-outlined">
            {{ added ? 'check_circle' : 'add_shopping_cart' }}
          </span>
        </button>
      </div>

      <p v-if="addError" class="mt-2 text-xs font-medium text-red-600">{{ addError }}</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { ProductDto } from '@/types/api';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import {
  calculateDiscountPercent,
  formatVnd,
  onProductImageError,
  resolveProductImage,
} from '@/utils/customerProduct';
import { extractErrorMessage } from '@/utils/adminFormat';

const props = withDefaults(
  defineProps<{
    product: ProductDto;
    layout?: 'carousel' | 'grid';
    categoryName?: string;
    // Home endpoint (/api/home/category-products) currently omits stockQuantity/isAvailable mapping.
    enforceStock?: boolean;
  }>(),
  {
    layout: 'grid',
    categoryName: '',
    enforceStock: true,
  },
);

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

const added = ref(false);
const isAdding = ref(false);
const addError = ref<string | null>(null);
let addedTimer: number | null = null;

const imageSrc = computed(() => resolveProductImage(props.product.thumbnailUrl));
const displayCategoryName = computed(
  () => props.product.categoryName || props.categoryName || 'VNC Mart',
);
const discountPercent = computed(() =>
  calculateDiscountPercent(props.product.price, props.product.originalPrice),
);
const isOutOfStock = computed(
  () => props.enforceStock && (!props.product.isAvailable || props.product.stockQuantity <= 0),
);

async function handleAddToCart() {
  if (isAdding.value || isOutOfStock.value) {
    return;
  }

  if (!authStore.isAuthenticated) {
    router.push({ name: 'Login', query: { redirect: route.fullPath } });
    return;
  }

  isAdding.value = true;
  addError.value = null;

  try {
    await cartStore.addItem(props.product.productId, 1);
    added.value = true;
    if (addedTimer !== null) {
      window.clearTimeout(addedTimer);
    }
    addedTimer = window.setTimeout(() => {
      added.value = false;
    }, 2000);
  } catch (err) {
    addError.value = extractErrorMessage(err, 'Không thể thêm vào giỏ hàng.');
  } finally {
    isAdding.value = false;
  }
}

onBeforeUnmount(() => {
  if (addedTimer !== null) {
    window.clearTimeout(addedTimer);
  }
});
</script>

<style scoped>
.style-filled {
  font-variation-settings: 'FILL' 1;
}
</style>
