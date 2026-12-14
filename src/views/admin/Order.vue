<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { adminDashboardService, adminOrderService } from '@/services/admin.service';
import {
  ORDER_STATUS_LABELS,
  OrderStatusValue,
  PAYMENT_STATUS_LABELS,
  PaymentStatusValue,
  type AdminOrderDetailDto,
  type AdminOrderDto,
} from '@/types/api';
import {
  extractErrorMessage,
  formatCurrency,
  formatDateTime,
  getAvatarClass,
  getInitials,
} from '@/utils/adminFormat';

defineOptions({
  name: 'AdminOrder',
});

const route = useRoute();

const orders = ref<AdminOrderDto[]>([]);
const totalCount = ref(0);
const pageNumber = ref(1);
const pageSize = ref(10);
const totalPages = ref(0);

const searchKeywords = ref('');
const selectedOrderStatus = ref<OrderStatusValue | ''>('');
const selectedPaymentStatus = ref<PaymentStatusValue | ''>('');
const fromDate = ref('');
const toDate = ref('');

const isLoading = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

const selectedOrderIds = ref<number[]>([]);

// Insight summary metrics
const pendingTotal = ref(0);
const processingTotal = ref(0);
const cancelledTotal = ref(0);
const totalRevenue = ref(0);
const allOrdersTotal = ref(0);

// Hardcoded insight delta badges (API chưa trả về số liệu so sánh theo ngày/kỳ)
const hardcodedPendingDelta = '+2 hôm nay';
const hardcodedProcessingBadge = 'Ưu tiên xử lý';
const hardcodedRevenueTrend = '↑ 12%';

// Order detail modal
const isDetailOpen = ref(false);
const isDetailLoading = ref(false);
const isUpdatingOrder = ref(false);
const detailError = ref<string | null>(null);
const selectedOrderDetail = ref<AdminOrderDetailDto | null>(null);
const nextOrderStatus = ref<OrderStatusValue>(OrderStatusValue.PendingConfirmation);
const nextPaymentStatus = ref<PaymentStatusValue>(PaymentStatusValue.Unpaid);

const orderStatusFilterOptions = [
  { value: OrderStatusValue.PendingConfirmation, label: ORDER_STATUS_LABELS[OrderStatusValue.PendingConfirmation] },
  { value: OrderStatusValue.Processing, label: ORDER_STATUS_LABELS[OrderStatusValue.Processing] },
  { value: OrderStatusValue.Delivered, label: ORDER_STATUS_LABELS[OrderStatusValue.Delivered] },
  { value: OrderStatusValue.Received, label: ORDER_STATUS_LABELS[OrderStatusValue.Received] },
  { value: OrderStatusValue.Cancelled, label: ORDER_STATUS_LABELS[OrderStatusValue.Cancelled] },
];

const paymentStatusFilterOptions = [
  { value: PaymentStatusValue.Unpaid, label: PAYMENT_STATUS_LABELS[PaymentStatusValue.Unpaid] },
  { value: PaymentStatusValue.Paid, label: PAYMENT_STATUS_LABELS[PaymentStatusValue.Paid] },
];

const allRowsChecked = computed(
  () => orders.value.length > 0 && orders.value.every((o) => selectedOrderIds.value.includes(o.orderId))
);

const cancelledRate = computed(() => {
  if (allOrdersTotal.value <= 0) return '0%';
  return `${((cancelledTotal.value / allOrdersTotal.value) * 100).toFixed(1)}%`;
});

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

function getStatusValueFromLabel(label: string): OrderStatusValue {
  const entry = Object.entries(ORDER_STATUS_LABELS).find(([, text]) => text === label);
  return entry ? (Number(entry[0]) as OrderStatusValue) : OrderStatusValue.PendingConfirmation;
}

