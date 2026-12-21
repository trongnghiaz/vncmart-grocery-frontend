<template>
  <div class="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-8">
    <div v-if="isLoading" class="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div class="aspect-square animate-pulse rounded-2xl bg-white lg:col-span-6" />
      <div class="space-y-4 lg:col-span-6">
        <div class="h-6 w-32 animate-pulse rounded-full bg-emerald-100" />
        <div class="h-12 w-3/4 animate-pulse rounded-xl bg-gray-200" />
        <div class="h-10 w-1/3 animate-pulse rounded-xl bg-gray-200" />
        <div class="h-14 w-full animate-pulse rounded-xl bg-gray-200" />
      </div>
    </div>

    <div
      v-else-if="errorMessage || !product"
      class="rounded-2xl border border-gray-200 bg-white p-12 text-center"
    >
      <span class="material-symbols-outlined mb-3 text-6xl text-gray-300">inventory_2</span>
      <h1 class="text-2xl font-bold text-gray-900">
        {{ errorMessage || 'Không tìm thấy sản phẩm' }}
      </h1>
      <p class="mt-2 text-sm text-gray-500">
        Sản phẩm có thể đã ngừng kinh doanh hoặc không tồn tại.
      </p>
      <RouterLink
        :to="{ name: 'Products' }"
        class="mt-6 inline-flex rounded-xl bg-[#006c49] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#00563a]"
      >
        Quay lại danh sách sản phẩm
      </RouterLink>
    </div>

    <template v-else>
      <nav class="flex flex-wrap items-center gap-1 text-xs font-semibold text-gray-500">
        <RouterLink :to="{ name: 'Home' }" class="hover:text-[#006c49]">Trang chủ</RouterLink>
        <span class="material-symbols-outlined text-[16px]">chevron_right</span>
        <RouterLink
          :to="{
            name: 'Products',
            query: product.categoryId ? { categoryId: String(product.categoryId) } : {},
          }"
          class="hover:text-[#006c49]"
        >
          {{ product.categoryName || 'Sản phẩm' }}
        </RouterLink>
        <span class="material-symbols-outlined text-[16px]">chevron_right</span>
        <span class="text-[#006c49]">{{ product.productName }}</span>
      </nav>

      <section class="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div class="lg:col-span-6">
          <div
            class="aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
          >
            <img
              class="h-full w-full object-cover"
              :src="resolveProductImage(product.thumbnailUrl)"
              :alt="product.productName"
              @error="onProductImageError"
            />
          </div>
        </div>

        <div class="flex flex-col lg:col-span-6">
          <div class="mb-3 flex flex-wrap items-center gap-2">
            <span
              class="inline-block rounded-full bg-emerald-50 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#006c49]"
            >
              {{ product.categoryName || 'VNC Mart' }}
            </span>
            <span v-if="product.productCode" class="text-xs font-medium text-gray-400">
              Mã SP: {{ product.productCode }}
            </span>
          </div>

          <h1 class="mb-3 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
            {{ product.productName }}
          </h1>

          <div v-if="product.ratingAverage > 0" class="mb-6 flex items-center gap-2">
            <div class="flex text-amber-400">
              <span
                v-for="(icon, index) in ratingIcons"
                :key="`${icon}-${index}`"
                class="material-symbols-outlined style-filled"
              >
                {{ icon }}
              </span>
            </div>
            <span class="text-sm font-semibold text-gray-600">
              {{ product.ratingAverage.toFixed(1) }} / 5
            </span>
          </div>

          <div class="mb-6 flex flex-wrap items-baseline gap-3">
            <span class="text-4xl font-bold text-[#006c49]">{{ formatVnd(product.price) }}</span>
            <span
              v-if="product.originalPrice && product.originalPrice > product.price"
              class="text-lg text-gray-400 line-through"
            >
              {{ formatVnd(product.originalPrice) }}
            </span>
            <span
              v-if="discountPercent > 0"
              class="rounded bg-red-50 px-2 py-1 text-xs font-bold text-red-700"
            >
              -{{ discountPercent }}%
            </span>
          </div>

          <div class="mb-6">
            <div
              class="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold"
              :class="
                isInStock
                  ? 'border-emerald-100 bg-emerald-50/50 text-gray-800'
                  : 'border-red-100 bg-red-50 text-red-700'
              "
            >
              <span class="material-symbols-outlined" :class="isInStock ? 'text-[#006c49]' : 'text-red-500'">
                inventory_2
              </span>
              <span>{{ stockLabel }}</span>
            </div>
          </div>

          <div class="mb-8 space-y-4">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div class="flex w-fit items-center rounded-full border border-gray-300 bg-white p-1">
                <button
                  type="button"
                  class="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
                  :disabled="quantity <= 1 || !isInStock"
                  @click="decreaseQuantity"
                >
                  <span class="material-symbols-outlined">remove</span>
                </button>
                <span class="w-12 text-center text-xl font-semibold text-gray-900">{{ quantity }}</span>
                <button
                  type="button"
                  class="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
                  :disabled="!isInStock || quantity >= product.stockQuantity"
                  @click="increaseQuantity"
                >
                  <span class="material-symbols-outlined">add</span>
                </button>
              </div>

              <button
                type="button"
                class="flex min-h-14 flex-1 items-center justify-center rounded-xl bg-[#006c49] px-8 py-4 text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition hover:bg-[#00422b] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="!isInStock || isAdding"
                @click="addToCart(false)"
              >
                <span
                  v-if="isAdding"
                  class="mr-2 inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                />
                <span v-else class="material-symbols-outlined mr-2">
                  {{ isAdded ? 'check_circle' : 'add_shopping_cart' }}
                </span>
                {{ isAdded ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ hàng' }}
              </button>
            </div>

            <button
              type="button"
              class="min-h-14 w-full rounded-xl bg-amber-400 px-8 py-4 text-sm font-bold text-[#684000] transition hover:bg-amber-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!isInStock || isAdding"
              @click="addToCart(true)"
            >
              Mua ngay
            </button>

            <p v-if="actionError" class="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {{ actionError }}
            </p>
          </div>

          <div class="border-t border-gray-200 pt-6">
            <h2 class="mb-3 text-sm font-bold uppercase tracking-wider text-[#006c49]">
              Mô tả sản phẩm
            </h2>
            <p class="whitespace-pre-line text-base leading-7 text-gray-600">
              {{ product.description || 'Thông tin mô tả sản phẩm đang được cập nhật.' }}
            </p>
          </div>
        </div>
      </section>

      <section v-if="relatedProducts.length" class="border-t border-gray-200 pt-10">
        <h2 class="mb-6 text-2xl font-bold text-gray-900">Sản phẩm cùng danh mục</h2>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCard
            v-for="item in relatedProducts"
            :key="item.productId"
            :product="item"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ProductCard from '@/components/customer/ProductCard.vue';
import { productService } from '@/services/customer.service';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import type { ProductDetailDto, ProductDto } from '@/types/api';
import {
  calculateDiscountPercent,
  formatVnd,
  onProductImageError,
  resolveProductImage,
} from '@/utils/customerProduct';
import { extractErrorMessage } from '@/utils/adminFormat';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();

const product = ref<ProductDetailDto | null>(null);
const relatedProducts = ref<ProductDto[]>([]);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

const quantity = ref(1);
const isAdding = ref(false);
const isAdded = ref(false);
const actionError = ref<string | null>(null);
let addedTimer: number | null = null;

const isInStock = computed(
  () => Boolean(product.value && product.value.isAvailable && product.value.stockQuantity > 0),
);

const discountPercent = computed(() =>
  product.value ? calculateDiscountPercent(product.value.price, product.value.originalPrice) : 0,
);

const stockLabel = computed(() => {
  if (!product.value) return '';
  return isInStock.value
    ? `Còn hàng (${product.value.stockQuantity} sản phẩm)`
    : 'Tạm hết hàng';
});

const ratingIcons = computed(() => {
  const icons: string[] = [];
  const rating = product.value?.ratingAverage ?? 0;
  const fullStars = Math.floor(rating);

  for (let i = 0; i < fullStars; i += 1) {
    icons.push('star');
  }
  if (rating % 1 >= 0.5) {
    icons.push('star_half');
  }
  return icons;
});

async function loadProductDetail() {
  const id = Number(route.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    product.value = null;
    relatedProducts.value = [];
    errorMessage.value = 'Mã sản phẩm không hợp lệ.';
    return;
  }

  isLoading.value = true;
  errorMessage.value = null;
  actionError.value = null;
  quantity.value = 1;
  isAdded.value = false;

  try {
    const detail = await productService.getById(id);
    product.value = detail;
    void loadRelatedProducts(detail);
  } catch (err) {
    product.value = null;
    relatedProducts.value = [];
    errorMessage.value = extractErrorMessage(err, 'Không thể tải thông tin sản phẩm.');
  } finally {
    isLoading.value = false;
  }
}

async function loadRelatedProducts(detail: ProductDetailDto) {
  if (!detail.categoryId) {
    relatedProducts.value = [];
    return;
  }

  try {
    const result = await productService.getList({
      categoryId: detail.categoryId,
      pageNumber: 1,
      pageSize: 5,
    });
    relatedProducts.value = result.items
      .filter((item) => item.productId !== detail.productId)
      .slice(0, 4);
  } catch {
    relatedProducts.value = [];
  }
}

function increaseQuantity() {
  if (!product.value) return;
  quantity.value = Math.min(quantity.value + 1, product.value.stockQuantity);
}

function decreaseQuantity() {
  quantity.value = Math.max(quantity.value - 1, 1);
}

async function addToCart(redirectToCheckout: boolean) {
  if (!product.value || !isInStock.value || isAdding.value) {
    return;
  }

  if (!authStore.isAuthenticated) {
    router.push({
      name: 'Login',
      query: { redirect: redirectToCheckout ? '/checkout' : route.fullPath },
    });
    return;
  }

  isAdding.value = true;
  actionError.value = null;

  try {
    await cartStore.addItem(product.value.productId, quantity.value);
    if (redirectToCheckout) {
      router.push({ name: 'Checkout' });
      return;
    }

    isAdded.value = true;
    if (addedTimer !== null) {
      window.clearTimeout(addedTimer);
    }
    addedTimer = window.setTimeout(() => {
      isAdded.value = false;
    }, 2000);
  } catch (err) {
    actionError.value = extractErrorMessage(err, 'Không thể thêm sản phẩm vào giỏ hàng.');
  } finally {
    isAdding.value = false;
  }
}

watch(
  () => route.params.id,
  () => {
    void loadProductDetail();
  },
  { immediate: true },
);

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
