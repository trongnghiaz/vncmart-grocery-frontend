<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

defineOptions({
  name: 'AdminOrder',
})

interface OrderRow {
  code: string
  initials: string
  avatarClass: string
  customerName: string
  customerEmail: string
  date: string
  method: string
  orderStatus: string
  orderStatusClass: string
  paymentStatus: string
  paymentStatusClass: string
  total: string
  hasActionTitles?: boolean
}

const orders: OrderRow[] = [
  {
    code: '#ORD-8821',
    initials: 'NL',
    avatarClass: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
    customerName: 'Nguyen Lan',
    customerEmail: 'lan.nguyen@email.com',
    date: '24 Oct, 2023',
    method: 'Credit Card',
    orderStatus: 'Đã giao hàng',
    orderStatusClass: 'bg-green-100 text-green-700 border border-green-200',
    paymentStatus: 'Đã thanh toán',
    paymentStatusClass: 'bg-primary-container/20 text-on-primary-container border border-primary-container/30',
    total: '1,240,000đ',
    hasActionTitles: true,
  },
  {
    code: '#ORD-8822',
    initials: 'MV',
    avatarClass: 'bg-secondary-fixed text-on-secondary-fixed-variant',
    customerName: 'Minh Vu',
    customerEmail: 'vu.minh@email.com',
    date: '25 Oct, 2023',
    method: 'Bank Transfer',
    orderStatus: 'Đang xử lý',
    orderStatusClass: 'bg-amber-100 text-amber-700 border border-amber-200',
    paymentStatus: 'Chưa thanh toán',
    paymentStatusClass: 'bg-surface-container-high text-on-surface-variant border border-outline-variant',
    total: '560,000đ',
  },
  {
    code: '#ORD-8823',
    initials: 'HT',
    avatarClass: 'bg-blue-100 text-blue-700',
    customerName: 'Hoang Tran',
    customerEmail: 'hoang.t@email.com',
    date: '25 Oct, 2023',
    method: 'COD',
    orderStatus: 'Chờ xác nhận',
    orderStatusClass: 'bg-blue-100 text-blue-700 border border-blue-200',
    paymentStatus: 'Chưa thanh toán',
    paymentStatusClass: 'bg-surface-container-high text-on-surface-variant border border-outline-variant',
    total: '890,000đ',
  },
  {
    code: '#ORD-8824',
    initials: 'AD',
    avatarClass: 'bg-red-100 text-red-700',
    customerName: 'Anh Duong',
    customerEmail: 'duong.a@email.com',
    date: '26 Oct, 2023',
    method: 'E-Wallet',
    orderStatus: 'Đã hủy',
    orderStatusClass: 'bg-red-100 text-red-700 border border-red-200',
    paymentStatus: 'Đã hoàn tiền',
    paymentStatusClass: 'bg-red-50 text-red-600 border border-red-100',
    total: '150,000đ',
  },
]

const searchKeywords = ref('')
const headerRowChecked = ref(false)
const selectedOrderCodes = ref<string[]>([])

function isRowSelected(code: string): boolean {
  return selectedOrderCodes.value.includes(code)
}

function toggleRowSelection(code: string, checked: boolean) {
  if (checked) {
    if (!selectedOrderCodes.value.includes(code)) {
      selectedOrderCodes.value.push(code)
    }
  } else {
    selectedOrderCodes.value = selectedOrderCodes.value.filter((item) => item !== code)
  }
}
</script>