function getPaymentStatusValueFromLabel(label: string): PaymentStatusValue {
  const entry = Object.entries(PAYMENT_STATUS_LABELS).find(([, text]) => text === label);
  return entry ? (Number(entry[0]) as PaymentStatusValue) : PaymentStatusValue.Unpaid;
}

function getAllowedNextOrderStatuses(currentStatusLabel: string): { value: OrderStatusValue; label: string }[] {
  const current = getStatusValueFromLabel(currentStatusLabel);
  const transitions: Record<OrderStatusValue, OrderStatusValue[]> = {
    [OrderStatusValue.PendingConfirmation]: [
      OrderStatusValue.PendingConfirmation,
      OrderStatusValue.Processing,
      OrderStatusValue.Cancelled,
    ],
    [OrderStatusValue.Processing]: [
      OrderStatusValue.Processing,
      OrderStatusValue.Delivered,
      OrderStatusValue.Cancelled,
    ],
    [OrderStatusValue.Delivered]: [OrderStatusValue.Delivered, OrderStatusValue.Received],
    [OrderStatusValue.Received]: [OrderStatusValue.Received],
    [OrderStatusValue.Cancelled]: [OrderStatusValue.Cancelled],
  };

  return (transitions[current] ?? [current]).map((value) => ({
    value,
    label: ORDER_STATUS_LABELS[value],
  }));
}

function isOrderTerminal(statusLabel: string): boolean {
  const val = getStatusValueFromLabel(statusLabel);
  return val === OrderStatusValue.Received || val === OrderStatusValue.Cancelled;
}

function getOrderStatusClass(status: string): string {
  switch (status) {
    case 'Đã nhận hàng':
    case 'Đã giao hàng':
      return 'bg-green-100 text-green-700 border border-green-200';
    case 'Đang xử lý':
      return 'bg-amber-100 text-amber-700 border border-amber-200';
    case 'Chờ xác nhận':
      return 'bg-blue-100 text-blue-700 border border-blue-200';
    case 'Đã hủy':
      return 'bg-red-100 text-red-700 border border-red-200';
    default:
      return 'bg-surface-container text-on-surface-variant border border-outline-variant';
  }
}

function getPaymentStatusClass(status: string): string {
  return status === 'Đã thanh toán'
    ? 'bg-primary-container/20 text-on-primary-container border border-primary-container/30'
    : 'bg-surface-container-high text-on-surface-variant border border-outline-variant';
}

function toggleSelectAll(checked: boolean) {
  if (checked) {
    selectedOrderIds.value = orders.value.map((o) => o.orderId);
  } else {
    selectedOrderIds.value = [];
  }
}

function toggleRowSelection(orderId: number, checked: boolean) {
  if (checked) {
    if (!selectedOrderIds.value.includes(orderId)) {
      selectedOrderIds.value.push(orderId);
    }
  } else {
    selectedOrderIds.value = selectedOrderIds.value.filter((id) => id !== orderId);
  }
}

async function fetchOrders() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    const res = await adminOrderService.getList({
      searchTerm: searchKeywords.value.trim() || undefined,
      orderStatusValue: selectedOrderStatus.value === '' ? undefined : selectedOrderStatus.value,
      paymentStatusValue: selectedPaymentStatus.value === '' ? undefined : selectedPaymentStatus.value,
      fromDate: fromDate.value ? new Date(fromDate.value).toISOString() : undefined,
      toDate: toDate.value ? new Date(`${toDate.value}T23:59:59`).toISOString() : undefined,
      pageNumber: pageNumber.value,
      pageSize: pageSize.value,
    });

    orders.value = res.items;
    totalCount.value = res.totalCount;
    pageNumber.value = res.pageNumber;
    totalPages.value = res.totalPages;
    selectedOrderIds.value = [];
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách đơn hàng.');
  } finally {
    isLoading.value = false;
  }
}

