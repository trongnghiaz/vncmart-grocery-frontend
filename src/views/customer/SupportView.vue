<template>
  <div class="mx-auto max-w-3xl px-4 py-10 sm:px-8">
    <div class="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div class="mb-6">
        <p class="text-xs font-bold uppercase tracking-wider text-[#2b6954]">VNC Mart</p>
        <h1 class="mt-1 text-2xl font-bold text-[#006c49] sm:text-3xl">Gửi yêu cầu hỗ trợ</h1>
        <p class="mt-2 text-sm text-gray-500">
          Để lại thông tin và nội dung cần hỗ trợ, đội ngũ VNC Mart sẽ phản hồi sớm nhất.
        </p>
      </div>

      <div
        v-if="createdTicket"
        class="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center"
      >
        <span class="material-symbols-outlined mb-2 text-5xl text-[#006c49]">check_circle</span>
        <h2 class="text-xl font-bold text-gray-900">Đã gửi yêu cầu hỗ trợ!</h2>
        <p class="mt-2 text-sm text-gray-700">
          Mã yêu cầu của bạn:
          <span class="font-bold text-[#006c49]">{{ createdTicket.ticketCode }}</span>
        </p>
        <p class="mt-1 text-xs text-gray-500">
          Trạng thái: {{ createdTicket.status }} • Mức độ: {{ createdTicket.priority }}
        </p>
        <button
          type="button"
          class="mt-5 rounded-xl bg-[#006c49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00563a]"
          @click="resetForm"
        >
          Gửi yêu cầu khác
        </button>
      </div>

      <form v-else class="space-y-5" @submit.prevent="submitTicket">
        <div
          v-if="errorMessage"
          class="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
        >
          <span class="material-symbols-outlined text-base">error</span>
          <span>{{ errorMessage }}</span>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="senderName">
              Họ và tên <span class="text-red-500">*</span>
            </label>
            <input
              id="senderName"
              v-model.trim="senderName"
              type="text"
              required
              maxlength="100"
              placeholder="Nguyễn Văn A"
              class="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="senderPhone">
              Số điện thoại (tùy chọn)
            </label>
            <input
              id="senderPhone"
              v-model.trim="senderPhone"
              type="tel"
              maxlength="20"
              placeholder="0901234567"
              class="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
            />
          </div>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="senderEmail">
            Email (tùy chọn)
          </label>
          <input
            id="senderEmail"
            v-model.trim="senderEmail"
            type="email"
            maxlength="100"
            placeholder="example@email.com"
            class="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="category">
              Chủ đề hỗ trợ
            </label>
            <select
              id="category"
              v-model="category"
              class="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
            >
              <option value="Order">Đơn hàng</option>
              <option value="Payment">Thanh toán</option>
              <option value="Product">Sản phẩm</option>
              <option value="Account">Tài khoản</option>
              <option value="Other">Khác</option>
            </select>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="priority">
              Mức độ ưu tiên
            </label>
            <select
              id="priority"
              v-model="priority"
              class="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
            >
              <option value="Low">Thấp</option>
              <option value="Normal">Bình thường</option>
              <option value="High">Cao</option>
              <option value="Urgent">Khẩn cấp</option>
            </select>
          </div>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="subject">
            Tiêu đề <span class="text-red-500">*</span>
          </label>
          <input
            id="subject"
            v-model.trim="subject"
            type="text"
            required
            maxlength="200"
            placeholder="Ví dụ: Kiểm tra trạng thái đơn hàng VNC-..."
            class="h-12 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-semibold text-gray-700" for="message">
            Nội dung chi tiết <span class="text-red-500">*</span>
          </label>
          <textarea
            id="message"
            v-model.trim="message"
            required
            rows="5"
            placeholder="Mô tả vấn đề bạn đang gặp phải..."
            class="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none transition focus:border-[#006c49] focus:ring-2 focus:ring-[#006c49]/20"
          />
        </div>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#006c49] text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition hover:bg-[#00563a] active:scale-[0.98] disabled:opacity-50"
        >
          <span
            v-if="isSubmitting"
            class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
          />
          <span>{{ isSubmitting ? 'Đang gửi...' : 'Gửi yêu cầu hỗ trợ' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { supportService } from '@/services/customer.service';
import { useAuthStore } from '@/stores/auth';
import type { SupportPriority, SupportTicketDetailDto } from '@/types/api';
import { extractErrorMessage } from '@/utils/adminFormat';

const authStore = useAuthStore();

const senderName = ref(authStore.currentUser?.fullName ?? '');
const senderPhone = ref(authStore.currentUser?.isStaff ? '' : authStore.currentUser?.account ?? '');
const senderEmail = ref('');
const category = ref('Order');
const priority = ref<SupportPriority>('Normal');
const subject = ref('');
const message = ref('');

const isSubmitting = ref(false);
const errorMessage = ref<string | null>(null);
const createdTicket = ref<SupportTicketDetailDto | null>(null);

async function submitTicket() {
  if (isSubmitting.value) return;

  isSubmitting.value = true;
  errorMessage.value = null;

  try {
    createdTicket.value = await supportService.createTicket({
      senderName: senderName.value,
      senderEmail: senderEmail.value || null,
      senderPhone: senderPhone.value || null,
      subject: subject.value,
      message: message.value,
      category: category.value,
      priority: priority.value,
    });
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể gửi yêu cầu hỗ trợ.');
  } finally {
    isSubmitting.value = false;
  }
}

function resetForm() {
  createdTicket.value = null;
  subject.value = '';
  message.value = '';
  errorMessage.value = null;
}
</script>
