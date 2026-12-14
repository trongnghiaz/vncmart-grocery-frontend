<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { adminCustomerService } from '@/services/admin.service';
import type { AdminCustomerDetailDto, AdminCustomerDto } from '@/types/api';
import {
  extractErrorMessage,
  formatCurrency,
  formatDate,
  formatDateTime,
  getAvatarClass,
  getInitials,
} from '@/utils/adminFormat';

defineOptions({
  name: 'AdminCustomer',
});

const customers = ref<AdminCustomerDto[]>([]);
const totalCount = ref(0);
const pageNumber = ref(1);
const pageSize = ref(10);
const totalPages = ref(0);

const searchTerm = ref('');
const statusFilter = ref<'all' | 'active' | 'locked'>('all');

const isLoading = ref(false);
const isActionLoading = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

// Detail modal
const isDetailOpen = ref(false);
const isDetailLoading = ref(false);
const detailError = ref<string | null>(null);
const selectedCustomer = ref<AdminCustomerDetailDto | null>(null);

const visiblePages = computed(() => {
  const total = Math.max(totalPages.value, 1);
  const current = pageNumber.value;
  const start = Math.max(1, current - 2);
  const end = Math.min(total, start + 4);
  const pages: number[] = [];
  for (let p = Math.max(1, end - 4); p <= end; p++) {
    pages.push(p);
  }
  return pages;
});

async function fetchCustomers() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    const isActiveParam =
      statusFilter.value === 'all' ? undefined : statusFilter.value === 'active';

    const res = await adminCustomerService.getList({
      searchTerm: searchTerm.value.trim() || undefined,
      isActive: isActiveParam,
      pageNumber: pageNumber.value,
      pageSize: pageSize.value,
    });

    customers.value = res.items;
    totalCount.value = res.totalCount;
    pageNumber.value = res.pageNumber;
    totalPages.value = res.totalPages;
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách khách hàng.');
  } finally {
    isLoading.value = false;
  }
}

async function openCustomerDetail(customerId: number) {
  isDetailOpen.value = true;
  isDetailLoading.value = true;
  detailError.value = null;
  selectedCustomer.value = null;

  try {
    selectedCustomer.value = await adminCustomerService.getById(customerId);
  } catch (err) {
    detailError.value = extractErrorMessage(err, 'Không thể tải chi tiết khách hàng.');
  } finally {
    isDetailLoading.value = false;
  }
}

function closeCustomerDetail() {
  isDetailOpen.value = false;
  selectedCustomer.value = null;
  detailError.value = null;
}

async function toggleLockCustomer(customer: AdminCustomerDto) {
  const actionLabel = customer.isActive ? 'khóa' : 'mở khóa';
  const displayName = customer.fullName || customer.phoneNumber;
  if (!window.confirm(`Bạn có chắc muốn ${actionLabel} tài khoản "${displayName}"?`)) {
    return;
  }

  isActionLoading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    if (customer.isActive) {
      await adminCustomerService.lock(customer.customerId);
      successMessage.value = `Đã khóa khách hàng "${displayName}".`;
    } else {
      await adminCustomerService.unlock(customer.customerId);
      successMessage.value = `Đã mở khóa khách hàng "${displayName}".`;
    }

    await fetchCustomers();
    if (selectedCustomer.value?.customerId === customer.customerId) {
      selectedCustomer.value = await adminCustomerService.getById(customer.customerId);
    }
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, `Không thể ${actionLabel} khách hàng.`);
  } finally {
    isActionLoading.value = false;
  }
}

function applyFilters() {
  pageNumber.value = 1;
  fetchCustomers();
}

function resetFilters() {
  searchTerm.value = '';
  statusFilter.value = 'all';
  pageNumber.value = 1;
  fetchCustomers();
}

function goToPage(target: number) {
  if (target < 1 || target > Math.max(totalPages.value, 1) || target === pageNumber.value) return;
  pageNumber.value = target;
  fetchCustomers();
}

onMounted(() => {
  fetchCustomers();
});
</script>

