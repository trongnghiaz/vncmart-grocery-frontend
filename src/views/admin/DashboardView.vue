<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

interface TopSellingProduct {
  name: string
  soldLabel: string
  barClass: string
  targetWidth: string
}

interface RecentOrder {
  code: string
  initials: string
  avatarClass: string
  customer: string
  date: string
  totalAmount: string
  status: 'Processing' | 'Delivered'
  statusLabel: string
  statusClass: string
}

const topSellingProducts: TopSellingProduct[] = [
  {
    name: 'Organic Avocado',
    soldLabel: '245 Sold',
    barClass: 'bg-primary',
    targetWidth: '85%',
  },
  {
    name: 'Fresh Salmon Fillet',
    soldLabel: '189 Sold',
    barClass: 'bg-primary-container',
    targetWidth: '72%',
  },
  {
    name: 'Greek Yogurt',
    soldLabel: '156 Sold',
    barClass: 'bg-primary-container',
    targetWidth: '60%',
  },
  {
    name: 'Almond Milk 1L',
    soldLabel: '124 Sold',
    barClass: 'bg-primary-container',
    targetWidth: '48%',
  },
]

const recentOrders: RecentOrder[] = [
  {
    code: '#VNC-8921',
    initials: 'NH',
    avatarClass: 'bg-tertiary-container text-on-tertiary-container',
    customer: 'Nguyễn Văn Hùng',
    date: 'Oct 24, 2023',
    totalAmount: '1.250.000đ',
    status: 'Processing',
    statusLabel: 'Đang xử lý',
    statusClass: 'bg-secondary-container/20 text-secondary-container border-secondary/20',
  },
  {
    code: '#VNC-8920',
    initials: 'TP',
    avatarClass: 'bg-primary-container text-on-primary-container',
    customer: 'Trần Thị Phương',
    date: 'Oct 24, 2023',
    totalAmount: '450.000đ',
    status: 'Delivered',
    statusLabel: 'Đã giao',
    statusClass: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    code: '#VNC-8919',
    initials: 'LA',
    avatarClass: 'bg-on-tertiary-fixed-variant text-white',
    customer: 'Lê Anh Tuấn',
    date: 'Oct 23, 2023',
    totalAmount: '2.100.000đ',
    status: 'Delivered',
    statusLabel: 'Đã giao',
    statusClass: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    code: '#VNC-8918',
    initials: 'MH',
    avatarClass: 'bg-secondary-fixed text-secondary',
    customer: 'Mai Hoa',
    date: 'Oct 23, 2023',
    totalAmount: '890.000đ',
    status: 'Processing',
    statusLabel: 'Đang xử lý',
    statusClass: 'bg-secondary-container/20 text-secondary-container border-secondary/20',
  },
  {
    code: '#VNC-8917',
    initials: 'QD',
    avatarClass: 'bg-surface-dim text-on-surface',
    customer: 'Quốc Dũng',
    date: 'Oct 22, 2023',
    totalAmount: '3.400.000đ',
    status: 'Delivered',
    statusLabel: 'Đã giao',
    statusClass: 'bg-primary/10 text-primary border-primary/20',
  },
]

const selectedStatus = ref<'All Status' | 'Processing' | 'Delivered'>('All Status')
const barWidths = ref<string[]>(topSellingProducts.map((product) => product.targetWidth))

const filteredOrders = computed(() => {
  if (selectedStatus.value === 'All Status') {
    return recentOrders
  }
  return recentOrders.filter((order) => order.status === selectedStatus.value)
})

let outerTimer: number | undefined
let innerTimer: number | undefined

onMounted(() => {
  outerTimer = window.setTimeout(() => {
    barWidths.value = topSellingProducts.map(() => '0%')
    innerTimer = window.setTimeout(() => {
      barWidths.value = topSellingProducts.map((product) => product.targetWidth)
    }, 100)
  }, 500)
})

onBeforeUnmount(() => {
  if (outerTimer !== undefined) {
    window.clearTimeout(outerTimer)
  }
  if (innerTimer !== undefined) {
    window.clearTimeout(innerTimer)
  }
})

function handleNotifications() {
  window.alert('Checking for new store alerts...')
}
</script>

