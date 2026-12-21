<template>
  <header>
    <nav class="nav-bar fix-top">
      <div class="nav-container gap-4">
        <RouterLink
          :to="{ name: 'Home' }"
          class="shrink-0 text-2xl font-bold tracking-tight text-[#006c49]"
          aria-label="VNC Mart home"
        >
          <img src="/public/images/vnc-logo.jpg" class="head-logo" alt="VNC Mart" />
        </RouterLink>

        <form
          class="relative hidden flex-1 md:block md:max-w-md"
          role="search"
          @submit.prevent="submitSearch"
        >
          <span
            class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            >search</span
          >
          <input
            v-model.trim="searchTerm"
            class="h-11 w-full rounded-xl border-0 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-[#006c49]/20"
            placeholder="Tìm kiếm sản phẩm..."
            type="search"
          />
        </form>

        <nav
          class="menu-items hidden min-w-0 items-center gap-2 overflow-x-auto lg:flex"
          aria-label="Danh mục sản phẩm"
        >
          <RouterLink
            v-for="link in categoryLinks"
            :key="link.key"
            :to="link.to"
            class="shrink-0 border-b-2 border-transparent px-3 pb-1 text-center text-sm font-semibold text-gray-600 transition hover:text-[#006c49]"
            :class="{ 'border-[#006c49] bg-emerald-50/60': link.active }"
          >
            {{ link.label }}
          </RouterLink>
        </nav>

        <div class="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            class="relative flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 transition hover:bg-emerald-50 active:scale-95"
            aria-label="Mở giỏ hàng"
            :aria-expanded="isCartOpen"
            @click="openCart"
          >
            <span class="material-symbols-outlined">shopping_cart</span>
            <span
              v-if="cartStore.totalQuantity > 0"
              class="absolute right-0.5 top-0.5 min-w-5 rounded-full border-2 border-white bg-amber-400 px-1 text-center text-[10px] font-bold leading-4 text-[#684000]"
            >
              {{ cartStore.totalQuantity }}
            </span>
          </button>

          <div class="relative">
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 transition hover:bg-emerald-50 active:scale-95"
              :aria-expanded="isAccountMenuOpen"
              aria-label="Mở menu tài khoản"
              @click="isAccountMenuOpen = !isAccountMenuOpen"
            >
              <span class="material-symbols-outlined">person</span>
            </button>

            <div
              v-if="isAccountMenuOpen"
              class="absolute right-0 z-50 mt-3 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl"
            >
              <div v-if="authStore.isAuthenticated" class="border-b border-gray-100 px-4 py-3">
                <p class="truncate text-sm font-semibold text-gray-900">
                  {{ authStore.currentUser?.fullName }}
                </p>
                <p class="truncate text-xs text-gray-500">{{ authStore.currentUser?.account }}</p>
              </div>

              <RouterLink
                v-if="!authStore.isAuthenticated"
                :to="{ name: 'Login' }"
                class="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                @click="closeMenus"
              >
                <span class="material-symbols-outlined text-[20px]">login</span>
                Đăng nhập
              </RouterLink>

              <RouterLink
                v-else
                :to="{ name: 'OrderHistory' }"
                class="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                @click="closeMenus"
              >
                <span class="material-symbols-outlined text-[20px]">receipt_long</span>
                Lịch sử đơn hàng
              </RouterLink>

              <RouterLink
                :to="{ name: 'Support' }"
                class="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                @click="closeMenus"
              >
                <span class="material-symbols-outlined text-[20px]">support_agent</span>
                Hỗ trợ khách hàng
              </RouterLink>

              <button
                v-if="authStore.isAuthenticated"
                type="button"
                class="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-50"
                @click="logout"
              >
                <span class="material-symbols-outlined text-[20px]">logout</span>
                Đăng xuất
              </button>
            </div>
          </div>

          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 transition hover:bg-emerald-50 active:scale-95 lg:hidden"
            :aria-expanded="isMobileMenuOpen"
            aria-label="Mở menu điều hướng"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
          >
            <span class="material-symbols-outlined">{{ isMobileMenuOpen ? 'close' : 'menu' }}</span>
          </button>
        </div>
      </div>
    </nav>

    <div v-if="isMobileMenuOpen" class="border-t border-gray-100 bg-white py-4 lg:hidden">
      <div class="app-container px-4">
        <form class="relative mb-4 md:hidden" role="search" @submit.prevent="submitSearch">
          <span
            class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            >search</span
          >
          <input
            v-model.trim="searchTerm"
            class="h-11 w-full rounded-xl border-0 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-[#006c49]/20"
            placeholder="Tìm kiếm sản phẩm..."
            type="search"
          />
        </form>

        <nav class="grid grid-cols-2 gap-2" aria-label="Danh mục trên di động">
          <RouterLink
            v-for="link in categoryLinks"
            :key="link.key"
            :to="link.to"
            class="rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-emerald-50 hover:text-[#006c49]"
            :class="{ 'bg-emerald-50 text-[#006c49]': link.active }"
            @click="closeMenus"
          >
            {{ link.label }}
          </RouterLink>
        </nav>
      </div>
    </div>
  </header>

  <CartDrawer :open="isCartOpen" @close="isCartOpen = false" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { useCatalogStore } from '@/stores/catalog';
import CartDrawer from './CartDrawer.vue';

interface HeaderLink {
  key: string;
  label: string;
  to: RouteLocationRaw;
  active: boolean;
}

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();
const catalogStore = useCatalogStore();

const searchTerm = ref(typeof route.query.search === 'string' ? route.query.search : '');
const isMobileMenuOpen = ref(false);
const isAccountMenuOpen = ref(false);
const isCartOpen = ref(false);

const activeCategoryId = computed(() => {
  const raw = route.query.categoryId;
  const parsed = typeof raw === 'string' ? Number(raw) : NaN;
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
});

const categoryLinks = computed<HeaderLink[]>(() =>
  catalogStore.categories.slice(0, 6).map((category) => ({
    key: String(category.categoryId),
    label: category.categoryName,
    to: { name: 'Products', query: { categoryId: String(category.categoryId) } },
    active: route.name === 'Products' && activeCategoryId.value === category.categoryId,
  })),
);

watch(
  () => route.query.search,
  (search) => {
    searchTerm.value = typeof search === 'string' ? search : '';
  },
);

onMounted(() => {
  void catalogStore.fetchCategories();
});

function closeMenus() {
  isMobileMenuOpen.value = false;
  isAccountMenuOpen.value = false;
}

function openCart() {
  closeMenus();
  if (authStore.isAuthenticated) {
    void cartStore.fetchCart();
  }
  isCartOpen.value = true;
}

function submitSearch() {
  const query = searchTerm.value ? { search: searchTerm.value } : {};
  closeMenus();
  router.push({ name: 'Products', query });
}

function logout() {
  authStore.logout();
  cartStore.reset();
  closeMenus();
  router.push({ name: 'Home' });
}
</script>
<style scoped>
.head-logo {
  height: 60px;
}
.menu-items a {
  font-size: 16px;
  font-weight: 600;
  color: #006c49;
  height: 4rem;
  align-content: center;
  min-width: 90px;
}
.menu-items a:hover {
  background-color: #006c49;
  color: white;
}
</style>
