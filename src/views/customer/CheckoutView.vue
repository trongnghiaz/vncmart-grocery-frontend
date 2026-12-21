<template>
  <div class="mx-auto max-w-6xl px-4 py-8 sm:px-8">
    <!-- Order Success Screen -->
    <section
      v-if="createdOrderCode"
      class="mx-auto max-w-2xl rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-[0_10px_30px_rgba(16,185,129,0.08)]"
    >
      <div
        class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#006c49]"
      >
        <span class="material-symbols-outlined text-4xl">check_circle</span>
      </div>
      <h1 class="text-2xl font-bold text-gray-900">Đặt hàng thành công!</h1>
      <p class="mt-2 text-sm text-gray-600">
        Mã đơn hàng của bạn là
        <span class="font-bold text-[#006c49]">{{ createdOrderCode }}</span>
      </p>

      <div
        v-if="selectedPaymentMethod === 'Chuyển khoản'"
        class="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6"
      >
        <h2 class="text-lg font-bold text-gray-900">Thanh toán chuyển khoản VietQR</h2>

        <div v-if="isLoadingQr" class="py-10 text-sm text-gray-500">
          <span
            class="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-2 border-[#006c49] border-t-transparent"
          />
          Đang tạo mã QR thanh toán...
        </div>

        <div v-else-if="qrError" class="py-4">
          <p class="text-sm font-medium text-red-600">{{ qrError }}</p>
          <button
            type="button"
            class="mt-3 rounded-xl bg-[#006c49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00563a]"
            @click="loadQrPayment(createdOrderCode)"
          >
            Tải lại mã QR
          </button>
        </div>

        <div v-else-if="qrPayment" class="mt-4 flex flex-col items-center gap-4">
          <img
            :src="qrPayment.qrCodeUrl"
            :alt="`Mã VietQR thanh toán đơn ${qrPayment.orderCode}`"
            class="max-h-80 w-auto rounded-xl border border-gray-200 bg-white p-2 shadow-sm"
          />
          <div class="space-y-1 text-sm text-gray-700">
            <p>
              Số tiền thanh toán:
              <span class="font-bold text-[#006c49]">{{ formatVnd(qrPayment.totalAmount) }}</span>
            </p>
            <p>
              Nội dung chuyển khoản:
              <span class="font-bold">{{ qrPayment.orderCode }}</span>
            </p>
          </div>
          <p class="text-xs text-gray-500">
            Lưu ý: Vui lòng quét mã bằng ứng dụng ngân hàng để hoàn tất thanh toán.
          </p>
        </div>
      </div>

      <p v-else class="mt-4 text-sm text-gray-600">
        Bạn sẽ thanh toán bằng tiền mặt khi nhận hàng (COD).
      </p>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <RouterLink
          :to="{ name: 'Products' }"
          class="rounded-xl bg-[#006c49] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#00563a]"
        >
          Tiếp tục mua sắm
        </RouterLink>
        <RouterLink
          :to="{ name: 'Home' }"
          class="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-700 transition hover:border-[#006c49]"
        >
          Về trang chủ
        </RouterLink>
      </div>
    </section>

    <!-- Loading Cart -->
    <div v-else-if="cartStore.isLoading && cartStore.isEmpty" class="py-16 text-center text-gray-500">
      <span
        class="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-2 border-[#006c49] border-t-transparent"
      />
      Đang tải thông tin giỏ hàng...
    </div>

    <!-- Empty Cart -->
    <section
      v-else-if="cartStore.isEmpty"
      class="mx-auto max-w-lg rounded-2xl border border-emerald-100 bg-white p-12 text-center shadow-sm"
    >
      <span class="material-symbols-outlined mb-3 text-6xl text-emerald-200">shopping_cart</span>
      <h1 class="text-2xl font-bold text-gray-900">Giỏ hàng trống</h1>
      <p class="mt-2 text-sm text-gray-500">
        Vui lòng thêm sản phẩm vào giỏ hàng trước khi tiến hành thanh toán.
      </p>
      <RouterLink
        :to="{ name: 'Products' }"
        class="mt-6 inline-flex rounded-xl bg-[#006c49] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#00563a]"
      >
        Mua sắm ngay
      </RouterLink>
    </section>

    <!-- Checkout Form -->
    <div v-else class="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <section class="lg:col-span-7">
        <div class="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
          <h1 class="mb-6 text-2xl font-bold text-gray-900">Thông tin giao hàng & thanh toán</h1>

          <div
            v-if="errorMessage"
            class="mb-6 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
          >
            <span class="material-symbols-outlined text-base">error</span>
            <span>{{ errorMessage }}</span>
          </div>

          <form class="space-y-5" @submit.prevent="submitOrder">
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="receiverName">
                Họ tên người nhận <span class="text-red-500">*</span>
              </label>
              <input
                id="receiverName"
                v-model.trim="receiverName"
                type="text"
                required
                maxlength="100"
                placeholder="Nguyễn Văn A"
                class="h-12 w-full rounded-xl border border-gray-200 text-gray-900 px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="receiverPhone">
                Số điện thoại nhận hàng <span class="text-red-500">*</span>
              </label>
              <input
                id="receiverPhone"
                v-model.trim="receiverPhone"
                type="tel"
                required
                maxlength="15"
                placeholder="0901234567"
                class="h-12 w-full rounded-xl border border-gray-200 text-gray-900 px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="shippingAddress">
                Địa chỉ giao hàng <span class="text-red-500">*</span>
              </label>
              <textarea
                id="shippingAddress"
                v-model.trim="shippingAddress"
                required
                maxlength="500"
                rows="3"
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                class="w-full rounded-xl border border-gray-200 text-gray-900 p-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
              />
            </div>

            <div>
              <span class="mb-2 block text-sm font-semibold text-gray-700">
                Phương thức thanh toán <span class="text-red-500">*</span>
              </span>
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  v-for="method in paymentMethods"
                  :key="method.value"
                  class="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition"
                  :class="
                    paymentMethod === method.value
                      ? 'border-[#006c49] bg-emerald-50/50'
                      : 'border-gray-200 bg-white hover:border-[#006c49]/50'
                  "
                >
                  <input
                    v-model="paymentMethod"
                    type="radio"
                    name="paymentMethod"
                    :value="method.value"
                    class="mt-1 accent-[#006c49]"
                  />
                  <div>
                    <p class="text-sm font-bold text-gray-900">{{ method.label }}</p>
                    <p class="text-xs text-gray-500">{{ method.description }}</p>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="note">
                Ghi chú (tùy chọn)
              </label>
              <textarea
                id="note"
                v-model.trim="note"
                rows="2"
                placeholder="Thời gian giao mong muốn, lời nhắn cho cửa hàng..."
                class="w-full rounded-xl border border-gray-200 text-gray-900 p-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
              />
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#006c49] text-base font-bold text-white shadow-md shadow-emerald-900/10 transition hover:bg-[#00563a] active:scale-[0.98] disabled:opacity-50"
            >
              <span
                v-if="isSubmitting"
                class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
              />
              <span>{{ isSubmitting ? 'Đang xử lý đơn hàng...' : 'Đặt hàng ngay' }}</span>
            </button>
          </form>
        </div>
      </section>

      <aside class="lg:col-span-5">
        <div
          class="sticky top-24 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"
        >
          <h2 class="mb-4 text-xl font-bold text-gray-900">
            Đơn hàng ({{ cartStore.totalQuantity }} sản phẩm)
          </h2>

          <ul class="max-h-96 divide-y divide-gray-100 overflow-y-auto pr-1">
            <li
              v-for="item in cartStore.items"
              :key="item.cartItemId"
              class="flex items-center gap-3 py-3"
            >
              <img
                :src="resolveProductImage(item.thumbnailUrl)"
                :alt="item.productName"
                class="h-14 w-14 shrink-0 rounded-xl bg-gray-100 object-cover"
                @error="onProductImageError"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-gray-900">{{ item.productName }}</p>
                <p class="text-xs text-gray-500">
                  {{ formatVnd(item.price) }} × {{ item.quantity }}
                </p>
              </div>
              <span class="shrink-0 text-sm font-bold text-gray-900">
                {{ formatVnd(item.totalPrice) }}
              </span>
            </li>
          </ul>

          <div class="mt-4 space-y-2 border-t border-emerald-100 pt-4">
            <div class="flex items-center justify-between text-sm text-gray-600">
              <span>Tạm tính</span>
              <span class="font-semibold text-gray-900">{{ formatVnd(cartStore.subTotal) }}</span>
            </div>
            <div class="flex items-baseline justify-between pt-2">
              <span class="text-base font-bold text-gray-900">Tổng tạm tính</span>
              <span class="text-2xl font-extrabold text-[#006c49]">
                {{ formatVnd(cartStore.subTotal) }}
              </span>
            </div>
            <p class="text-xs text-gray-500">
              Tổng tiền chính thức (bao gồm phí giao hàng nếu có) sẽ do hệ thống tính khi tạo đơn.
            </p>
          </div>

          <RouterLink
            :to="{ name: 'Cart' }"
            class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#006c49] hover:underline"
          >
            <span class="material-symbols-outlined text-[18px]">arrow_back</span>
            Quay lại giỏ hàng
          </RouterLink>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { orderService } from '@/services/customer.service';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import type { PaymentMethodLabel, QrPaymentResultDto } from '@/types/api';