<template>
  <div class="p-gutter max-w-container-max mx-auto space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h2 class="font-headline-md text-headline-md text-primary leading-tight">Quản lý khách hàng</h2>
        <p class="text-on-surface-variant mt-1">
          Tổng <span class="font-bold text-on-surface">{{ totalCount }}</span> khách hàng trong hệ thống.
        </p>
      </div>
      <button
        type="button"
        class="px-4 py-2 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md flex items-center gap-2 hover:bg-surface-container cursor-pointer self-start"
        @click="fetchCustomers"
      >
        <span class="material-symbols-outlined text-[18px]">refresh</span> Làm mới
      </button>
    </div>

    <div
      v-if="errorMessage"
      class="p-4 rounded-xl bg-error-container/20 border border-red-200 text-error flex items-center justify-between gap-3"
    >
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined">error</span>
        <span>{{ errorMessage }}</span>
      </div>
      <button type="button" class="text-label-sm underline cursor-pointer" @click="errorMessage = null">Đóng</button>
    </div>

    <div
      v-if="successMessage"
      class="p-4 rounded-xl bg-primary-fixed/40 border border-primary/20 text-on-primary-container flex items-center justify-between gap-3"
    >
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined">check_circle</span>
        <span>{{ successMessage }}</span>
      </div>
      <button type="button" class="text-label-sm underline cursor-pointer" @click="successMessage = null">Đóng</button>
    </div>

    <!-- Filter bar -->
    <form
      class="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0px_4px_20px_rgba(0,0,0,0.04)] items-end"
      @submit.prevent="applyFilters"
    >
      <div class="md:col-span-6">
        <label class="block text-label-sm text-outline mb-1 px-1">Tìm kiếm</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            v-model="searchTerm"
            class="admin-filter-input w-full bg-surface border border-outline-variant/60 rounded-lg pl-10 pr-4 py-2 text-body-md"
            placeholder="Tên khách hàng, số điện thoại, email..."
            type="text"
          />
        </div>
      </div>

      <div class="md:col-span-3">
        <label class="block text-label-sm text-outline mb-1 px-1">Trạng thái tài khoản</label>
        <select
          v-model="statusFilter"
          class="admin-filter-select w-full bg-surface border border-outline-variant/60 rounded-lg px-3 py-2 text-body-md cursor-pointer"
        >
          <option value="all">Tất cả</option>
          <option value="active">Đang hoạt động</option>
          <option value="locked">Đã khóa</option>
        </select>
      </div>

      <div class="md:col-span-3 flex gap-2">
        <button
          type="submit"
          class="flex-1 py-2 px-4 bg-primary text-on-primary rounded-lg text-label-md hover:opacity-90 cursor-pointer"
        >
          Lọc
        </button>
        <button
          type="button"
          class="py-2 px-4 bg-surface-container text-on-surface-variant rounded-lg text-label-md hover:bg-surface-dim cursor-pointer"
          @click="resetFilters"
        >
          Xóa
        </button>
      </div>
    </form>

    <!-- Table -->
    <div class="bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0px_4px_20px_rgba(0,0,0,0.04)] overflow-hidden">
      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low border-b border-outline-variant/40">
            <tr>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Khách hàng</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Số điện thoại</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Ngày tham gia</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-center">Tổng đơn</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Chi tiêu</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-center">Trạng thái</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/30">
            <tr v-if="isLoading">
              <td colspan="7" class="p-8 text-center text-on-surface-variant">Đang tải danh sách khách hàng...</td>
            </tr>
            <tr v-else-if="customers.length === 0">
              <td colspan="7" class="p-8 text-center text-on-surface-variant">Không tìm thấy khách hàng nào.</td>
            </tr>
            <tr v-for="cust in customers" :key="cust.customerId" class="hover:bg-surface-container-low/50">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                    :class="getAvatarClass(cust.customerId)"
                  >
                    {{ getInitials(cust.fullName, 'KH') }}
                  </div>
                  <div>
                    <p class="font-semibold text-on-surface">{{ cust.fullName || `Khách hàng #${cust.customerId}` }}</p>
                    <p class="text-label-sm text-outline">{{ cust.email || 'Chưa cập nhật email' }}</p>
                  </div>
                </div>
              </td>
              <td class="p-4 font-mono text-label-md">{{ cust.phoneNumber }}</td>
              <td class="p-4 text-on-surface-variant">{{ formatDate(cust.createdAt) }}</td>
              <td class="p-4 text-center font-semibold">{{ cust.totalOrders }}</td>
              <td class="p-4 text-right font-bold text-primary">{{ formatCurrency(cust.totalSpent) }}</td>
              <td class="p-4 text-center">
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-bold"
                  :class="
                    cust.isActive
                      ? 'bg-primary-fixed/50 text-on-primary-fixed-variant'
                      : 'bg-error-container text-error'
                  "
                >
                  {{ cust.isActive ? 'Hoạt động' : 'Đã khóa' }}
                </span>
              </td>
              <td class="p-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
                    title="Xem chi tiết khách hàng"
                    @click="openCustomerDetail(cust.customerId)"
                  >
                    <span class="material-symbols-outlined text-[20px]">visibility</span>
                  </button>
                  <button
                    type="button"
                    class="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
                    :class="cust.isActive ? 'hover:text-error' : 'hover:text-primary'"
                    :disabled="isActionLoading"
                    :title="cust.isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'"
                    @click="toggleLockCustomer(cust)"
                  >
                    <span class="material-symbols-outlined text-[20px]">
                      {{ cust.isActive ? 'lock' : 'lock_open' }}
                    </span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="p-4 flex flex-col md:flex-row items-center justify-between border-t border-outline-variant/30 gap-4">
        <p class="text-label-sm text-on-surface-variant">
          Trang {{ pageNumber }} / {{ Math.max(totalPages, 1) }} · Tổng {{ totalCount }} khách hàng
        </p>
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high disabled:opacity-40 cursor-pointer"
            :disabled="pageNumber <= 1"
            @click="goToPage(pageNumber - 1)"
          >
            <span class="material-symbols-outlined">chevron_left</span>
          </button>
          <button
            v-for="p in visiblePages"
            :key="p"
            type="button"
            class="w-9 h-9 flex items-center justify-center rounded-lg font-bold text-label-sm cursor-pointer"
            :class="
              p === pageNumber
                ? 'bg-primary text-on-primary shadow-sm'
                : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
            "
            @click="goToPage(p)"
          >
            {{ p }}
          </button>
          <button
            type="button"
            class="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high disabled:opacity-40 cursor-pointer"
            :disabled="pageNumber >= totalPages"
            @click="goToPage(pageNumber + 1)"
          >
            <span class="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Customer Detail Modal -->
    <div
      v-if="isDetailOpen"
      class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="closeCustomerDetail"
    >
      <div class="bg-white rounded-2xl shadow-xl border border-outline-variant w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-outline-variant/50 flex items-center justify-between">
          <h3 class="font-headline-sm text-headline-sm text-on-surface">Chi tiết khách hàng</h3>
          <button type="button" class="p-2 rounded-lg hover:bg-surface-container cursor-pointer" @click="closeCustomerDetail">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="p-6 overflow-y-auto custom-scrollbar space-y-5">
          <div v-if="isDetailLoading" class="py-8 text-center text-on-surface-variant">Đang tải chi tiết khách hàng...</div>
          <div v-if="detailError" class="p-3 rounded-lg bg-error-container/20 border border-red-200 text-error">
            {{ detailError }}
          </div>

          <template v-if="selectedCustomer && !isDetailLoading">
            <div class="flex items-center justify-between gap-4 p-4 rounded-xl bg-surface-container-low">
              <div class="flex items-center gap-3">
                <div
                  class="w-12 h-12 rounded-full flex items-center justify-center font-bold text-base"
                  :class="getAvatarClass(selectedCustomer.customerId)"
                >
                  {{ getInitials(selectedCustomer.fullName, 'KH') }}
                </div>
                <div>
                  <h4 class="font-bold text-on-surface text-headline-sm">
                    {{ selectedCustomer.fullName || `Khách hàng #${selectedCustomer.customerId}` }}
                  </h4>
                  <p class="text-label-sm text-on-surface-variant">
                    {{ selectedCustomer.phoneNumber }} · {{ selectedCustomer.email || 'Chưa có email' }}
                  </p>
                </div>
              </div>
              <span
                class="px-3 py-1 rounded-full text-xs font-bold"
                :class="
                  selectedCustomer.isActive
                    ? 'bg-primary-fixed/50 text-on-primary-fixed-variant'
                    : 'bg-error-container text-error'
                "
              >
                {{ selectedCustomer.isActive ? 'Đang hoạt động' : 'Đã khóa' }}
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-body-md">
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Giới tính</p>
                <p class="font-semibold mt-0.5">{{ selectedCustomer.gender || '—' }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Ngày sinh</p>
                <p class="font-semibold mt-0.5">{{ formatDate(selectedCustomer.dateOfBirth) }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Zalo ID</p>
                <p class="font-semibold mt-0.5 font-mono text-label-sm">{{ selectedCustomer.zaloId || '—' }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Ngày tạo</p>
                <p class="font-semibold mt-0.5">{{ formatDateTime(selectedCustomer.createdAt) }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Tổng đơn hàng</p>
                <p class="font-semibold mt-0.5">{{ selectedCustomer.totalOrders }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Tổng chi tiêu</p>
                <p class="font-bold text-primary mt-0.5">{{ formatCurrency(selectedCustomer.totalSpent) }}</p>
              </div>
            </div>

            <div class="space-y-2">
              <h5 class="text-label-md font-bold text-on-surface">Sổ địa chỉ ({{ selectedCustomer.addresses.length }})</h5>
              <div
                v-if="selectedCustomer.addresses.length === 0"
                class="p-4 rounded-xl bg-surface-container-low text-on-surface-variant text-center"
              >
                Khách hàng chưa lưu địa chỉ nào.
              </div>
              <div
                v-for="addr in selectedCustomer.addresses"
                :key="addr.customerAddressId"
                class="p-3.5 rounded-xl border border-outline-variant/50 flex items-start justify-between gap-3"
              >
                <div>
                  <p class="font-semibold text-on-surface">{{ addr.receiverName }} · {{ addr.receiverPhone }}</p>
                  <p class="text-body-md text-on-surface-variant mt-0.5">{{ addr.fullAddress }}</p>
                </div>
                <span
                  v-if="addr.isDefault"
                  class="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0"
                >
                  Mặc định
                </span>
              </div>
            </div>
          </template>
        </div>

        <div class="px-6 py-4 border-t border-outline-variant/50 flex justify-between items-center bg-surface-container-low">
          <button
            v-if="selectedCustomer"
            type="button"
            :disabled="isActionLoading"
            class="px-4 py-2 rounded-lg text-label-md cursor-pointer disabled:opacity-50"
            :class="
              selectedCustomer.isActive
                ? 'bg-error-container text-error'
                : 'bg-primary text-on-primary'
            "
            @click="toggleLockCustomer(selectedCustomer)"
          >
            {{ selectedCustomer.isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản' }}
          </button>
          <span v-else></span>
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-outline-variant bg-white text-on-surface text-label-md cursor-pointer"
            @click="closeCustomerDetail"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