async function fetchInsights() {
  try {
    const [summaryRes, processingRes, cancelledRes] = await Promise.all([
      adminDashboardService.getSummary(),
      adminOrderService.getList({ orderStatusValue: OrderStatusValue.Processing, pageNumber: 1, pageSize: 1 }),
      adminOrderService.getList({ orderStatusValue: OrderStatusValue.Cancelled, pageNumber: 1, pageSize: 1 }),
    ]);

    pendingTotal.value = summaryRes.pendingOrders;
    totalRevenue.value = summaryRes.totalRevenue;
    allOrdersTotal.value = summaryRes.totalOrders;
    processingTotal.value = processingRes.totalCount;
    cancelledTotal.value = cancelledRes.totalCount;
  } catch {
    // Non-blocking insight summary
  }
}

async function openOrderDetail(orderId: number) {
  isDetailOpen.value = true;
  isDetailLoading.value = true;
  detailError.value = null;
  selectedOrderDetail.value = null;

  try {
    const detail = await adminOrderService.getById(orderId);
    selectedOrderDetail.value = detail;
    nextOrderStatus.value = getStatusValueFromLabel(detail.orderStatus);
    nextPaymentStatus.value = getPaymentStatusValueFromLabel(detail.paymentStatus);
  } catch (err) {
    detailError.value = extractErrorMessage(err, 'Không thể tải chi tiết đơn hàng.');
  } finally {
    isDetailLoading.value = false;
  }
}

function closeOrderDetail() {
  isDetailOpen.value = false;
  selectedOrderDetail.value = null;
  detailError.value = null;
}

async function saveOrderUpdates() {
  if (!selectedOrderDetail.value) return;
  const orderId = selectedOrderDetail.value.orderId;
  const currentStatusVal = getStatusValueFromLabel(selectedOrderDetail.value.orderStatus);
  const currentPaymentVal = getPaymentStatusValueFromLabel(selectedOrderDetail.value.paymentStatus);

  const statusChanged = nextOrderStatus.value !== currentStatusVal;
  const paymentChanged = nextPaymentStatus.value !== currentPaymentVal;

  if (!statusChanged && !paymentChanged) {
    closeOrderDetail();
    return;
  }

  isUpdatingOrder.value = true;
  detailError.value = null;
  successMessage.value = null;

  try {
    if (statusChanged) {
      await adminOrderService.updateStatus(orderId, nextOrderStatus.value);
    }
    if (paymentChanged) {
      await adminOrderService.updatePaymentStatus(orderId, nextPaymentStatus.value);
    }

    const updatedCode = selectedOrderDetail.value.orderCode;
    const refreshed = await adminOrderService.getById(orderId);
    selectedOrderDetail.value = refreshed;
    nextOrderStatus.value = getStatusValueFromLabel(refreshed.orderStatus);
    nextPaymentStatus.value = getPaymentStatusValueFromLabel(refreshed.paymentStatus);
    successMessage.value = `Đã cập nhật đơn hàng ${updatedCode}.`;

    await Promise.all([fetchOrders(), fetchInsights()]);
  } catch (err) {
    detailError.value = extractErrorMessage(err, 'Không thể cập nhật trạng thái đơn hàng.');
  } finally {
    isUpdatingOrder.value = false;
  }
}

function applyFilters() {
  pageNumber.value = 1;
  fetchOrders();
}

function resetFilters() {
  searchKeywords.value = '';
  selectedOrderStatus.value = '';
  selectedPaymentStatus.value = '';
  fromDate.value = '';
  toDate.value = '';
  pageNumber.value = 1;
  fetchOrders();
}

function goToPage(target: number) {
  if (target < 1 || target > Math.max(totalPages.value, 1) || target === pageNumber.value) return;
  pageNumber.value = target;
  fetchOrders();
}

