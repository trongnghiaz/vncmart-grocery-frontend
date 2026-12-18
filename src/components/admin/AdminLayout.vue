<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import AdminSidebar from './Sidebar.vue';
import { getInitials } from '@/utils/adminFormat';
import '@/assets/admin.css';

defineOptions({
  name: 'AdminLayout',
});
const sidebarOpen = ref(true);
const router = useRouter();
const authStore = useAuthStore();
const globalSearch = ref('');

const adminDisplayName = computed(() => authStore.currentUser?.fullName || 'Admin VNC');
const adminRole = computed(() => authStore.currentUser?.role || 'Admin');
const adminInitials = computed(() => getInitials(adminDisplayName.value, 'AD'));

function handleGlobalSearch() {
  const q = globalSearch.value.trim();
  if (!q) return;
  router.push({ name: 'AdminOrders', query: { search: q } });
}
</script>

<template>
  <div class="admin-shell flex min-h-screen">
    <AdminSidebar :open="sidebarOpen" @toggle="sidebarOpen = !sidebarOpen"/>

    <div class="flex-1 min-h-screen flex flex-col bg-background transition-all duration-200"  :class="sidebarOpen ? 'ml-64' : 'ml-20'">
      <header
        class="admin-header flex justify-between items-center h-16 px-gutter sticky top-0 bg-surface border-b border-outline-variant shadow-sm z-40"
      >
        <form class="flex items-center gap-4 flex-1 max-w-md" @submit.prevent="handleGlobalSearch">
          <div class="relative w-full">
            <span
              class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]"
            >
              search
            </span>
            <input
              v-model="globalSearch"
              class="admin-field-input w-full h-10 pl-10 pr-4 bg-surface-container border border-transparent rounded-full text-body-md focus:bg-white transition-all"
              placeholder="Tìm nhanh đơn hàng theo mã hoặc khách hàng (Enter)..."
              type="text"
            />
          </div>
        </form>

        <div class="flex items-center gap-4">
          <RouterLink
            :to="{ name: 'Home' }"
            class="px-3 py-1.5 text-label-sm font-semibold text-primary bg-primary/10 rounded-lg hover:bg-primary-container/20 transition-colors hidden sm:inline-flex items-center gap-1.5"
          >
            <span class="material-symbols-outlined text-[16px]">storefront</span>
            Xem cửa hàng
          </RouterLink>

          <div class="h-8 w-[1px] bg-outline-variant"></div>

          <div class="flex items-center gap-3">
            <div class="text-right hidden sm:block">
              <p class="text-label-md font-bold text-on-surface leading-none">{{ adminDisplayName }}</p>
              <p class="text-[11px] text-on-surface-variant mt-0.5">{{ adminRole }}</p>
            </div>
            <!-- Hardcoded initials avatar fallback (avatarUrl chưa có trong /api/auth/staff/login) -->
            <div
              class="w-10 h-10 rounded-full border-2 border-primary-container bg-primary text-on-primary flex items-center justify-center font-bold text-sm"
              :title="authStore.currentUser?.account"
            >
              {{ adminInitials }}
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1">
        <RouterView />
      </main>

      <footer class="px-gutter py-4 border-t border-outline-variant/40 text-center text-label-sm text-on-surface-variant">
        © 2026 VNC Mart FreshMarket Admin System.
      </footer>
    </div>
  </div>
</template>