<template>
  <div class="admin-dashboard flex min-h-screen">
    <!-- SIDE NAV BAR (Shared Component Anchor) -->
    <aside
      class="h-screen w-64 fixed left-0 top-0 bg-surface-container-lowest dark:bg-inverse-surface border-r border-outline-variant dark:border-outline flex flex-col h-full p-4 gap-2 z-50"
    >
      <div class="mb-8 px-2 flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-white">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">storefront</span>
        </div>
        <div>
          <h1
            class="font-headline-sm text-headline-sm font-bold text-primary dark:text-primary-fixed leading-tight"
          >
            FreshMarket Admin
          </h1>
          <p class="text-[10px] font-label-sm text-on-surface-variant uppercase tracking-widest">
            Back-office Management
          </p>
        </div>
      </div>
      <nav class="flex-1 space-y-1">
        <!-- Active: Dashboard -->
        <RouterLink
          :to="{ name: 'AdminDashboard' }"
          class="nav-link-active flex items-center gap-3 px-4 py-3 bg-primary-container dark:bg-on-primary-fixed-variant text-on-primary-container dark:text-primary-fixed rounded-lg font-bold transition-all duration-200 ease-in-out"
        >
          <span class="material-symbols-outlined">dashboard</span>
          <span class="font-label-md text-label-md">Dashboard</span>
        </RouterLink>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors transition-all duration-200 ease-in-out"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined">inventory_2</span>
          <span class="font-label-md text-label-md">Products</span>
        </a>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors transition-all duration-200 ease-in-out"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined">category</span>
          <span class="font-label-md text-label-md">Categories</span>
        </a>
        <RouterLink
          :to="{ name: 'AdminOrders' }"
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors transition-all duration-200 ease-in-out"
        >
          <span class="material-symbols-outlined">shopping_cart</span>
          <span class="font-label-md text-label-md">Orders</span>
        </RouterLink>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors transition-all duration-200 ease-in-out"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined">group</span>
          <span class="font-label-md text-label-md">Customers</span>
        </a>
      </nav>
      <div class="mt-auto border-t border-outline-variant pt-4 space-y-1">
        <button
          type="button"
          class="w-full mb-4 py-3 px-4 bg-primary text-on-primary rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          <span class="material-symbols-outlined">add</span>
          <span>Add New Product</span>
        </button>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors transition-all duration-200 ease-in-out"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined">settings</span>
          <span class="font-label-md text-label-md">Settings</span>
        </a>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors transition-all duration-200 ease-in-out"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined">help</span>
          <span class="font-label-md text-label-md">Support</span>
        </a>
      </div>
    </aside>

    <!-- MAIN CONTENT AREA -->
    <main class="flex-1 ml-64 bg-background">
      <!-- TOP NAV BAR (Shared Component Anchor) -->
      <header
        class="admin-header flex justify-between items-center h-16 px-gutter sticky top-0 bg-surface dark:bg-on-background border-b border-outline-variant dark:border-outline shadow-sm dark:shadow-none z-40"
      >
        <div class="flex items-center gap-4 flex-1">
          <div class="relative w-full max-w-md">
            <span
              class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
              >search</span
            >
            <input
              class="admin-search-input w-full h-10 pl-10 pr-4 bg-surface-container border-none rounded-full text-body-md focus:ring-2 focus:ring-primary/20 transition-all"
              placeholder="Search orders, products, customers..."
              type="text"
            />
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="p-2 text-on-surface-variant hover:text-primary transition-colors"
              @click="handleNotifications"
            >
              <span class="material-symbols-outlined">notifications</span>
            </button>
            <button type="button" class="p-2 text-on-surface-variant hover:text-primary transition-colors">
              <span class="material-symbols-outlined">help</span>
            </button>
            <button type="button" class="p-2 text-on-surface-variant hover:text-primary transition-colors">
              <span class="material-symbols-outlined">apps</span>
            </button>
          </div>
          <div class="h-8 w-[1px] bg-outline-variant mx-2"></div>
          <div class="flex items-center gap-3">
            <div class="text-right hidden sm:block">
              <p class="text-label-md font-bold text-on-surface leading-none">Admin VNC</p>
              <p class="text-[10px] text-on-surface-variant">Super Admin</p>
            </div>
            <img
              alt="Admin VNC avatar"
              class="w-10 h-10 rounded-full border-2 border-primary-container object-cover"
              data-alt="A professional studio portrait of a modern tech administrator, clean-cut with a friendly expression, wearing a neutral business casual outfit. High-key lighting, soft focus background of a modern office environment. Premium corporate photography style with emerald green subtle color accents to match the branding."
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyF6rD2Uc6QwPNH9dqy8SW9r2ptEufclqo6pyU2CUGbAx_KSxSGqVYRKvCbduyxpPdU3kD9ea7XlFdbFktM6mVsrq9xyXriUlgrA4-9nYy1mzk-3EnRqa_vUlFXm1ILbdB4Dzq_JuFuu2yVzuJ6rz71c9xTwlKfdyBj75_ySTCoi-j06DYHj9s0e_VXI7ToiZTEbDxCMJaoChL4aFjvP6tfCGj9zbI5ft-6t3Kg8qbp2kQarcvTmO9M__yDLJOQGFwwscLpykCmONy"
            />
          </div>
        </div>
      </header>

      <div class="p-gutter space-y-lg max-w-container-max mx-auto">
        <!-- PAGE HEADER -->
        <div class="flex justify-between items-end">
          <div>
            <h2 class="font-display-lg text-display-lg text-on-surface">Dashboard Overview</h2>
            <p class="text-body-lg text-on-surface-variant">
              Welcome back! Here's what's happening at VNC Mart today.
            </p>
          </div>
          <div class="flex gap-3">
            <button
              type="button"
              class="px-4 py-2 border border-outline text-on-surface font-label-md rounded-lg flex items-center gap-2 hover:bg-surface-container transition-colors"
            >
              <span class="material-symbols-outlined">calendar_today</span>
              Last 30 Days
            </button>
            <button
              type="button"
              class="px-4 py-2 bg-primary text-on-primary font-label-md rounded-lg flex items-center gap-2 shadow-sm hover:opacity-90 transition-opacity"
            >
              <span class="material-symbols-outlined">download</span>
              Export Report
            </button>
          </div>
        </div>

        <!-- SUMMARY METRICS -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <!-- Revenue -->
          <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-primary-container/20 text-primary rounded-xl">
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">payments</span>
              </div>
              <span class="text-xs font-bold text-primary flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-full">
                <span class="material-symbols-outlined text-[14px]">trending_up</span> +12%
              </span>
            </div>
            <div>
              <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Total Revenue</p>
              <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">12.500.000đ</h3>
            </div>
          </div>

          <!-- Orders -->
          <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-secondary-container/20 text-secondary rounded-xl">
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;"
                  >shopping_bag</span
                >
              </div>
              <span
                class="text-xs font-bold text-secondary flex items-center gap-1 bg-secondary/10 px-2 py-1 rounded-full"
              >
                <span class="material-symbols-outlined text-[14px]">trending_up</span> +5%
              </span>
            </div>
            <div>
              <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Total Orders</p>
              <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">120</h3>
            </div>
          </div>

          <!-- Pending -->
          <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-tertiary-container/20 text-tertiary rounded-xl">
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;"
                  >pending_actions</span
                >
              </div>
              <span
                class="text-xs font-bold text-tertiary flex items-center gap-1 bg-tertiary/10 px-2 py-1 rounded-full"
              >
                Priority
              </span>
            </div>
            <div>
              <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Pending Orders</p>
              <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">3</h3>
            </div>
          </div>

          <!-- Low Stock -->
          <div class="glass-card p-lg rounded-2xl flex flex-col gap-sm">
            <div class="flex justify-between items-start">
              <div class="p-3 bg-error-container/20 text-error rounded-xl">
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">warning</span>
              </div>
              <span class="text-xs font-bold text-error flex items-center gap-1 bg-error/10 px-2 py-1 rounded-full">
                Critical
              </span>
            </div>
            <div>
              <p class="text-label-sm text-on-surface-variant uppercase tracking-wider">Low Stock Alerts</p>
              <h3 class="font-headline-md text-headline-md font-bold text-on-surface mt-1">8</h3>
            </div>
          </div>
        </div>

        <!-- CHARTS ROW -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
          <!-- Revenue Trend (Line Chart Placeholder) -->
          <div class="glass-card p-lg rounded-2xl space-y-md">
            <div class="flex justify-between items-center">
              <h4 class="font-headline-sm text-headline-sm text-on-surface">Revenue Trend</h4>
              <div class="flex gap-2">
                <span class="w-3 h-3 rounded-full bg-primary inline-block"></span>
                <span class="text-label-sm text-on-surface-variant">Last 30 Days</span>
              </div>
            </div>
            <div
              class="h-64 w-full relative flex items-end justify-between px-2 pt-4 border-b border-l border-outline-variant"
            >
              <!-- Simple visual representation of a line chart using SVG or CSS -->
              <div class="absolute inset-0 flex items-end px-4">
                <svg class="w-full h-40" preserveAspectRatio="none" viewBox="0 0 100 40">
                  <path
                    class="text-primary"
                    d="M0,35 Q10,32 20,25 T40,28 T60,15 T80,10 T100,5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  ></path>
                  <path d="M0,35 Q10,32 20,25 T40,28 T60,15 T80,10 T100,5 V40 H0 Z" fill="url(#grad1)" opacity="0.1"></path>
                  <defs>
                    <linearGradient id="grad1" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" style="stop-color:rgb(0,108,73);stop-opacity:1"></stop>
                      <stop offset="100%" style="stop-color:rgb(0,108,73);stop-opacity:0"></stop>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <!-- X-Axis Labels -->
              <div
                class="absolute bottom-[-24px] left-0 w-full flex justify-between text-[10px] text-on-surface-variant uppercase font-bold"
              >
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
              </div>
            </div>
          </div>

          <!-- Top Selling (Bar Chart Placeholder) -->
          <div class="glass-card p-lg rounded-2xl space-y-md">
            <div class="flex justify-between items-center">
              <h4 class="font-headline-sm text-headline-sm text-on-surface">Top Selling Products</h4>
              <button type="button" class="text-primary font-label-md hover:underline">View All</button>
            </div>
            <div class="space-y-4">
              <div v-for="(product, index) in topSellingProducts" :key="product.name" class="space-y-1">
                <div class="flex justify-between text-label-sm text-on-surface">
                  <span>{{ product.name }}</span>
                  <span class="font-bold">{{ product.soldLabel }}</span>
                </div>
                <div class="w-full bg-surface-container rounded-full h-2">
                  <div
                    class="chart-bar h-full rounded-full"
                    :class="product.barClass"
                    :style="{ width: barWidths[index] }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RECENT ORDERS TABLE -->
        <div class="glass-card rounded-2xl overflow-hidden">
          <div class="p-lg border-b border-outline-variant flex justify-between items-center">
            <h4 class="font-headline-sm text-headline-sm text-on-surface">Recent Orders</h4>
            <div class="flex gap-2">
              <div class="relative">
                <span
                  class="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm"
                  >filter_list</span
                >
                <select
                  v-model="selectedStatus"
                  class="admin-status-select pl-8 pr-4 py-1.5 bg-surface-container border-none rounded-lg text-label-sm focus:ring-primary/20 cursor-pointer"
                >
                  <option>All Status</option>
                  <option>Processing</option>
                  <option>Delivered</option>
                </select>
              </div>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left">
              <thead
                class="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider"
              >
                <tr>
                  <th class="px-lg py-md">Order Code</th>
                  <th class="px-lg py-md">Customer</th>
                  <th class="px-lg py-md">Date</th>
                  <th class="px-lg py-md text-right">Total Amount</th>
                  <th class="px-lg py-md text-center">Status</th>
                  <th class="px-lg py-md"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-outline-variant text-body-md text-on-surface">
                <tr
                  v-for="order in filteredOrders"
                  :key="order.code"
                  class="hover:bg-surface-container-low transition-colors"
                >
                  <td class="px-lg py-md font-bold">{{ order.code }}</td>
                  <td class="px-lg py-md">
                    <div class="flex items-center gap-3">
                      <div
                        class="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold"
                        :class="order.avatarClass"
                      >
                        {{ order.initials }}
                      </div>
                      <span>{{ order.customer }}</span>
                    </div>
                  </td>
                  <td class="px-lg py-md">{{ order.date }}</td>
                  <td class="px-lg py-md text-right font-bold">{{ order.totalAmount }}</td>
                  <td class="px-lg py-md">
                    <div class="flex justify-center">
                      <span
                        class="px-3 py-1 font-bold text-xs rounded-full border"
                        :class="order.statusClass"
                      >
                        {{ order.statusLabel }}
                      </span>
                    </div>
                  </td>
                  <td class="px-lg py-md text-right">
                    <button type="button" class="p-2 text-on-surface-variant hover:text-primary transition-colors">
                      <span class="material-symbols-outlined">visibility</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div
            class="p-md bg-surface-container-lowest flex justify-between items-center text-label-sm text-on-surface-variant"
          >
            <p>Showing 5 of 1,240 orders</p>
            <div class="flex gap-2">
              <button
                type="button"
                class="px-3 py-1 border border-outline rounded hover:bg-surface-container transition-colors"
              >
                Prev
              </button>
              <button type="button" class="px-3 py-1 border border-outline rounded bg-primary text-on-primary">1</button>
              <button
                type="button"
                class="px-3 py-1 border border-outline rounded hover:bg-surface-container transition-colors"
              >
                2
              </button>
              <button
                type="button"
                class="px-3 py-1 border border-outline rounded hover:bg-surface-container transition-colors"
              >
                3
              </button>
              <button
                type="button"
                class="px-3 py-1 border border-outline rounded hover:bg-surface-container transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- FOOTER INFO -->
      <footer class="p-gutter text-center border-t border-outline-variant mt-xl">
        <p class="text-label-sm text-on-surface-variant">
          © 2023 VNC Mart FreshMarket Admin System. Powered by Emerald Core UI.
        </p>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.admin-dashboard {
  background-color: #f8f9fa;
  color: #191c1d;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  line-height: 1.5;
}

