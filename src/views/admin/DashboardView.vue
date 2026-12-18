<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { adminDashboardService } from '@/services/admin.service';
import type {
  DashboardSummaryDto,
  RecentOrderDto,
  RevenueChartDto,
  TopProductDto,
} from '@/types/api';
import {
  extractErrorMessage,
  formatCurrency,
  formatDate,
  getAvatarClass,
  getInitials,
} from '@/utils/adminFormat';

defineOptions({
  name: 'AdminDashboardView',
});

const router = useRouter();

const isLoading = ref(false);
const isRevenueLoading = ref(false);
const errorMessage = ref<string | null>(null);

const rangeDays = ref<7 | 30 | 90>(30);
const lowStockThreshold = ref(10);

const summary = ref<DashboardSummaryDto>({
  totalRevenue: 0,
  totalOrders: 0,
  todayOrders: 0,
  pendingOrders: 0,
  totalCustomers: 0,
  totalProducts: 0,
  lowStockProducts: 0,
});

const revenueSeries = ref<RevenueChartDto[]>([]);
const topProducts = ref<TopProductDto[]>([]);
const recentOrders = ref<RecentOrderDto[]>([]);
const selectedStatus = ref<string>('ALL');

// Hardcoded comparison badges (API /api/admin/dashboard/summary chưa trả về % tăng trưởng so với kỳ trước)
const hardcodedRevenueTrend = '+12%';
const hardcodedOrdersTrend = '+5%';

const statusOptions = [
  'ALL',
  'Chờ xác nhận',
  'Đang xử lý',
  'Đã giao hàng',
  'Đã nhận hàng',
  'Đã hủy',
];

const filteredOrders = computed(() => {
  if (selectedStatus.value === 'ALL') {
    return recentOrders.value;
  }
  return recentOrders.value.filter((order) => order.orderStatus === selectedStatus.value);
});

const maxQuantitySold = computed(() => {
  if (topProducts.value.length === 0) return 1;
  return Math.max(...topProducts.value.map((p) => p.totalQuantitySold), 1);
});

const revenuePeriodTotal = computed(() =>
  revenueSeries.value.reduce((acc, item) => acc + item.revenue, 0)
);

const revenuePeriodOrders = computed(() =>
  revenueSeries.value.reduce((acc, item) => acc + item.orderCount, 0)
);

const chartPoints = computed(() => {
  const items = revenueSeries.value;
  if (items.length === 0) return [];
  const maxRevenue = Math.max(...items.map((item) => item.revenue), 1);
  const width = 600;
  const height = 180;
  const padY = 16;
  const usableHeight = height - padY * 2;

  return items.map((item, idx) => {
    const x = items.length === 1 ? width / 2 : (idx / (items.length - 1)) * width;
    const y = height - padY - (item.revenue / maxRevenue) * usableHeight;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      date: formatDate(item.date),
      revenue: item.revenue,
      orderCount: item.orderCount,
    };
  });
});

const chartLinePath = computed(() => {
  const pts = chartPoints.value;
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    const p = pts[0]!;
    return `M0,${p.y} L600,${p.y}`;
  }
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
});

const chartAreaPath = computed(() => {
  const pts = chartPoints.value;
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    const p = pts[0]!;
    return `M0,${p.y} L600,${p.y} L600,180 L0,180 Z`;
  }
  const first = pts[0]!;
  const last = pts[pts.length - 1]!;
  return `${chartLinePath.value} L${last.x},180 L${first.x},180 Z`;
});

const xAxisLabels = computed(() => {
  const pts = chartPoints.value;
  if (pts.length <= 4) return pts.map((p) => p.date);
  const step = Math.floor((pts.length - 1) / 3);
  return [pts[0]!.date, pts[step]!.date, pts[step * 2]!.date, pts[pts.length - 1]!.date];
});

function getDateRangeParams(days: number) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - days);
  return {
    fromDate: from.toISOString(),
    toDate: to.toISOString(),
  };
}