<template>
  <div class="admin-order-page bg-background text-on-surface font-body-md antialiased min-h-screen">
    <!-- SideNavBar Anchor -->
    <aside
      class="h-screen w-64 fixed left-0 top-0 flex flex-col p-4 gap-2 bg-surface-container-lowest dark:bg-inverse-surface border-r border-outline-variant dark:border-outline z-50"
    >
      <div class="mb-8 px-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center">
          <span class="material-symbols-outlined text-on-primary-container">eco</span>
        </div>
        <div>
          <h1 class="font-headline-sm text-headline-sm font-bold text-primary dark:text-primary-fixed">
            FreshMarket Admin
          </h1>
          <p class="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">Back-office Management</p>
        </div>
      </div>

      <nav class="flex-1 flex flex-col gap-1">
        <RouterLink
          :to="{ name: 'AdminDashboard' }"
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg group"
        >
          <span class="material-symbols-outlined group-hover:text-primary">dashboard</span>
          <span class="font-label-md text-label-md">Dashboard</span>
        </RouterLink>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg group"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined group-hover:text-primary">inventory_2</span>
          <span class="font-label-md text-label-md">Products</span>
        </a>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg group"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined group-hover:text-primary">category</span>
          <span class="font-label-md text-label-md">Categories</span>
        </a>
        <!-- Active Tab: Orders -->
        <RouterLink
          :to="{ name: 'AdminOrders' }"
          class="nav-link-active flex items-center gap-3 px-4 py-3 bg-primary-container dark:bg-on-primary-fixed-variant text-on-primary-container dark:text-primary-fixed rounded-lg font-bold"
        >
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">shopping_cart</span>
          <span class="font-label-md text-label-md">Orders</span>
        </RouterLink>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg group"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined group-hover:text-primary">group</span>
          <span class="font-label-md text-label-md">Customers</span>
        </a>
      </nav>

      <div class="mt-auto flex flex-col gap-1 pt-4 border-t border-outline-variant">
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg group"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined group-hover:text-primary">settings</span>
          <span class="font-label-md text-label-md">Settings</span>
        </a>
        <a
          class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg group"
          href="#"
          @click.prevent
        >
          <span class="material-symbols-outlined group-hover:text-primary">help</span>
          <span class="font-label-md text-label-md">Support</span>
        </a>
        <button
          type="button"
          class="mt-4 bg-primary text-on-primary font-label-md text-label-md py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-on-primary-fixed-variant transition-all shadow-sm"
        >
          <span class="material-symbols-outlined">add</span>
          Add New Product
        </button>
      </div>
    </aside>

    <!-- Main Content Wrapper -->
    <main class="ml-64 min-h-screen flex flex-col">
      <!-- TopNavBar Anchor -->
      <header
        class="admin-header flex justify-between items-center h-16 px-gutter sticky top-0 bg-surface dark:bg-on-background border-b border-outline-variant dark:border-outline shadow-sm dark:shadow-none z-40"
      >
        <div class="flex-1 flex items-center">
          <div class="admin-top-search-wrap relative w-full max-w-md focus-within:ring-2 focus-within:ring-primary/20 rounded-lg">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
            <input
              class="admin-top-search w-full bg-surface-container border-none rounded-lg pl-10 pr-4 py-2 text-body-md focus:ring-0"
              placeholder="Search admin tools..."
              type="text"
            />
          </div>
        </div>
        <div class="flex items-center gap-4">
          <button
            type="button"
            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span class="material-symbols-outlined">notifications</span>
          </button>
          <button
            type="button"
            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span class="material-symbols-outlined">help</span>
          </button>
          <div class="h-8 w-px bg-outline-variant mx-2"></div>
          <div class="flex items-center gap-3 pl-2">
            <div class="text-right hidden sm:block">
              <p class="text-label-md font-bold leading-none">Admin User</p>
              <p class="text-label-sm text-outline">Super Admin</p>
            </div>
            <img
              alt="Admin User"
              class="w-10 h-10 rounded-full border-2 border-primary-container object-cover"
              data-alt="A professional headshot of a smiling business administrator in a modern office setting. The person has a warm, confident expression, with soft professional studio lighting highlighting their features against a blurred background of a high-tech minimalist office space with emerald green accents."
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCV7tsy3REuSrtNQmknSR9rDExfd1ZdJzg4XjEiZwR8tHCfN_hg14Ppv2xXcZz5GhPUX1r4RyP5gSSUnr8MaRMzfxB5x0-wrJ5rpxe8cAE-llLz6WjXPZZnG0onvgMwdFo026JSGpKc_o8f7HVqIg4-gFbkW4_lYNsZiEVeL_u1osz7GmhElzeoc3K6nfqJlsWuOd53KVSoQM_yEiepe-eY7NT35FBFiL8ziUM6BuEYjGs0F8bX5l2rOhyjhvvL6gzhp89Fl_VjsdBT"
            />
          </div>
        </div>
      </header>

      <!-- Main Workspace -->
      <div class="flex-1 p-gutter">
        <!-- Page Header -->
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-lg gap-4">
          <div>
            <h2 class="font-headline-md text-headline-md text-primary leading-tight">Order Management</h2>
            <p class="text-on-surface-variant mt-1">
              Total <span class="font-bold text-on-surface">120</span> orders found in the system.
            </p>
          </div>
          <div class="flex gap-3">
            <button
              type="button"
              class="px-4 py-2 bg-surface-container-highest text-on-surface-variant rounded-lg font-label-md flex items-center gap-2 hover:bg-surface-dim transition-colors"
            >
              <span class="material-symbols-outlined">download</span> Export CSV
            </button>
          </div>
        </div>

        <!-- Bento Filter Bar -->
        <div
          class="grid grid-cols-1 md:grid-cols-12 gap-4 mb-lg p-4 bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.04)] border border-outline-variant/30"
        >
          <div class="md:col-span-4 relative">
            <label class="block text-label-sm text-outline mb-1 px-1">Search Keywords</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm"
                >search</span
              >
              <input
                v-model="searchKeywords"
                class="admin-filter-input w-full bg-surface border-outline-variant/50 rounded-lg pl-10 pr-4 py-2 text-body-md focus:border-primary focus:ring-primary/10 transition-all"
                :class="{ 'ring-2 ring-primary/20': searchKeywords.length > 0 }"
                placeholder="Order code, customer..."
                type="text"
              />
            </div>
          </div>
          <div class="md:col-span-2">
            <label class="block text-label-sm text-outline mb-1 px-1">Order Status</label>
            <select
              class="admin-filter-select w-full bg-surface border-outline-variant/50 rounded-lg px-3 py-2 text-body-md focus:border-primary focus:ring-primary/10 transition-all appearance-none cursor-pointer"
            >
              <option>All</option>
              <option>Chờ xác nhận</option>
              <option>Đang xử lý</option>
              <option>Đã giao hàng</option>
              <option>Đã hủy</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="block text-label-sm text-outline mb-1 px-1">Payment Status</label>
            <select
              class="admin-filter-select w-full bg-surface border-outline-variant/50 rounded-lg px-3 py-2 text-body-md focus:border-primary focus:ring-primary/10 transition-all appearance-none cursor-pointer"
            >
              <option>All</option>
              <option>Chưa thanh toán</option>
              <option>Đã thanh toán</option>
            </select>
          </div>
          <div class="md:col-span-4 flex gap-2">
            <div class="flex-1">
              <label class="block text-label-sm text-outline mb-1 px-1">From Date</label>
              <input
                class="admin-filter-input w-full bg-surface border-outline-variant/50 rounded-lg px-3 py-2 text-body-md focus:border-primary focus:ring-primary/10 transition-all"
                type="date"
              />
            </div>
            <div class="flex-1">
              <label class="block text-label-sm text-outline mb-1 px-1">To Date</label>
              <input
                class="admin-filter-input w-full bg-surface border-outline-variant/50 rounded-lg px-3 py-2 text-body-md focus:border-primary focus:ring-primary/10 transition-all"
                type="date"
              />
            </div>
          </div>
        </div>

        <!-- Data Table Section -->
        <div
          class="bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.04)] border border-outline-variant/30 overflow-hidden"
        >
          <div class="overflow-x-auto custom-scrollbar">
            <table class="w-full text-left border-collapse">
              <thead class="bg-surface-container-low border-b border-outline-variant/30">
                <tr :class="{ 'bg-primary-container/10': headerRowChecked }">
                  <th class="p-4 w-12 text-center">
                    <input
                      v-model="headerRowChecked"
                      class="admin-checkbox rounded border-outline-variant text-primary focus:ring-primary transition-all"
                      type="checkbox"
                    />
                  </th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Order Code
                  </th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Customer
                  </th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Date</th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Method
                  </th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Order Status
                  </th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Payment
                  </th>
                  <th class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Total
                  </th>
                  <th
                    class="p-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider text-right"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-outline-variant/20">
                <tr
                  v-for="order in orders"
                  :key="order.code"
                  class="hover:bg-surface-container-low/50 transition-colors group"
                  :class="{ 'bg-primary-container/10': isRowSelected(order.code) }"
                >
                  <td class="p-4 text-center">
                    <input
                      :checked="isRowSelected(order.code)"
                      class="admin-checkbox rounded border-outline-variant text-primary focus:ring-primary transition-all"
                      type="checkbox"
                      @change="toggleRowSelection(order.code, ($event.target as HTMLInputElement).checked)"
                    />
                  </td>
                  <td class="p-4 font-bold text-primary">{{ order.code }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-3">
                      <div
                        class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs"
                        :class="order.avatarClass"
                      >
                        {{ order.initials }}
                      </div>
                      <div>
                        <p class="text-label-md">{{ order.customerName }}</p>
                        <p class="text-label-sm text-outline">{{ order.customerEmail }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="p-4 text-on-surface-variant">{{ order.date }}</td>
                  <td class="p-4 text-label-sm font-medium">{{ order.method }}</td>
                  <td class="p-4">
                    <span
                      class="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-tight"
                      :class="order.orderStatusClass"
                      >{{ order.orderStatus }}</span
                    >
                  </td>
                  <td class="p-4">
                    <span
                      class="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-tight"
                      :class="order.paymentStatusClass"
                      >{{ order.paymentStatus }}</span
                    >
                  </td>
                  <td class="p-4 font-bold">{{ order.total }}</td>
                  <td class="p-4 text-right">
                    <div class="flex justify-end gap-2">
                      <button
                        type="button"
                        class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors"
                        :title="order.hasActionTitles ? 'View Details' : undefined"
                      >
                        <span class="material-symbols-outlined">visibility</span>
                      </button>
                      <button
                        type="button"
                        class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors"
                        :title="order.hasActionTitles ? 'Edit Order' : undefined"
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
          <div
            class="p-4 flex flex-col md:flex-row items-center justify-between border-t border-outline-variant/30 gap-4"
          >
            <p class="text-label-sm text-on-surface-variant">Showing 1 to 10 of 120 entries</p>
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors disabled:opacity-50"
                disabled
              >
                <span class="material-symbols-outlined">chevron_left</span>
              </button>
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-on-primary font-bold shadow-sm"
              >
                1
              </button>
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                2
              </button>
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                3
              </button>
              <span class="px-2 text-outline">...</span>
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                12
              </button>
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                <span class="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Dashboard Insight Cards (Secondary content) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mt-lg">
          <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm flex flex-col">
            <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Pending Orders</span>
            <div class="flex items-end justify-between">
              <span class="text-headline-sm font-bold text-on-surface">12</span>
              <span class="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-xs font-bold">+2 today</span>
            </div>
          </div>
          <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm flex flex-col">
            <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Processing</span>
            <div class="flex items-end justify-between">
              <span class="text-headline-sm font-bold text-on-surface">45</span>
              <span class="text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-xs font-bold">8 urgent</span>
            </div>
          </div>
          <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm flex flex-col">
            <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Total Revenue</span>
            <div class="flex items-end justify-between">
              <span class="text-headline-sm font-bold text-primary">85.4M đ</span>
              <span class="text-primary-container bg-primary-container/10 px-2 py-0.5 rounded text-xs font-bold"
                >↑ 12%</span
              >
            </div>
          </div>
          <div class="p-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm flex flex-col">
            <span class="text-label-sm text-outline uppercase tracking-wider mb-2">Canceled</span>
            <div class="flex items-end justify-between">
              <span class="text-headline-sm font-bold text-error">3</span>
              <span class="text-error bg-error-container px-2 py-0.5 rounded text-xs font-bold">2.5% rate</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Sticky Footer Info (Optional) -->
      <footer
        class="mt-auto px-gutter py-4 border-t border-outline-variant/20 flex justify-between items-center text-label-sm text-outline"
      >
        <p>© 2023 FreshMarket Solutions. All rights reserved.</p>
        <div class="flex gap-4">
          <a class="footer-link hover:text-primary transition-colors" href="#" @click.prevent>Privacy Policy</a>
          <a class="footer-link hover:text-primary transition-colors" href="#" @click.prevent>Terms of Service</a>
        </div>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.admin-order-page {
  background-color: #f8f9fa;
  color: #191c1d;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  line-height: 1.5;
}

.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  vertical-align: middle;
}

.material-symbols-outlined.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #bbcabf;
  border-radius: 10px;
}

