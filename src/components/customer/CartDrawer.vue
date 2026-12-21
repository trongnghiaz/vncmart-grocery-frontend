<template>
  <Teleport to="body">
    <Transition name="cart-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
        aria-hidden="true"
        @click="emit('close')"
      />
    </Transition>

    <Transition name="cart-slide">
      <aside
        v-if="open"
        class="fixed right-0 top-0 z-[61] flex h-dvh w-full max-w-md flex-col bg-white shadow-2xl"
        aria-label="Giỏ hàng"
        role="dialog"
        aria-modal="true"
      >
        <header class="flex items-center justify-between border-b border-emerald-100 px-6 py-4">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined style-filled text-[#006c49]">shopping_basket</span>
            <h2 class="text-xl font-bold text-gray-900">
              Giỏ hàng
              <span v-if="authStore.isAuthenticated" class="text-base font-medium text-gray-500">
                ({{ cartStore.totalQuantity }})
              </span>
            </h2>
          </div>
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            aria-label="Đóng giỏ hàng"
            @click="emit('close')"
          >
            <span class="material-symbols-outlined">close</span>
          </button>
        </header>

        <div
          v-if="!authStore.isAuthenticated"
          class="flex flex-1 flex-col items-center justify-center px-8 text-center"
        >
          <span class="material-symbols-outlined mb-4 text-6xl text-emerald-200">lock</span>
          <h3 class="text-xl font-bold text-gray-900">Vui lòng đăng nhập</h3>
          <p class="mt-2 text-sm text-gray-500">
            Đăng nhập để xem và quản lý giỏ hàng của bạn.
          </p>
          <RouterLink
            :to="{ name: 'Login', query: { redirect: route.fullPath } }"
            class="mt-6 rounded-xl bg-[#006c49] px-6 py-3 text-sm font-bold text-white transition active:scale-95"
            @click="emit('close')"
          >
            Đăng nhập ngay
          </RouterLink>
        </div>

        <div
          v-else-if="cartStore.isLoading && cartStore.isEmpty"
          class="flex flex-1 flex-col items-center justify-center px-8 text-center text-gray-500"
        >
          <span
            class="mb-3 inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#006c49] border-t-transparent"
          />
          <p class="text-sm font-medium">Đang tải giỏ hàng...</p>
        </div>

        <div v-else-if="cartStore.items.length" class="flex-1 overflow-y-auto px-5 py-4">
          <p
            v-if="cartStore.error"
            class="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
          >
            {{ cartStore.error }}
          </p>

          <div class="space-y-3">
            <article
              v-for="item in cartStore.items"
              :key="item.cartItemId"
              class="group flex gap-4 rounded-2xl p-2 transition hover:bg-emerald-50/70"
            >
              <RouterLink
                :to="{ name: 'ProductDetail', params: { id: item.productId } }"
                class="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100"
                @click="emit('close')"
              >
                <img
                  class="h-full w-full object-cover"
                  :src="resolveProductImage(item.thumbnailUrl)"
                  :alt="item.productName"
                  @error="onProductImageError"
                />
              </RouterLink>

              <div class="flex min-w-0 flex-1 flex-col justify-between py-1">
                <div class="flex items-start justify-between gap-3">
                  <RouterLink
                    :to="{ name: 'ProductDetail', params: { id: item.productId } }"
                    class="truncate text-sm font-bold text-gray-900 hover:text-[#006c49]"
                    @click="emit('close')"
                  >
                    {{ item.productName }}
                  </RouterLink>
                  <button
                    type="button"
                    :disabled="cartStore.isMutating"
                    class="text-gray-400 transition hover:text-red-600 disabled:opacity-40"
                    :aria-label="`Xóa ${item.productName}`"
                    @click="removeItem(item.productId)"
                  >
                    <span class="material-symbols-outlined text-[19px]">delete</span>
                  </button>
                </div>

                <div class="flex items-end justify-between gap-3">
                  <div class="flex items-center gap-3 rounded-full bg-gray-100 px-2 py-1">
                    <button
                      type="button"
                      :disabled="cartStore.isMutating"
                      class="flex h-6 w-6 items-center justify-center rounded-full text-[#006c49] transition hover:bg-white disabled:opacity-40"
                      :aria-label="`Giảm ${item.productName}`"
                      @click="updateQuantity(item.productId, item.quantity - 1)"
                    >
                      <span class="material-symbols-outlined text-[18px]">remove</span>
                    </button>
                    <span class="min-w-4 text-center text-sm font-bold text-gray-800">
                      {{ item.quantity }}
                    </span>
                    <button
                      type="button"
                      :disabled="cartStore.isMutating"
                      class="flex h-6 w-6 items-center justify-center rounded-full text-[#006c49] transition hover:bg-white disabled:opacity-40"
                      :aria-label="`Tăng ${item.productName}`"
                      @click="updateQuantity(item.productId, item.quantity + 1)"
                    >
                      <span class="material-symbols-outlined text-[18px]">add</span>
                    </button>
                  </div>
                  <span class="shrink-0 text-sm font-bold text-[#006c49]">
                    {{ formatVnd(item.totalPrice) }}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div v-else class="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span class="material-symbols-outlined mb-4 text-6xl text-emerald-200">shopping_cart</span>
          <h3 class="text-xl font-bold text-gray-900">Giỏ hàng trống</h3>
          <p class="mt-2 text-sm text-gray-500">Thêm sản phẩm tươi ngon để bắt đầu mua sắm.</p>
          <button
            type="button"
            class="mt-6 rounded-xl bg-[#006c49] px-5 py-3 text-sm font-bold text-white transition active:scale-95"
            @click="emit('close')"
          >
            Tiếp tục mua sắm
          </button>
        </div>

        <footer
          v-if="authStore.isAuthenticated && cartStore.items.length"
          class="border-t border-emerald-100 bg-white p-5"
        >
          <div class="mb-4 flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500">Tạm tính</span>
            <span class="text-2xl font-bold text-gray-900">
              {{ formatVnd(cartStore.subTotal) }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <RouterLink
              :to="{ name: 'Cart' }"
              class="rounded-xl border-2 border-[#006c49] px-4 py-3 text-center text-sm font-bold text-[#006c49] transition hover:bg-emerald-50"
              @click="emit('close')"
            >
              Xem giỏ hàng
            </RouterLink>
            <RouterLink
              :to="{ name: 'Checkout' }"
              class="rounded-xl bg-[#006c49] px-4 py-3 text-center text-sm font-bold text-white shadow-[0_10px_30px_rgba(16,185,129,0.2)] transition active:scale-95"
              @click="emit('close')"
            >
              Thanh toán
            </RouterLink>
          </div>
          <p class="mt-3 text-center text-[11px] text-gray-500">
            Phí vận chuyển sẽ được tính khi đặt hàng
          </p>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { formatVnd, onProductImageError, resolveProductImage } from '@/utils/customerProduct';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const route = useRoute();
const authStore = useAuthStore();
const cartStore = useCartStore();

watch(
  () => props.open,
  (isOpen) => {
    document.body.classList.toggle('overflow-hidden', isOpen);
    if (isOpen) {
      window.addEventListener('keydown', closeOnEscape);
    } else {
      window.removeEventListener('keydown', closeOnEscape);
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  document.body.classList.remove('overflow-hidden');
  window.removeEventListener('keydown', closeOnEscape);
});

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    emit('close');
  }
}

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
</script>

<style scoped>
.cart-fade-enter-active,
.cart-fade-leave-active,
.cart-slide-enter-active,
.cart-slide-leave-active {
  transition: all 0.25s ease;
}

.cart-fade-enter-from,
.cart-fade-leave-to {
  opacity: 0;
}

.cart-slide-enter-from,
.cart-slide-leave-to {
  transform: translateX(100%);
}

.style-filled {
  font-variation-settings: 'FILL' 1;
}
</style>
