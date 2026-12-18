<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

defineOptions({
  name: 'AdminSidebar',
});
defineProps<{ open: boolean }>();
defineEmits<{ toggle: [] }>();
interface NavItem {
  name: string;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { name: 'AdminDashboard', label: 'Dashboard', icon: 'dashboard' },
  { name: 'AdminProducts', label: 'Products', icon: 'inventory_2' },
  { name: 'AdminCategories', label: 'Categories', icon: 'category' },
  { name: 'AdminOrders', label: 'Orders', icon: 'shopping_cart' },
  { name: 'AdminCustomers', label: 'Customers', icon: 'group' },
  { name: 'AdminStaffs', label: 'Staffs', icon: 'badge' },
];

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const currentRouteName = computed(() => route.name);

function handleAddNewProduct() {
  router.push({ name: 'AdminProducts', query: { action: 'create' } });
}

function handleLogout() {
  authStore.logout();
  router.push({ name: 'AdminLogin' });
}
</script>

<template>
  <aside :class="open ? 'w-64' : 'w-20'"
    class="h-screen fixed left-0 top-0 bg-surface-container-lowest border-r border-outline-variant flex flex-col p-4 gap-2 z-50"
  >
    <div class="mb-6 px-2 flex items-center gap-3">
      <div class="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-white shrink-0">
        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">storefront</span>
      </div>
      <div class="min-w-0">
        <h1 class="font-headline-sm text-headline-sm font-bold text-primary leading-tight truncate">
          VNC Admin
        </h1>
        <p class="text-[10px] font-label-sm text-on-surface-variant uppercase tracking-widest truncate">
          Management
        </p>
      </div>
      <button
        type="button" @click="$emit('toggle')" :aria-label="open ? 'Thu gọn sidebar' : 'Mở rộng sidebar'"
      >
        <span class="material-symbols-outlined">
          {{ open ? 'menu_open' : 'menu' }}
        </span>
      </button>
    </div>

    <nav aria-label="Admin Navigation" class="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
      <RouterLink
        v-for="item in navItems"
        :key="item.name"
        :to="{ name: item.name }"
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200"
        :class="
          currentRouteName === item.name
            ? 'nav-link-active bg-primary-container text-on-primary-container font-bold'
            : 'nav-link text-on-surface-variant'
        "
      >
        <span
          class="material-symbols-outlined text-[20px]"
          :style="currentRouteName === item.name ? { fontVariationSettings: '\'FILL\' 1' } : undefined"
        >
          {{ item.icon }}
        </span>
        <span class="font-label-md text-label-md">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <!-- <div class="mt-auto border-t border-outline-variant pt-4 space-y-2">
      <button
        type="button"
        class="w-full py-3 px-4 bg-primary text-on-primary rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
        @click="handleAddNewProduct"
      >
        <span class="material-symbols-outlined text-[20px]">add</span>
        <span class="text-label-md">Add New Product</span>
      </button>
      <button
        type="button"
        class="w-full flex items-center gap-3 px-4 py-2.5 text-error hover:bg-error-container/20 rounded-lg transition-colors cursor-pointer"
        @click="handleLogout"
      >
        <span class="material-symbols-outlined text-[20px]">logout</span>
        <span class="font-label-md text-label-md">Đăng xuất</span>
      </button>
    </div>-->
  </aside>
</template>