/* Override global main.css header & link rules cleanly within Order.vue */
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

.group:hover .group-hover\:text-primary {
  color: #006c49;
}

.footer-link {
  color: #6c7a71;
}

.footer-link:hover {
  color: #006c49;
}

/* Design tokens: Colors */
.bg-background {
  background-color: #f8f9fa;
}

.bg-surface {
  background-color: #f8f9fa;
}

.bg-surface-dim {
  background-color: #d9dadb;
}

.bg-surface-container {
  background-color: #edeeef;
}

.bg-surface-container-low {
  background-color: #f3f4f5;
}

.bg-surface-container-low\/50 {
  background-color: rgb(243 244 245 / 0.5);
}

.bg-surface-container-lowest {
  background-color: #ffffff;
}

.bg-surface-container-high {
  background-color: #e7e8e9;
}

.bg-surface-container-highest {
  background-color: #e1e3e4;
}

.bg-primary {
  background-color: #006c49;
}

.bg-primary-container {
  background-color: #10b981;
}

.bg-primary-container\/10 {
  background-color: rgb(16 185 129 / 0.1);
}

.bg-primary-container\/20 {
  background-color: rgb(16 185 129 / 0.2);
}

.bg-secondary-fixed {
  background-color: #ffddb8;
}

.bg-tertiary-fixed {
  background-color: #b0f0d6;
}