function getOrderStatusClass(status: string): string {
  switch (status) {
    case 'Đã nhận hàng':
    case 'Đã giao hàng':
      return 'bg-primary/10 text-primary border-primary/20';
    case 'Đang xử lý':
      return 'bg-secondary-container/20 text-secondary border-secondary/20';
    case 'Chờ xác nhận':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Đã hủy':
      return 'bg-error/10 text-error border-red-200';
    default:
      return 'bg-surface-container text-on-surface-variant border-outline-variant';
  }
}

async function fetchRevenue() {
  isRevenueLoading.value = true;
  try {
    revenueSeries.value = await adminDashboardService.getRevenue(getDateRangeParams(rangeDays.value));
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải biểu đồ doanh thu.');
  } finally {
    isRevenueLoading.value = false;
  }
}

async function fetchDashboard() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    const [summaryRes, revenueRes, topRes, recentRes] = await Promise.all([
      adminDashboardService.getSummary({ lowStockThreshold: lowStockThreshold.value }),
      adminDashboardService.getRevenue(getDateRangeParams(rangeDays.value)),
      adminDashboardService.getTopProducts({ top: 5 }),
      adminDashboardService.getRecentOrders({ take: 10 }),
    ]);

    summary.value = summaryRes;
    revenueSeries.value = revenueRes;
    topProducts.value = topRes;
    recentOrders.value = recentRes;
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải dữ liệu Dashboard.');
  } finally {
    isLoading.value = false;
  }
}