.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  display: inline-block;
  vertical-align: middle;
}

.material-symbols-outlined.text-\[14px\] {
  font-size: 14px;
}

.material-symbols-outlined.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.glass-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(229, 231, 235, 0.5);
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.04);
}

.chart-bar {
  transition: width 1s ease-in-out;
}

/* Override global main.css header & link rules cleanly within DashboardView */
.admin-header {
  position: sticky;
  top: 0;
  z-index: 40;
  width: 100%;
  height: 4rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #bbcabf;
}

.nav-link-active,
.nav-link-active:hover {
  background-color: #10b981;
  color: #00422b;
  font-weight: 700;
}

.nav-link {
  color: #3c4a42;
}

.nav-link:hover {
  background-color: #edeeef;
  color: #3c4a42;
}

/* Design tokens: Colors */
.bg-background {
  background-color: #f8f9fa;
}

.bg-surface {
  background-color: #f8f9fa;
}

.bg-surface-container {
  background-color: #edeeef;
}

.bg-surface-container-low {
  background-color: #f3f4f5;
}

.bg-surface-container-lowest {
  background-color: #ffffff;
}

.bg-surface-dim {
  background-color: #d9dadb;
}

.bg-primary {
  background-color: #006c49;
}

.bg-primary\/10 {
  background-color: rgb(0 108 73 / 0.1);
}