.bg-error-container {
  background-color: #ffdad6;
}

.bg-outline-variant {
  background-color: #bbcabf;
}

.hover\:bg-surface-container:hover {
  background-color: #edeeef;
}

.hover\:bg-surface-container-low\/50:hover {
  background-color: rgb(243 244 245 / 0.5);
}

.hover\:bg-surface-container-high:hover {
  background-color: #e7e8e9;
}

.hover\:bg-surface-dim:hover {
  background-color: #d9dadb;
}

.hover\:bg-on-primary-fixed-variant:hover {
  background-color: #005236;
}

.text-primary {
  color: #006c49;
}

.text-primary-container {
  color: #10b981;
}

.text-on-primary {
  color: #ffffff;
}

.text-on-primary-container {
  color: #00422b;
}

.text-on-secondary-fixed-variant {
  color: #653e00;
}

.text-on-tertiary-fixed-variant {
  color: #0b513d;
}

.text-error {
  color: #ba1a1a;
}

.text-outline {
  color: #6c7a71;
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

.border-none {
  border-style: none;
  border-width: 0;
}

.border-outline-variant {
  border-color: #bbcabf;
}

.border-outline-variant\/20 {
  border-color: rgb(187 202 191 / 0.2);
}

.border-outline-variant\/30 {
  border-color: rgb(187 202 191 / 0.3);
}

.border-outline-variant\/50 {
  border-color: rgb(187 202 191 / 0.5);
}

.border-primary-container {
  border-color: #10b981;
}

.border-primary-container\/30 {
  border-color: rgb(16 185 129 / 0.3);
}

.divide-y > :not(:first-child) {
  border-top-width: 1px;
  border-bottom-width: 0px;
  border-style: solid;
}

.divide-outline-variant\/20 > :not(:first-child) {
  border-color: rgb(187 202 191 / 0.2);
}

/* Form controls (matching @tailwindcss/forms + utility overrides) */
.admin-top-search-wrap:focus-within {
  box-shadow: 0 0 0 2px rgb(0 108 73 / 0.2);
}

.admin-top-search {
  appearance: none;
  color: #191c1d;
  outline: none;
}

.admin-top-search::placeholder,
.admin-filter-input::placeholder {
  color: #6b7280;
  opacity: 1;
}

.admin-top-search:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: none;
}