function exportCsvReport() {
  const headers = ['Ngay', 'Doanh thu (VND)', 'So don hang'];
  const rows = revenueSeries.value.map((item) => [
    formatDate(item.date),
    String(item.revenue),
    String(item.orderCount),
  ]);
  const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `vncmart-revenue-${rangeDays.value}d.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function openOrderDetail(orderId: number) {
  router.push({ name: 'AdminOrders', query: { orderId: String(orderId) } });
}

watch(rangeDays, () => {
  fetchRevenue();
});

onMounted(() => {
  fetchDashboard();
});
</script>

<template>
  <div class="p-gutter space-y-lg max-w-container-max mx-auto">
    <!-- PAGE HEADER -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
      <div>
        <h2 class="font-display-lg text-display-lg text-on-surface">Dashboard Overview</h2>
        <p class="text-body-lg text-on-surface-variant mt-1">
          Tổng quan hoạt động kinh doanh của VNC Mart theo dữ liệu thời gian thực.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <select
          v-model="rangeDays"
          aria-label="Khoảng thời gian doanh thu"
          class="admin-filter-select px-4 py-2 bg-white border border-outline-variant text-on-surface font-label-md rounded-lg cursor-pointer"
        >
          <option :value="7">7 ngày qua</option>
          <option :value="30">30 ngày qua</option>
          <option :value="90">90 ngày qua</option>
        </select>
        <button
          type="button"
          class="px-4 py-2 border border-outline-variant bg-white text-on-surface font-label-md rounded-lg flex items-center gap-2 hover:bg-surface-container transition-colors cursor-pointer"
          :disabled="isLoading"
          @click="fetchDashboard"
        >
          <span class="material-symbols-outlined text-[18px]">refresh</span>
          Làm mới
        </button>
        <button
          type="button"
          class="px-4 py-2 bg-primary text-on-primary font-label-md rounded-lg flex items-center gap-2 shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
          @click="exportCsvReport"
        >
          <span class="material-symbols-outlined text-[18px]">download</span>
          Xuất CSV doanh thu
        </button>
      </div>
    </div>

    <div
      v-if="errorMessage"
      class="p-4 rounded-xl bg-error-container/20 border border-red-200 text-error flex items-center justify-between gap-4 mb-4"
    >
      <div class="flex items-center gap-2 text-body-md">
        <span class="material-symbols-outlined">error</span>
        <span>{{ errorMessage }}</span>
      </div>
      <button type="button" class="text-label-md underline cursor-pointer" @click="fetchDashboard">Thử lại</button>
    </div>

    <!-- PRIMARY SUMMARY METRICS -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter mb-4">
      <!-- Total Revenue -->
      <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
        <div class="flex justify-between items-start">
          <div class="p-3 bg-primary-container/20 text-primary rounded-xl">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">payments</span>
          </div>
          <span
            class="text-xs font-bold text-primary flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-full"
            title="Chỉ số tăng trưởng mẫu (chưa có trong API summary)"
          >
            <span class="material-symbols-outlined text-[14px]">trending_up</span> {{ hardcodedRevenueTrend }}
          </span>
        </div>
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Tổng doanh thu</p>
          <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {{ isLoading ? '...' : formatCurrency(summary.totalRevenue) }}
          </h3>
        </div>
      </div>

      <!-- Total Orders -->
      <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
        <div class="flex justify-between items-start">
          <div class="p-3 bg-secondary-container/20 text-secondary rounded-xl">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">shopping_bag</span>
          </div>
          <span
            class="text-xs font-bold text-secondary flex items-center gap-1 bg-secondary/10 px-2 py-1 rounded-full"
            title="Chỉ số tăng trưởng mẫu (chưa có trong API summary)"
          >
            <span class="material-symbols-outlined text-[14px]">trending_up</span> {{ hardcodedOrdersTrend }}
          </span>
        </div>
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Tổng đơn hàng</p>
          <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {{ isLoading ? '...' : summary.totalOrders }}
          </h3>
        </div>
      </div>

      <!-- Pending Orders -->
      <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
        <div class="flex justify-between items-start">
          <div class="p-3 bg-tertiary-container/20 text-tertiary rounded-xl">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">pending_actions</span>
          </div>
          <span class="text-xs font-bold text-tertiary bg-tertiary/10 px-2 py-1 rounded-full">
            Hôm nay: {{ summary.todayOrders }}
          </span>
        </div>
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Đơn chờ xác nhận</p>
          <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {{ isLoading ? '...' : summary.pendingOrders }}
          </h3>
        </div>
      </div>

      <!-- Low Stock -->
      <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
        <div class="flex justify-between items-start">
          <div class="p-3 bg-error-container/20 text-error rounded-xl">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">warning</span>
          </div>
          <span class="text-xs font-bold text-error bg-error/10 px-2 py-1 rounded-full">
            Tồn ≤ {{ lowStockThreshold }}
          </span>
        </div>
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Sắp hết hàng</p>
          <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {{ isLoading ? '...' : summary.lowStockProducts }}
          </h3>
        </div>
      </div>
    </div>

    <!-- SECONDARY COUNTS FROM SUMMARY API -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-4">
      <div class="glass-card p-md rounded-xl flex items-center justify-between">
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase">Đơn hàng hôm nay</p>
          <p class="text-headline-sm font-bold text-on-surface mt-0.5">{{ summary.todayOrders }}</p>
        </div>
        <span class="material-symbols-outlined text-primary text-[28px]">today</span>
      </div>
      <div class="glass-card p-md rounded-xl flex items-center justify-between">
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase">Tổng khách hàng</p>
          <p class="text-headline-sm font-bold text-on-surface mt-0.5">{{ summary.totalCustomers }}</p>
        </div>
        <span class="material-symbols-outlined text-primary text-[28px]">group</span>
      </div>
      <div class="glass-card p-md rounded-xl flex items-center justify-between">
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase">Tổng sản phẩm</p>
          <p class="text-headline-sm font-bold text-on-surface mt-0.5">{{ summary.totalProducts }}</p>
        </div>
        <span class="material-symbols-outlined text-primary text-[28px]">inventory_2</span>
      </div>
    </div>

    <!-- CHARTS ROW -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-gutter mb-4">
      <!-- Revenue Trend -->
      <div class="glass-card p-lg rounded-2xl space-y-md">
        <div class="flex justify-between items-center">
          <div>
            <h4 class="font-headline-sm text-headline-sm text-on-surface">Xu hướng doanh thu</h4>
            <p class="text-label-sm text-on-surface-variant mt-0.5">
              {{ formatCurrency(revenuePeriodTotal) }} ({{ revenuePeriodOrders }} đơn)
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-primary inline-block"></span>
            <span class="text-label-sm text-on-surface-variant">{{ rangeDays }} ngày qua</span>
          </div>
        </div>

        <div
          v-if="isRevenueLoading"
          class="h-56 flex items-center justify-center text-on-surface-variant text-body-md"
        >
          Đang tải biểu đồ doanh thu...
        </div>
        <div
          v-else-if="revenueSeries.length === 0"
          class="h-56 flex items-center justify-center text-on-surface-variant text-body-md border border-dashed border-outline-variant rounded-xl"
        >
          Chưa có dữ liệu doanh thu trong khoảng thời gian này.
        </div>
        <div v-else class="space-y-2">
          <div class="h-48 w-full relative border-b border-l border-outline-variant px-2 pt-2">
            <svg class="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 180">
              <defs>
                <linearGradient id="vncRevenueGrad" x1="0%" x2="0%" y1="0%" y2="100%">
                  <stop offset="0%" stop-color="#006c49" stop-opacity="0.25" />
                  <stop offset="100%" stop-color="#006c49" stop-opacity="0" />
                </linearGradient>
              </defs>
              <path :d="chartAreaPath" fill="url(#vncRevenueGrad)" />
              <path :d="chartLinePath" fill="none" stroke="#006c49" stroke-width="2.5" />
              <circle
                v-for="(pt, idx) in chartPoints"
                :key="idx"
                :cx="pt.x"
                :cy="pt.y"
                r="4"
                fill="#006c49"
                stroke="#ffffff"
                stroke-width="1.5"
              >
                <title>{{ pt.date }}: {{ formatCurrency(pt.revenue) }} ({{ pt.orderCount }} đơn)</title>
              </circle>
            </svg>
          </div>
          <div class="flex justify-between text-[11px] text-on-surface-variant font-semibold px-1">
            <span v-for="(label, idx) in xAxisLabels" :key="idx">{{ label }}</span>
          </div>
        </div>
      </div>

      <!-- Top Selling Products -->
      <div class="glass-card p-lg rounded-2xl space-y-md">
        <div class="flex justify-between items-center">
          <h4 class="font-headline-sm text-headline-sm text-on-surface">Sản phẩm bán chạy</h4>
          <RouterLink :to="{ name: 'AdminProducts' }" class="text-primary font-label-md hover:underline">
            Xem tất cả
          </RouterLink>
        </div>

        <div v-if="isLoading" class="py-12 text-center text-on-surface-variant">Đang tải...</div>
        <div v-else-if="topProducts.length === 0" class="py-12 text-center text-on-surface-variant">
          Chưa có dữ liệu sản phẩm bán chạy.
        </div>
        <div v-else class="space-y-4">
          <div v-for="(product, index) in topProducts" :key="product.productId" class="space-y-1.5">
            <div class="flex justify-between items-center text-label-sm text-on-surface gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <img
                  v-if="product.thumbnailUrl"
                  :src="product.thumbnailUrl"
                  :alt="product.productName"
                  class="w-7 h-7 rounded object-cover border border-outline-variant/50 shrink-0"
                />
                <div
                  v-else
                  class="w-7 h-7 rounded bg-surface-container flex items-center justify-center text-primary shrink-0"
                >
                  <span class="material-symbols-outlined text-[16px]">inventory_2</span>
                </div>
                <span class="truncate font-semibold">{{ product.productName }}</span>
              </div>
              <span class="font-bold shrink-0">
                {{ product.totalQuantitySold }} đã bán · {{ formatCurrency(product.totalRevenue) }}
              </span>
            </div>
            <div class="w-full bg-surface-container rounded-full h-2 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-700"
                :class="index === 0 ? 'bg-primary' : 'bg-primary-container'"
                :style="{ width: `${Math.round((product.totalQuantitySold / maxQuantitySold) * 100)}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- RECENT ORDERS TABLE -->
    <div class="glass-card rounded-2xl overflow-hidden mb-4">
      <div class="p-lg border-b border-outline-variant/60 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h4 class="font-headline-sm text-headline-sm text-on-surface">Đơn hàng gần đây</h4>
          <p class="text-label-sm text-on-surface-variant">10 đơn hàng mới nhất trong hệ thống</p>
        </div>
        <div class="flex items-center gap-3">
          <select
            v-model="selectedStatus"
            aria-label="Lọc trạng thái đơn hàng"
            class="admin-status-select px-3 py-1.5 bg-surface-container border border-outline-variant/50 rounded-lg text-label-sm cursor-pointer"
          >
            <option v-for="status in statusOptions" :key="status" :value="status">
              {{ status === 'ALL' ? 'Tất cả trạng thái' : status }}
            </option>
          </select>
          <RouterLink :to="{ name: 'AdminOrders' }" class="text-primary font-label-md hover:underline text-label-sm">
            Quản lý đơn hàng →
          </RouterLink>
        </div>
      </div>

      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
            <tr>
              <th class="px-lg py-md">Mã đơn</th>
              <th class="px-lg py-md">Khách hàng</th>
              <th class="px-lg py-md">Ngày đặt</th>
              <th class="px-lg py-md text-right">Tổng tiền</th>
              <th class="px-lg py-md text-center">Thanh toán</th>
              <th class="px-lg py-md text-center">Trạng thái</th>
              <th class="px-lg py-md text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/40 text-body-md text-on-surface">
            <tr v-if="isLoading">
              <td colspan="7" class="px-lg py-8 text-center text-on-surface-variant">Đang tải đơn hàng gần đây...</td>
            </tr>
            <tr v-else-if="filteredOrders.length === 0">
              <td colspan="7" class="px-lg py-8 text-center text-on-surface-variant">Không có đơn hàng nào phù hợp.</td>
            </tr>
            <tr
              v-for="order in filteredOrders"
              :key="order.orderId"
              class="hover:bg-surface-container-low transition-colors"
            >
              <td class="px-lg py-md font-bold text-primary">{{ order.orderCode }}</td>
              <td class="px-lg py-md">
                <div class="flex items-center gap-3">
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                    :class="getAvatarClass(order.customerId)"
                  >
                    {{ getInitials(order.customerName, `#${order.customerId}`) }}
                  </div>
                  <span>{{ order.customerName || `Khách hàng #${order.customerId}` }}</span>
                </div>
              </td>
              <td class="px-lg py-md text-on-surface-variant">{{ formatDate(order.orderDate) }}</td>
              <td class="px-lg py-md text-right font-bold">{{ formatCurrency(order.totalPayAmount) }}</td>
              <td class="px-lg py-md text-center">
                <span
                  class="px-2.5 py-1 text-xs font-semibold rounded-full"
                  :class="
                    order.paymentStatus === 'Đã thanh toán'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-surface-container text-on-surface-variant'
                  "
                >
                  {{ order.paymentStatus }}
                </span>
              </td>
              <td class="px-lg py-md text-center">
                <span
                  class="px-3 py-1 font-bold text-xs rounded-full border inline-block"
                  :class="getOrderStatusClass(order.orderStatus)"
                >
                  {{ order.orderStatus }}
                </span>
              </td>
              <td class="px-lg py-md text-right">
                <button
                  type="button"
                  class="p-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  title="Xem chi tiết đơn hàng"
                  @click="openOrderDetail(order.orderId)"
                >
                  <span class="material-symbols-outlined">visibility</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