.bg-primary-container {
  background-color: #10b981;
}

.bg-primary-container\/20 {
  background-color: rgb(16 185 129 / 0.2);
}

.bg-secondary\/10 {
  background-color: rgb(133 83 0 / 0.1);
}

.bg-secondary-container\/20 {
  background-color: rgb(254 166 25 / 0.2);
}

.bg-secondary-fixed {
  background-color: #ffddb8;
}

.bg-tertiary\/10 {
  background-color: rgb(43 105 84 / 0.1);
}

.bg-tertiary-container {
  background-color: #71af97;
}

.bg-tertiary-container\/20 {
  background-color: rgb(113 175 151 / 0.2);
}

.bg-on-tertiary-fixed-variant {
  background-color: #0b513d;
}

.bg-error\/10 {
  background-color: rgb(186 26 26 / 0.1);
}

.bg-error-container\/20 {
  background-color: rgb(255 218 214 / 0.2);
}

.bg-outline-variant {
  background-color: #bbcabf;
}

.hover\:bg-surface-container:hover {
  background-color: #edeeef;
}

.hover\:bg-surface-container-low:hover {
  background-color: #f3f4f5;
}

.text-primary {
  color: #006c49;
}

.text-on-primary {
  color: #ffffff;
}

.text-on-primary-container {
  color: #00422b;
}