function exportCsv() {
  const headers = ['Ma don', 'Khach hang', 'Ngay dat', 'Phuong thuc', 'Trang thai don', 'Thanh toan', 'Tong thanh toan'];
  const rows = orders.value.map((o) => [
    o.orderCode,
    o.customerName || `Khach #${o.customerId}`,
    formatDateTime(o.orderDate),
    o.paymentMethod,
    o.orderStatus,
    o.paymentStatus,
    String(o.totalPayAmount),
  ]);
  const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', `vncmart-orders-page-${pageNumber.value}.csv`);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

watch(
  () => route.query.search,
  (val) => {
    if (typeof val === 'string') {
      searchKeywords.value = val;
      pageNumber.value = 1;
      fetchOrders();
    }
  }
);

onMounted(async () => {
  if (typeof route.query.search === 'string') {
    searchKeywords.value = route.query.search;
  }
  await Promise.all([fetchOrders(), fetchInsights()]);

  const orderIdParam = Number(route.query.orderId);
  if (Number.isInteger(orderIdParam) && orderIdParam > 0) {
    openOrderDetail(orderIdParam);
  }
});
</script>

<template>
  <div class="p-gutter max-w-container-max mx-auto space-y-6">
    <!-- Page Header -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h2 class="font-headline-md text-headline-md text-primary leading-tight">Quản lý đơn hàng</h2>
        <p class="text-on-surface-variant mt-1">
          Tìm thấy <span class="font-bold text-on-surface">{{ totalCount }}</span> đơn hàng trong hệ thống.
        </p>
      </div>
      <div class="flex gap-3">
        <button
          type="button"
          class="px-4 py-2 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md flex items-center gap-2 hover:bg-surface-container transition-colors cursor-pointer"
          @click="fetchOrders"
        >
          <span class="material-symbols-outlined text-[18px]">refresh</span> Làm mới
        </button>
        <button
          type="button"
          class="px-4 py-2 bg-surface-container-highest text-on-surface-variant rounded-lg font-label-md flex items-center gap-2 hover:bg-surface-dim transition-colors cursor-pointer"
          @click="exportCsv"
        >
          <span class="material-symbols-outlined text-[18px]">download</span> Xuất CSV
        </button>
      </div>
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

    <!-- Filter Bar -->
    <form
      class="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.04)] border border-outline-variant/40 items-end"
      @submit.prevent="applyFilters"
    >
      <div class="md:col-span-3">
        <label class="block text-label-sm text-outline mb-1 px-1">Từ khóa</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            v-model="searchKeywords"
            class="admin-filter-input w-full bg-surface border border-outline-variant/60 rounded-lg pl-10 pr-3 py-2 text-body-md"
            placeholder="Mã đơn, tên khách..."
            type="text"
          />
        </div>
      </div>

      <div class="md:col-span-2">
        <label class="block text-label-sm text-outline mb-1 px-1">Trạng thái đơn</label>
        <select
          v-model="selectedOrderStatus"
          class="admin-filter-select w-full bg-surface border border-outline-variant/60 rounded-lg px-3 py-2 text-body-md cursor-pointer"
        >
          <option value="">Tất cả</option>
          <option v-for="opt in orderStatusFilterOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="md:col-span-2">
        <label class="block text-label-sm text-outline mb-1 px-1">Thanh toán</label>
        <select
          v-model="selectedPaymentStatus"
          class="admin-filter-select w-full bg-surface border border-outline-variant/60 rounded-lg px-3 py-2 text-body-md cursor-pointer"
        >
          <option value="">Tất cả</option>
          <option v-for="opt in paymentStatusFilterOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <div class="md:col-span-3 flex gap-2">
        <div class="flex-1">
          <label class="block text-label-sm text-outline mb-1 px-1">Từ ngày</label>
          <input
            v-model="fromDate"
            class="admin-filter-input w-full bg-surface border border-outline-variant/60 rounded-lg px-2.5 py-2 text-body-md"
            type="date"
          />
        </div>
        <div class="flex-1">
          <label class="block text-label-sm text-outline mb-1 px-1">Đến ngày</label>
          <input
            v-model="toDate"
            class="admin-filter-input w-full bg-surface border border-outline-variant/60 rounded-lg px-2.5 py-2 text-body-md"
            type="date"
          />
        </div>
      </div>

      <div class="md:col-span-2 flex gap-2">
        <button
          type="submit"
          class="flex-1 py-2 px-3 bg-primary text-on-primary rounded-lg text-label-md hover:opacity-90 cursor-pointer"
        >
          Lọc
        </button>
        <button
          type="button"
          class="py-2 px-3 bg-surface-container text-on-surface-variant rounded-lg text-label-md hover:bg-surface-dim cursor-pointer"
          @click="resetFilters"
        >
          Xóa
        </button>
      </div>
    </form>

    <!-- Data Table Section -->
    <div class="bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.04)] border border-outline-variant/40 overflow-hidden">
      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low border-b border-outline-variant/40">
            <tr>
              <th class="p-4 w-12 text-center">
                <input
                  :checked="allRowsChecked"
                  class="rounded border-outline-variant text-primary cursor-pointer"
                  type="checkbox"
                  @change="toggleSelectAll(($event.target as HTMLInputElement).checked)"
                />
              </th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Mã đơn</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Khách hàng</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Ngày đặt</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Phương thức</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Trạng thái đơn</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Thanh toán</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Tổng tiền</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/30">
            <tr v-if="isLoading">
              <td colspan="9" class="p-8 text-center text-on-surface-variant">Đang tải danh sách đơn hàng...</td>
            </tr>
            <tr v-else-if="orders.length === 0">
              <td colspan="9" class="p-8 text-center text-on-surface-variant">Không có đơn hàng nào phù hợp.</td>
            </tr>
            <tr
              v-for="order in orders"
              :key="order.orderId"
              class="hover:bg-surface-container-low/50 transition-colors"
              :class="{ 'bg-primary-container/10': selectedOrderIds.includes(order.orderId) }"
            >
              <td class="p-4 text-center">
                <input
                  :checked="selectedOrderIds.includes(order.orderId)"
                  class="rounded border-outline-variant text-primary cursor-pointer"
                  type="checkbox"
                  @change="toggleRowSelection(order.orderId, ($event.target as HTMLInputElement).checked)"
                />
              </td>
              <td class="p-4 font-bold text-primary">{{ order.orderCode }}</td>
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                    :class="getAvatarClass(order.customerId)"
                  >
                    {{ getInitials(order.customerName, `#${order.customerId}`) }}
                  </div>
                  <div>
                    <p class="text-label-md text-on-surface">
                      {{ order.customerName || `Khách hàng #${order.customerId}` }}
                    </p>
                    <p class="text-label-sm text-outline">ID: #{{ order.customerId }}</p>
                  </div>
                </div>
              </td>
              <td class="p-4 text-on-surface-variant">{{ formatDateTime(order.orderDate) }}</td>
              <td class="p-4 text-label-sm font-medium">{{ order.paymentMethod }}</td>
              <td class="p-4">
                <span class="px-3 py-1 rounded-full text-[11px] font-bold" :class="getOrderStatusClass(order.orderStatus)">
                  {{ order.orderStatus }}
                </span>
              </td>
              <td class="p-4">
                <span class="px-3 py-1 rounded-full text-[11px] font-bold" :class="getPaymentStatusClass(order.paymentStatus)">
                  {{ order.paymentStatus }}
                </span>
              </td>
              <td class="p-4 font-bold text-right">{{ formatCurrency(order.totalPayAmount) }}</td>
              <td class="p-4 text-right">
                <div class="flex justify-end gap-1">
                  <button
                    type="button"
                    class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    title="Xem chi tiết & cập nhật"
                    @click="openOrderDetail(order.orderId)"
                  >
                    <span class="material-symbols-outlined">visibility</span>
                  </button>
                  <button
                    type="button"
                    class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    title="Cập nhật trạng thái"
                    @click="openOrderDetail(order.orderId)"
                  >
                    <span class="material-symbols-outlined">edit</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="p-4 flex flex-col md:flex-row items-center justify-between border-t border-outline-variant/30 gap-4">
        <p class="text-label-sm text-on-surface-variant">
          Trang {{ pageNumber }} / {{ Math.max(totalPages, 1) }} · Tổng {{ totalCount }} đơn hàng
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

    <!-- Insight Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
      <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex flex-col">
        <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Chờ xác nhận</span>
        <div class="flex items-end justify-between">
          <span class="text-headline-sm font-bold text-on-surface">{{ pendingTotal }}</span>
          <span class="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-xs font-bold">{{ hardcodedPendingDelta }}</span>
        </div>
      </div>
      <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex flex-col">
        <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Đang xử lý</span>
        <div class="flex items-end justify-between">
          <span class="text-headline-sm font-bold text-on-surface">{{ processingTotal }}</span>
          <span class="text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-xs font-bold">{{ hardcodedProcessingBadge }}</span>
        </div>
      </div>
      <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex flex-col">
        <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Tổng doanh thu</span>
        <div class="flex items-end justify-between">
          <span class="text-headline-sm font-bold text-primary">{{ formatCurrency(totalRevenue) }}</span>
          <span class="text-primary bg-primary-container/10 px-2 py-0.5 rounded text-xs font-bold">{{ hardcodedRevenueTrend }}</span>
        </div>
      </div>
      <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex flex-col">
        <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Đã hủy</span>
        <div class="flex items-end justify-between">
          <span class="text-headline-sm font-bold text-error">{{ cancelledTotal }}</span>
          <span class="text-error bg-error-container px-2 py-0.5 rounded text-xs font-bold">{{ cancelledRate }}</span>
        </div>
      </div>
    </div>

    <!-- Order Detail & Status Update Modal -->
    <div
      v-if="isDetailOpen"
      class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="closeOrderDetail"
    >
      <div class="bg-white rounded-2xl shadow-xl border border-outline-variant w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-outline-variant/50 flex items-center justify-between">
          <div>
            <h3 class="font-headline-sm text-headline-sm text-on-surface">
              Chi tiết đơn hàng {{ selectedOrderDetail?.orderCode || '' }}
            </h3>
            <p v-if="selectedOrderDetail" class="text-label-sm text-on-surface-variant">
              Đặt lúc {{ formatDateTime(selectedOrderDetail.orderDate) }} · Phương thức: {{ selectedOrderDetail.paymentMethod }}
            </p>
          </div>
          <button
            type="button"
            class="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
            @click="closeOrderDetail"
          >
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="p-6 overflow-y-auto custom-scrollbar space-y-5">
          <div v-if="isDetailLoading" class="py-10 text-center text-on-surface-variant">Đang tải chi tiết đơn hàng...</div>

          <div
            v-if="detailError"
            class="p-3 rounded-lg bg-error-container/20 border border-red-200 text-error text-body-md"
          >
            {{ detailError }}
          </div>

          <template v-if="selectedOrderDetail && !isDetailLoading">
            <!-- Receiver Info & Status Controls -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="p-4 rounded-xl bg-surface-container-low space-y-1.5">
                <p class="text-label-sm text-on-surface-variant uppercase font-bold">Thông tin người nhận</p>
                <p class="text-label-md text-on-surface">
                  {{ selectedOrderDetail.receiverName }} · {{ selectedOrderDetail.receiverPhone }}
                </p>
                <p class="text-body-md text-on-surface-variant">{{ selectedOrderDetail.shippingAddress }}</p>
                <p v-if="selectedOrderDetail.note" class="text-label-sm text-secondary">
                  Ghi chú: {{ selectedOrderDetail.note }}
                </p>
              </div>

              <div class="p-4 rounded-xl bg-surface-container-low space-y-3">
                <p class="text-label-sm text-on-surface-variant uppercase font-bold">Cập nhật trạng thái</p>
                <div>
                  <label class="block text-label-sm text-on-surface-variant mb-1">Trạng thái đơn hàng</label>
                  <select
                    v-model="nextOrderStatus"
                    :disabled="isOrderTerminal(selectedOrderDetail.orderStatus) || isUpdatingOrder"
                    class="admin-filter-select w-full bg-white border border-outline-variant rounded-lg px-3 py-2 text-body-md disabled:opacity-60"
                  >
                    <option
                      v-for="opt in getAllowedNextOrderStatuses(selectedOrderDetail.orderStatus)"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                  <p v-if="isOrderTerminal(selectedOrderDetail.orderStatus)" class="text-[11px] text-outline mt-1">
                    Đơn ở trạng thái cuối ({{ selectedOrderDetail.orderStatus }}), không thể thay đổi.
                  </p>
                </div>

                <div>
                  <label class="block text-label-sm text-on-surface-variant mb-1">Trạng thái thanh toán</label>
                  <select
                    v-model="nextPaymentStatus"
                    :disabled="isUpdatingOrder"
                    class="admin-filter-select w-full bg-white border border-outline-variant rounded-lg px-3 py-2 text-body-md"
                  >
                    <option v-for="opt in paymentStatusFilterOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Items -->
            <div class="border border-outline-variant/50 rounded-xl overflow-hidden">
              <table class="w-full text-left border-collapse">
                <thead class="bg-surface-container-low text-label-sm text-on-surface-variant uppercase">
                  <tr>
                    <th class="p-3">Sản phẩm</th>
                    <th class="p-3 text-right">Đơn giá</th>
                    <th class="p-3 text-center">SL</th>
                    <th class="p-3 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant/30 text-body-md">
                  <tr v-for="item in selectedOrderDetail.items" :key="item.orderItemId">
                    <td class="p-3 font-medium text-on-surface">{{ item.productName }}</td>
                    <td class="p-3 text-right">{{ formatCurrency(item.price) }}</td>
                    <td class="p-3 text-center">{{ item.quantity }}</td>
                    <td class="p-3 text-right font-semibold">{{ formatCurrency(item.amount) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Totals -->
            <div class="flex justify-end">
              <div class="w-full sm:w-72 space-y-1.5 text-body-md">
                <div class="flex justify-between text-on-surface-variant">
                  <span>Tiền hàng:</span>
                  <span>{{ formatCurrency(selectedOrderDetail.totalOriginalAmount) }}</span>
                </div>
                <div class="flex justify-between text-on-surface-variant">
                  <span>Giảm giá:</span>
                  <span>-{{ formatCurrency(selectedOrderDetail.discountAmount) }}</span>
                </div>
                <div class="flex justify-between text-on-surface-variant">
                  <span>Phí vận chuyển:</span>
                  <span>{{ formatCurrency(selectedOrderDetail.shippingFee) }}</span>
                </div>
                <div class="flex justify-between font-bold text-on-surface text-headline-sm pt-2 border-t border-outline-variant/40">
                  <span>Tổng thanh toán:</span>
                  <span class="text-primary">{{ formatCurrency(selectedOrderDetail.totalPayAmount) }}</span>
                </div>
              </div>
            </div>
          </template>
        </div>

        <div class="px-6 py-4 border-t border-outline-variant/50 flex justify-end gap-3 bg-surface-container-low">
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-outline-variant bg-white text-on-surface text-label-md cursor-pointer"
            @click="closeOrderDetail"
          >
            Đóng
          </button>
          <button
            v-if="selectedOrderDetail"
            type="button"
            :disabled="isUpdatingOrder"
            class="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md hover:opacity-90 disabled:opacity-50 cursor-pointer"
            @click="saveOrderUpdates"
          >
            {{ isUpdatingOrder ? 'Đang cập nhật...' : 'Lưu cập nhật' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