.admin-filter-input,
.admin-filter-select {
  appearance: none;
  border-width: 1px;
  border-style: solid;
  border-color: rgb(187 202 191 / 0.5);
  color: #191c1d;
  outline: none;
}

.admin-filter-select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}

.admin-filter-input:focus,
.admin-filter-select:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  border-color: #006c49;
  box-shadow: 0 0 0 3px rgb(0 108 73 / 0.1);
}

.admin-filter-input.ring-2.ring-primary\/20 {
  box-shadow: 0 0 0 2px rgb(0 108 73 / 0.2);
}

.admin-checkbox {
  appearance: none;
  padding: 0;
  print-color-adjust: exact;
  display: inline-block;
  vertical-align: middle;
  background-origin: border-box;
  user-select: none;
  flex-shrink: 0;
  height: 1rem;
  width: 1rem;
  color: #006c49;
  background-color: #ffffff;
  border-width: 1px;
  border-style: solid;
  border-color: #bbcabf;
  cursor: pointer;
}

.admin-checkbox:checked {
  border-color: transparent;
  background-color: currentColor;
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
  background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3e%3c/svg%3e");
}

.admin-checkbox:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #006c49;
}

/* Design tokens: Typography */
.font-headline-sm,
.font-headline-md {
  font-family: 'Lexend', sans-serif;
}

.font-body-md,
.font-label-md,
.font-label-sm {
  font-family: 'Inter', sans-serif;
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

.font-medium {
  font-weight: 500;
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

.p-lg {
  padding: 24px;
}

.gap-gutter {
  gap: 24px;
}

.mx-2 {
  margin-left: 0.5rem;
  margin-right: 0.5rem;
}

.mb-8 {
  margin-bottom: 2rem;
}

.mb-lg {
  margin-bottom: 24px;
}

.mb-1 {
  margin-bottom: 0.25rem;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mt-auto {
  margin-top: auto;
}

.mt-4 {
  margin-top: 1rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-lg {
  margin-top: 24px;
}

.ml-64 {
  margin-left: 16rem;
}
</style>