.text-secondary {
  color: #855300;
}

.text-secondary-container {
  color: #fea619;
}

.text-tertiary {
  color: #2b6954;
}

.text-on-tertiary-container {
  color: #004231;
}

.text-error {
  color: #ba1a1a;
}

.text-on-surface {
  color: #191c1d;
}

.text-on-surface-variant {
  color: #3c4a42;
}

.hover\:text-primary:hover {
  color: #006c49;
}

.border {
  border-width: 1px;
  border-style: solid;
}

.border-2 {
  border-width: 2px;
  border-style: solid;
}

.border-r {
  border-right-width: 1px;
  border-right-style: solid;
}

.border-t {
  border-top-width: 1px;
  border-top-style: solid;
}

.border-b {
  border-bottom-width: 1px;
  border-bottom-style: solid;
}

.border-l {
  border-left-width: 1px;
  border-left-style: solid;
}

.border-none {
  border-style: none;
  border-width: 0;
}

.border-outline {
  border-color: #6c7a71;
}

.border-outline-variant {
  border-color: #bbcabf;
}

.border-primary-container {
  border-color: #10b981;
}

.border-primary\/20 {
  border-color: rgb(0 108 73 / 0.2);
}

.border-secondary\/20 {
  border-color: rgb(133 83 0 / 0.2);
}

