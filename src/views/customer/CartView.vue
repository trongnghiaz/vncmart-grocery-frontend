<template>
  <div class="mx-auto min-h-[716px] max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
    <div
      v-if="!authStore.isAuthenticated"
      class="mx-auto max-w-lg rounded-2xl border border-emerald-100 bg-white px-6 py-16 text-center shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
    >
      <span class="material-symbols-outlined mb-4 text-6xl text-emerald-200">lock</span>
      <h1 class="text-2xl font-bold text-gray-900">Đăng nhập để xem giỏ hàng</h1>
      <p class="mt-2 text-sm text-gray-500">
        Giỏ hàng được đồng bộ trực tiếp với tài khoản VNC Mart của bạn.
      </p>
      <RouterLink
        :to="{ name: 'Login', query: { redirect: '/cart' } }"
        class="mt-6 inline-flex rounded-xl bg-[#006c49] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#00563a]"
      >
        Đăng nhập ngay
      </RouterLink>
    </div>

    <div v-else class="flex flex-col gap-6 md:flex-row lg:gap-8">
      <section class="flex-1 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Giỏ hàng của bạn</h1>
            <p class="mt-1 text-sm font-medium text-gray-500">
              ({{ cartStore.totalQuantity }} sản phẩm)
            </p>
          </div>
          <button
            v-if="cartStore.items.length"
            type="button"
            :disabled="cartStore.isMutating"
            class="hidden rounded-xl px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-40 sm:inline-flex"
            @click="clearCart"
          >
            Xóa tất cả
          </button>
        </div>

        <p
          v-if="cartStore.error"
          class="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
        >
          {{ cartStore.error }}
        </p>

        <div
          v-if="cartStore.isLoading && cartStore.isEmpty"
          class="space-y-4"
        >
          <div v-for="i in 3" :key="i" class="h-32 animate-pulse rounded-xl bg-white" />
        </div>

        <div v-else-if="cartStore.items.length" class="space-y-4">
          <article
            v-for="item in cartStore.items"
            :key="item.cartItemId"
            class="group flex flex-col gap-4 rounded-xl border border-emerald-100/80 bg-white p-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] sm:flex-row sm:items-center"
          >
            <RouterLink
              :to="{ name: 'ProductDetail', params: { id: item.productId } }"
              class="h-28 w-full overflow-hidden rounded-xl bg-gray-100 sm:h-24 sm:w-24 sm:shrink-0"
            >
              <img
                class="h-full w-full object-cover"
                :src="resolveProductImage(item.thumbnailUrl)"
                :alt="item.productName"
                @error="onProductImageError"
              />
            </RouterLink>

            <div class="flex flex-1 flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div class="min-w-0">
                <RouterLink
                  :to="{ name: 'ProductDetail', params: { id: item.productId } }"
                  class="block truncate text-lg font-bold text-gray-900 hover:text-[#006c49]"
                >
                  {{ item.productName }}
                </RouterLink>
                <p class="mt-1 text-base font-bold text-[#006c49]">{{ formatVnd(item.price) }}</p>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap md:justify-end md:gap-6">
                <div class="flex items-center rounded-full border border-emerald-100 bg-gray-50 px-1 py-1">
                  <button
                    type="button"
                    :disabled="cartStore.isMutating"
                    class="flex h-8 w-8 items-center justify-center rounded-full text-[#006c49] transition hover:bg-white disabled:opacity-40"
                    :aria-label="`Giảm ${item.productName}`"
                    @click="updateQuantity(item.productId, item.quantity - 1)"
                  >
                    <span class="material-symbols-outlined text-[20px]">remove</span>
                  </button>
                  <span class="w-10 text-center text-sm font-bold text-gray-900">
                    {{ item.quantity }}
                  </span>
                  <button
                    type="button"
                    :disabled="cartStore.isMutating"
                    class="flex h-8 w-8 items-center justify-center rounded-full text-[#006c49] transition hover:bg-white disabled:opacity-40"
                    :aria-label="`Tăng ${item.productName}`"
                    @click="updateQuantity(item.productId, item.quantity + 1)"
                  >
                    <span class="material-symbols-outlined text-[20px]">add</span>
                  </button>
                </div>

                <div class="min-w-[110px] text-right">
                  <p class="mb-1 text-xs font-semibold text-gray-500">Thành tiền</p>
                  <p class="text-lg font-bold text-gray-900">{{ formatVnd(item.totalPrice) }}</p>
                </div>

                <button
                  type="button"
                  :disabled="cartStore.isMutating"
                  class="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                  :aria-label="`Xóa ${item.productName}`"
                  @click="removeItem(item.productId)"
                >
                  <span class="material-symbols-outlined">delete</span>
                </button>
              </div>
            </div>
          </article>

          <div class="flex items-center justify-between border-t border-emerald-100 pt-4">
            <RouterLink
              :to="{ name: 'Products' }"
              class="inline-flex items-center gap-1 text-sm font-bold text-[#006c49] transition hover:underline"
            >
              <span class="material-symbols-outlined text-[18px]">arrow_back</span>
              Tiếp tục mua sắm
            </RouterLink>
            <button
              type="button"
              :disabled="cartStore.isMutating"
              class="text-sm font-bold text-red-600 sm:hidden"
              @click="clearCart"
            >
              Xóa tất cả
            </button>
          </div>
        </div>

        <div
          v-else
          class="rounded-2xl border border-emerald-100 bg-white px-6 py-16 text-center shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
        >
          <span class="material-symbols-outlined mb-4 text-6xl text-emerald-200">shopping_cart</span>
          <h2 class="text-2xl font-bold text-gray-900">Giỏ hàng đang trống</h2>
          <p class="mt-2 text-sm text-gray-500">Hãy chọn thêm thực phẩm tươi ngon cho gia đình bạn.</p>
          <RouterLink
            :to="{ name: 'Products' }"
            class="mt-6 inline-flex rounded-xl bg-[#006c49] px-5 py-3 text-sm font-bold text-white transition active:scale-95"
          >
            Xem sản phẩm
          </RouterLink>
        </div>
      </section>

      <aside class="md:w-96">
        <div
          class="sticky top-24 rounded-xl border border-emerald-100/80 bg-white p-6 shadow-[0_10px_30px_rgba(16,185,129,0.08)]"
        >
          <h2 class="mb-4 text-2xl font-bold text-gray-900">Tóm tắt đơn hàng</h2>

          <div class="mb-8 space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-base text-gray-600">Tạm tính</span>
              <span class="font-semibold text-gray-900">{{ formatVnd(cartStore.subTotal) }}</span>
            </div>
            <div class="h-px bg-emerald-100" />
            <div class="flex items-end justify-between">
              <span class="text-lg font-bold text-gray-900">Tổng tạm tính</span>
              <span class="text-right text-[26px] font-extrabold text-[#006c49]">
                {{ formatVnd(cartStore.subTotal) }}
              </span>
            </div>
            <p class="text-xs text-gray-500">
              Tổng thanh toán cuối cùng và phí vận chuyển (nếu có) sẽ được xác nhận ở bước thanh toán.
            </p>
          </div>

          <RouterLink
            :to="{ name: 'Checkout' }"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-[#006c49] py-4 text-sm font-bold text-white shadow-[0_4px_15px_rgba(0,108,73,0.25)] transition hover:bg-[#00563a] active:scale-[0.98]"
            :class="{ 'pointer-events-none opacity-50': !cartStore.items.length }"
          >
            Tiến hành thanh toán
            <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
          </RouterLink>

          <div class="flex items-center justify-center gap-2 pt-3">
            <span class="material-symbols-outlined text-[16px] text-gray-500">verified_user</span>
            <p class="text-xs font-medium text-gray-500">Thanh toán an toàn (COD / VietQR)</p>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { formatVnd, onProductImageError, resolveProductImage } from '@/utils/customerProduct';

const authStore = useAuthStore();
const cartStore = useCartStore();

async function updateQuantity(productId: number, quantity: number) {
  try {
    await cartStore.updateQuantity(productId, quantity);
  } catch {
    // Error shown via cartStore.error
  }
}

async function removeItem(productId: number) {
  try {
    await cartStore.removeItem(productId);
  } catch {
    // Error shown via cartStore.error
  }
}

async function clearCart() {
  try {
    await cartStore.clearCart();
  } catch {
    // Error shown via cartStore.error
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) {
    void cartStore.fetchCart();
  }
});
</script>