import { formatVnd, onProductImageError, resolveProductImage } from '@/utils/customerProduct';
import { extractErrorMessage } from '@/utils/adminFormat';

const authStore = useAuthStore();
const cartStore = useCartStore();

const paymentMethods: Array<{
  value: PaymentMethodLabel;
  label: string;
  description: string;
}> = [
  {
    value: 'COD',
    label: 'Thanh toán khi nhận hàng (COD)',
    description: 'Trả tiền mặt trực tiếp khi nhận đơn.',
  },
  {
    value: 'Chuyển khoản',
    label: 'Chuyển khoản ngân hàng (VietQR)',
    description: 'Quét mã QR thanh toán sau khi đặt đơn.',
  },
];

const receiverName = ref(authStore.currentUser?.fullName ?? '');
const receiverPhone = ref(authStore.currentUser?.account ?? '');
const shippingAddress = ref('');
const paymentMethod = ref<PaymentMethodLabel>('COD');
const note = ref('');

const isSubmitting = ref(false);
const errorMessage = ref<string | null>(null);

const createdOrderCode = ref<string | null>(null);
const selectedPaymentMethod = ref<PaymentMethodLabel>('COD');
const qrPayment = ref<QrPaymentResultDto | null>(null);
const isLoadingQr = ref(false);
const qrError = ref<string | null>(null);

async function loadQrPayment(orderCode: string) {
  isLoadingQr.value = true;
  qrError.value = null;

  try {
    qrPayment.value = await orderService.getQrPayment(orderCode);
  } catch (err) {
    qrError.value = extractErrorMessage(err, 'Không thể tạo mã VietQR. Vui lòng thử lại.');
  } finally {
    isLoadingQr.value = false;
  }
}

async function submitOrder() {
  if (cartStore.isEmpty || isSubmitting.value) {
    return;
  }

  isSubmitting.value = true;
  errorMessage.value = null;

  try {
    const method = paymentMethod.value;
    const orderCode = await orderService.checkout({
      receiverName: receiverName.value,
      receiverPhone: receiverPhone.value,
      shippingAddress: shippingAddress.value,
      paymentMethod: method,
      note: note.value || null,
      items: cartStore.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    });

    createdOrderCode.value = orderCode;
    selectedPaymentMethod.value = method;

    // Backend removes ordered items from the customer's cart automatically.
    await cartStore.fetchCart();

    if (method === 'Chuyển khoản') {
      await loadQrPayment(orderCode);
    }
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Đặt hàng thất bại. Vui lòng thử lại.');
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) {
    void cartStore.fetchCart();
  }
});
</script>