.divide-y > :not(:first-child) {
  border-top-width: 1px;
  border-bottom-width: 0px;
  border-style: solid;
}

.divide-outline-variant > :not(:first-child) {
  border-color: #bbcabf;
}

/* Form controls (matching @tailwindcss/forms + utility overrides) */
.admin-search-input {
  appearance: none;
  color: #191c1d;
  outline: none;
}

.admin-search-input::placeholder {
  color: #6b7280;
  opacity: 1;
}

.admin-search-input:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px rgb(0 108 73 / 0.2);
}

.admin-status-select {
  appearance: none;
  color: #191c1d;
  outline: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
}

.admin-status-select:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: 0 0 0 3px rgb(0 108 73 / 0.2);
}

/* Design tokens: Typography */
.font-headline-sm,
.font-headline-md,
.font-display-lg {
  font-family: 'Lexend', sans-serif;
}

.font-label-md,
.font-label-sm {
  font-family: 'Inter', sans-serif;
}

.text-display-lg {
  font-size: 48px;
  line-height: 56px;
  letter-spacing: -0.02em;
  font-weight: 700;
}

.text-headline-md {
  font-size: 24px;
  line-height: 32px;
  font-weight: 600;
}

.text-headline-sm {
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
}

.text-body-lg {
  font-size: 18px;
  line-height: 28px;
  font-weight: 400;
}

.text-body-md {
  font-size: 16px;
  line-height: 24px;
  font-weight: 400;
}

.text-label-md {
  font-size: 14px;
  line-height: 20px;
  letter-spacing: 0.01em;
  font-weight: 600;
}

.text-label-sm {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
}

.font-bold {
  font-weight: 700;
}

.leading-tight {
  line-height: 1.25;
}

.leading-none {
  line-height: 1;
}

/* Design tokens: Spacing & Layout (preserving against base.css unlayered * { margin: 0 }) */
.p-gutter {
  padding: 24px;
}

.px-gutter {
  padding-left: 24px;
  padding-right: 24px;
}

.gap-gutter {
  gap: 24px;
}

.p-lg {
  padding: 24px;
}

.px-lg {
  padding-left: 24px;
  padding-right: 24px;
}

.py-md {
  padding-top: 16px;
  padding-bottom: 16px;
}

.p-md {
  padding: 16px;
}

.gap-sm {
  gap: 8px;
}

.max-w-container-max {
  max-width: 1280px;
}

.mx-auto {
  margin-left: auto;
  margin-right: auto;
}

.mx-2 {
  margin-left: 0.5rem;
  margin-right: 0.5rem;
}

.mb-8 {
  margin-bottom: 2rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mt-auto {
  margin-top: auto;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-xl {
  margin-top: 40px;
}

.ml-64 {
  margin-left: 16rem;
}

.space-y-1 > :not(:first-child) {
  margin-top: 0.25rem;
}

.space-y-4 > :not(:first-child) {
  margin-top: 1rem;
}

.space-y-lg > :not(:first-child) {
  margin-top: 24px;
}

.space-y-md > :not(:first-child) {
  margin-top: 16px;
}
</style>
