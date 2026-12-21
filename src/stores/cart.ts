import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import type { CartDto, CartItemDto } from '@/types/api';
import { cartService } from '@/services/customer.service';
import { useAuthStore } from './auth';
import { extractErrorMessage } from '@/utils/adminFormat';

export const useCartStore = defineStore('cart', () => {
  const authStore = useAuthStore();

  const cart = ref<CartDto | null>(null);
  const isLoading = ref(false);
  const isMutating = ref(false);
  const error = ref<string | null>(null);

  const items = computed<CartItemDto[]>(() => cart.value?.items ?? []);
  const totalQuantity = computed(() => cart.value?.totalQuantity ?? 0);
  const subTotal = computed(() => cart.value?.subTotal ?? 0);
  const isEmpty = computed(() => items.value.length === 0);

  function reset() {
    cart.value = null;
    error.value = null;
    isLoading.value = false;
    isMutating.value = false;
  }

  async function fetchCart(): Promise<CartDto | null> {
    if (!authStore.isAuthenticated) {
      reset();
      return null;
    }

    isLoading.value = true;
    error.value = null;

    try {
      const data = await cartService.getCart();
      cart.value = data;
      return data;
    } catch (err) {
      error.value = extractErrorMessage(err, 'Không thể tải giỏ hàng.');
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function addItem(productId: number, quantity = 1): Promise<CartDto> {
    isMutating.value = true;
    error.value = null;

    try {
      const data = await cartService.addToCart({ productId, quantity });
      cart.value = data;
      return data;
    } catch (err) {
      const message = extractErrorMessage(err, 'Không thể thêm sản phẩm vào giỏ hàng.');
      error.value = message;
      throw err;
    } finally {
      isMutating.value = false;
    }
  }

  async function updateQuantity(productId: number, quantity: number): Promise<CartDto> {
    isMutating.value = true;
    error.value = null;

    try {
      if (!cart.value) {
        await fetchCart();
      }
      const data = await cartService.updateItemQuantity(productId, quantity);
      cart.value = data;
      return data;
    } catch (err) {
      const message = extractErrorMessage(err, 'Không thể cập nhật số lượng sản phẩm.');
      error.value = message;
      throw err;
    } finally {
      isMutating.value = false;
    }
  }

  async function removeItem(productId: number): Promise<CartDto> {
    isMutating.value = true;
    error.value = null;

    try {
      if (!cart.value) {
        await fetchCart();
      }
      const data = await cartService.removeItem(productId);
      cart.value = data;
      return data;
    } catch (err) {
      const message = extractErrorMessage(err, 'Không thể xóa sản phẩm khỏi giỏ hàng.');
      error.value = message;
      throw err;
    } finally {
      isMutating.value = false;
    }
  }

  // Backend has no bulk clear-cart endpoint yet, so remove items sequentially to avoid DB race issues.
  async function clearCart(): Promise<void> {
    if (!authStore.isAuthenticated || items.value.length === 0) {
      return;
    }

    isMutating.value = true;
    error.value = null;

    try {
      const productIds = items.value.map((item) => item.productId);
      for (const productId of productIds) {
        cart.value = await cartService.removeItem(productId);
      }
    } catch (err) {
      const message = extractErrorMessage(err, 'Không thể xóa toàn bộ giỏ hàng.');
      error.value = message;
      await fetchCart();
      throw err;
    } finally {
      isMutating.value = false;
    }
  }

  watch(
    () => authStore.isAuthenticated,
    (isAuthenticated) => {
      if (isAuthenticated) {
        void fetchCart();
      } else {
        reset();
      }
    },
    { immediate: true },
  );

  return {
    cart,
    items,
    totalQuantity,
    subTotal,
    isEmpty,
    isLoading,
    isMutating,
    error,
    reset,
    fetchCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
});
