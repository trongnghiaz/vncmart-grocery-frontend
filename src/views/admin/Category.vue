<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'

defineOptions({
  name: 'AdminCategory',
})

interface CategoryItem {
  id: number
  order: number
  name: string
  description: string
  slug: string
  visible: boolean
}

const categories = ref<CategoryItem[]>([
  { id: 1, order: 1, name: 'Rau củ', description: 'Rau củ tươi sạch mỗi ngày', slug: 'rau-cu', visible: true },
  {
    id: 2,
    order: 2,
    name: 'Trái cây',
    description: 'Trái cây nội địa và nhập khẩu',
    slug: 'trai-cay',
    visible: true,
  },
  {
    id: 3,
    order: 3,
    name: 'Sữa & Chế phẩm',
    description: 'Sữa tươi, sữa chua và phô mai',
    slug: 'sua-che-pham',
    visible: true,
  },
  {
    id: 4,
    order: 4,
    name: 'Thịt & Hải sản',
    description: 'Thịt sạch và hải sản tươi sống',
    slug: 'thit-hai-san',
    visible: true,
  },
  {
    id: 5,
    order: 5,
    name: 'Bánh mì & Ngũ cốc',
    description: 'Bánh mì nướng mới và ngũ cốc',
    slug: 'banh-mi-ngu-coc',
    visible: false,
  },
])

const activeFilter = ref<'all' | 'visible' | 'hidden'>('all')
const searchQuery = ref('')

const editCategoryId = ref<number | null>(null)
const catName = ref('')
const catSlug = ref('')
const catOrder = ref<number>(1)
const catDesc = ref('')
const catVisible = ref(true)

const nameInputRef = ref<HTMLInputElement | null>(null)

const formModeBadge = computed(() => (editCategoryId.value !== null ? 'Editing' : 'New'))

const filteredCategories = computed(() => {
  return [...categories.value]
    .filter((cat) => {
      if (activeFilter.value === 'visible' && !cat.visible) return false
      if (activeFilter.value === 'hidden' && cat.visible) return false
      if (searchQuery.value) {
        const q = searchQuery.value.toLowerCase()
        return cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q)
      }
      return true
    })
    .sort((a, b) => a.order - b.order)
})

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function handleNameInput() {
  if (editCategoryId.value === null) {
    catSlug.value = slugify(catName.value)
  }
}

function editCategory(id: number) {
  const cat = categories.value.find((c) => c.id === id)
  if (!cat) return
  editCategoryId.value = cat.id
  catName.value = cat.name
  catSlug.value = cat.slug
  catOrder.value = cat.order
  catDesc.value = cat.description
  catVisible.value = cat.visible
  nameInputRef.value?.focus()
}

function toggleVisibility(id: number) {
  const cat = categories.value.find((c) => c.id === id)
  if (!cat) return
  cat.visible = !cat.visible
}

function resetForm() {
  editCategoryId.value = null
  catName.value = ''
  catSlug.value = ''
  catOrder.value = categories.value.length + 1
  catDesc.value = ''
  catVisible.value = true
}

function handleAddNewCategory() {
  resetForm()
  nameInputRef.value?.focus()
}

function handleSubmit() {
  const payload = {
    name: catName.value.trim(),
    slug: catSlug.value.trim(),
    order: Number(catOrder.value) || 1,
    description: catDesc.value.trim(),
    visible: catVisible.value,
  }

  if (editCategoryId.value !== null) {
    const idx = categories.value.findIndex((c) => c.id === editCategoryId.value)
    if (idx !== -1) {
      const existing = categories.value[idx]
      if (existing) {
        categories.value[idx] = { id: existing.id, ...payload }
      }
    }
  } else {
    const nextId = categories.value.length ? Math.max(...categories.value.map((c) => c.id)) + 1 : 1
    categories.value.push({ id: nextId, ...payload })
  }

  resetForm()
}
</script>

<template>
  <div class="admin-category-page bg-background text-on-background font-body-md text-body-md antialiased min-h-screen">
    <!-- SideNavBar -->
    <aside
      class="h-screen w-64 fixed left-0 top-0 bg-surface-container-lowest dark:bg-inverse-surface border-r border-outline-variant dark:border-outline z-30"
    >
      <div class="flex flex-col h-full p-4 gap-2">
        <!-- Brand Header -->
        <div class="flex items-center gap-3 px-2 py-3 mb-2">
          <div class="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-on-primary shrink-0">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">eco</span>
          </div>
          <div class="min-w-0">
            <div class="font-headline-sm text-headline-sm font-bold text-primary dark:text-primary-fixed truncate">
              FreshMarket Admin
            </div>
            <div class="font-label-sm text-label-sm text-on-surface-variant truncate">Back-office Management</div>
          </div>
        </div>

        <!-- Primary CTA -->
        <button
          class="w-full flex items-center justify-center gap-2 px-4 py-2.5 mb-3 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-on-primary-fixed-variant transition-all duration-200 emerald-glow"
          type="button"
        >
          <span class="material-symbols-outlined text-[20px]">add</span>
          <span>Add New Product</span>
        </button>

        <!-- Main Navigation -->
        <nav aria-label="Sidebar Navigation" class="flex flex-col gap-1 flex-1">
          <RouterLink
            :to="{ name: 'AdminDashboard' }"
            class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg font-label-md text-label-md"
          >
            <span class="material-symbols-outlined text-[20px]">dashboard</span>
            <span>Dashboard</span>
          </RouterLink>
          <a
            class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg font-label-md text-label-md"
            href="#"
            @click.prevent
          >
            <span class="material-symbols-outlined text-[20px]">inventory_2</span>
            <span>Products</span>
          </a>
          <a
            class="nav-link-active flex items-center gap-3 px-4 py-3 bg-primary-container dark:bg-on-primary-fixed-variant text-on-primary-container dark:text-primary-fixed rounded-lg font-bold font-label-md text-label-md"
            href="#"
            @click.prevent
          >
            <span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;"
              >category</span
            >
            <span>Categories</span>
          </a>
          <RouterLink
            :to="{ name: 'AdminOrders' }"
            class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg font-label-md text-label-md"
          >
            <span class="material-symbols-outlined text-[20px]">shopping_cart</span>
            <span>Orders</span>
          </RouterLink>
          <a
            class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg font-label-md text-label-md"
            href="#"
            @click.prevent
          >
            <span class="material-symbols-outlined text-[20px]">group</span>
            <span>Customers</span>
          </a>
        </nav>

        <!-- Footer Navigation -->
        <div class="pt-3 border-t border-outline-variant/60 flex flex-col gap-1">
          <a
            class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg font-label-md text-label-md"
            href="#"
            @click.prevent
          >
            <span class="material-symbols-outlined text-[20px]">settings</span>
            <span>Settings</span>
          </a>
          <a
            class="nav-link flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-container dark:hover:bg-surface-variant transition-colors rounded-lg font-label-md text-label-md"
            href="#"
            @click.prevent
          >
            <span class="material-symbols-outlined text-[20px]">help</span>
            <span>Support</span>
          </a>
        </div>
      </div>
    </aside>

    <!-- TopNavBar -->
    <header
      class="admin-header sticky top-0 z-20 bg-surface dark:bg-on-background shadow-sm dark:shadow-none flex justify-between items-center h-16 px-gutter ml-64 w-[calc(100%-16rem)]"
    >
      <!-- Left Search Bar -->
      <div class="flex items-center gap-3 w-full max-w-md">
        <div
          class="admin-search-wrapper relative w-full focus-within:ring-2 focus-within:ring-primary/20 rounded-lg transition-all duration-200"
        >
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]"
            >search</span
          >
          <input
            class="admin-top-search w-full h-10 pl-10 pr-4 bg-surface-container-lowest border border-outline-variant/70 rounded-lg font-body-md text-label-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
            placeholder="Search products, orders, or categories..."
            type="text"
          />
        </div>
      </div>

      <!-- Trailing Actions & Profile -->
      <div class="flex items-center gap-2">
        <button
          aria-label="Notifications"
          class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors relative"
          type="button"
        >
          <span class="material-symbols-outlined text-[22px]">notifications</span>
          <span class="w-2 h-2 rounded-full bg-primary-container absolute top-2 right-2"></span>
        </button>
        <button
          aria-label="Help"
          class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
          type="button"
        >
          <span class="material-symbols-outlined text-[22px]">help</span>
        </button>
        <button
          aria-label="Apps"
          class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
          type="button"
        >
          <span class="material-symbols-outlined text-[22px]">apps</span>
        </button>
        <div class="h-6 w-px bg-outline-variant/60 mx-2"></div>
        <button
          class="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-surface-container transition-colors"
          type="button"
        >
          <img
            alt="Administrator Profile"
            class="w-8 h-8 rounded-full object-cover border border-outline-variant"
            data-alt="Clean, high-key studio portrait of a friendly modern retail operations manager in smart casual attire against a soft neutral light-gray background, natural soft lighting, minimalist corporate FreshMarket aesthetic with subtle emerald green accents."
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQ9B8ktlrz9Yp3pZ2oDFUWaM8gkgds_Auc6ZbgNsYgUlmsjN2_WwpnQGJA-W0_AzuzklYgHvIG8CqxyNvUzWNvZeGBL-CiTMdULtqb0xci95sLvaCRBPQS17-cYll4Qr--bRG-rdi7BCoJqxJBcbCKM264SfezUFYo0YGJTVWbdgBpqBw4_Wly6h_bUsXPxfipgrGAdU4jI4NK5nTyAyULY_nlezHm1yYC15rWVxVH"
          />
          <div class="text-left hidden xl:block">
            <div class="font-label-md text-label-md text-on-surface leading-tight">Minh Nguyen</div>
            <div class="font-label-sm text-label-sm text-on-surface-variant leading-tight">Store Admin</div>
          </div>
        </button>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="ml-64 w-[calc(100%-16rem)] px-gutter py-lg">
      <div class="max-w-container-max mx-auto space-y-6">
        <!-- 1. Header Row -->
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="font-headline-md text-headline-md text-on-surface tracking-tight">Category Management</h1>
            <p class="font-body-md text-body-md text-on-surface-variant mt-1">
              Organize product categories, display order, and storefront visibility.
            </p>
          </div>
          <button
            id="addNewCategoryBtn"
            class="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-on-primary-fixed-variant transition-all duration-200 emerald-glow shrink-0"
            type="button"
            @click="handleAddNewCategory"
          >
            <span>+ Add New Category</span>
          </button>
        </div>

        <!-- 2. Summary KPI Strip (3 compact cards) -->
        <section aria-label="Category Summary" class="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          <div
            class="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/50 ambient-card flex items-center justify-between"
          >
            <div>
              <p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Total Categories
              </p>
              <p id="kpiTotal" class="font-headline-md text-headline-md text-on-surface mt-1">12</p>
            </div>
            <div class="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
              <span class="material-symbols-outlined">category</span>
            </div>
          </div>
          <div
            class="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/50 ambient-card flex items-center justify-between"
          >
            <div>
              <p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Visible on Storefront
              </p>
              <div class="flex items-center gap-2.5 mt-1">
                <p id="kpiVisible" class="font-headline-md text-headline-md text-on-surface">10</p>
                <span class="px-2.5 py-0.5 rounded-full bg-primary-fixed/50 text-on-primary-fixed-variant font-label-sm text-label-sm"
                  >Live</span
                >
              </div>
            </div>
            <div class="w-11 h-11 rounded-lg bg-primary-fixed/40 flex items-center justify-center text-primary">
              <span class="material-symbols-outlined">visibility</span>
            </div>
          </div>
          <div
            class="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/50 ambient-card flex items-center justify-between"
          >
            <div>
              <p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Hidden Categories
              </p>
              <div class="flex items-center gap-2.5 mt-1">
                <p id="kpiHidden" class="font-headline-md text-headline-md text-on-surface">2</p>
                <span
                  class="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm"
                  >Draft / Hidden</span
                >
              </div>
            </div>
            <div class="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
              <span class="material-symbols-outlined">visibility_off</span>
            </div>
          </div>
        </section>

        <!-- 3. Split Layout: Left Table (7 cols) + Right Form Panel (5 cols) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <!-- Left / Main: Category List Table Card (7 cols) -->
          <div
            class="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant/50 ambient-card overflow-hidden"
          >
            <!-- Table Toolbar -->
            <div class="p-5 border-b border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="relative flex-1">
                <span
                  class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]"
                  >search</span
                >
                <input
                  id="categorySearchInput"
                  v-model="searchQuery"
                  class="admin-field-input w-full h-11 pl-10 pr-4 bg-surface-container-low border border-outline-variant/60 rounded-lg font-body-md text-label-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:bg-surface-container-lowest focus:border-primary transition-colors"
                  placeholder="Search categories by name or slug..."
                  type="text"
                />
              </div>
              <!-- Visibility Filter Pills -->
              <div
                aria-label="Visibility Filter"
                class="inline-flex p-1 bg-surface-container-low rounded-lg border border-outline-variant/40 shrink-0"
                role="group"
              >
                <button
                  class="filter-btn px-3 py-1.5 rounded-md font-label-sm text-label-sm transition-all"
                  :class="
                    activeFilter === 'all'
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  "
                  data-filter="all"
                  type="button"
                  @click="activeFilter = 'all'"
                >
                  All
                </button>
                <button
                  class="filter-btn px-3 py-1.5 rounded-md font-label-sm text-label-sm transition-all"
                  :class="
                    activeFilter === 'visible'
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  "
                  data-filter="visible"
                  type="button"
                  @click="activeFilter = 'visible'"
                >
                  Visible
                </button>
                <button
                  class="filter-btn px-3 py-1.5 rounded-md font-label-sm text-label-sm transition-all"
                  :class="
                    activeFilter === 'hidden'
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  "
                  data-filter="hidden"
                  type="button"
                  @click="activeFilter = 'hidden'"
                >
                  Hidden
                </button>
              </div>
            </div>

            <!-- Table -->
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-surface-container-low/70 border-b border-outline-variant/50">
                    <th class="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider w-20">
                      ORDER
                    </th>
                    <th class="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      CATEGORY NAME
                    </th>
                    <th class="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      SLUG
                    </th>
                    <th class="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      VISIBILITY
                    </th>
                    <th
                      class="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-right"
                    >
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody id="categoryTableBody" class="divide-y divide-outline-variant/40">
                  <tr
                    v-for="cat in filteredCategories"
                    :key="cat.id"
                    class="hover:bg-surface-container-low/60 transition-colors"
                  >
                    <td class="py-3.5 px-4">
                      <div class="flex items-center gap-2 text-on-surface-variant">
                        <span class="material-symbols-outlined text-[18px] text-outline cursor-grab">drag_indicator</span>
                        <span class="font-label-md text-label-md text-on-surface">{{ cat.order }}</span>
                      </div>
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="font-label-md text-label-md text-on-surface">{{ cat.name }}</div>
                      <div class="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                        {{ cat.description || '—' }}
                      </div>
                    </td>
                    <td class="py-3.5 px-4">
                      <span
                        class="inline-block px-2.5 py-1 rounded-md bg-surface-container font-mono text-label-sm text-on-surface-variant"
                        >{{ cat.slug }}</span
                      >
                    </td>
                    <td class="py-3.5 px-4">
                      <span
                        v-if="cat.visible"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed/50 text-on-primary-fixed-variant font-label-sm text-label-sm"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>Visible
                      </span>
                      <span
                        v-else
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-outline"></span>Hidden
                      </span>
                    </td>
                    <td class="py-3.5 px-4 text-right">
                      <div class="inline-flex items-center justify-end gap-1">
                        <button
                          class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                          title="Edit category"
                          type="button"
                          @click="editCategory(cat.id)"
                        >
                          <span class="material-symbols-outlined text-[19px]">edit</span>
                        </button>
                        <button
                          class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                          :title="cat.visible ? 'Ẩn danh mục' : 'Hiển thị danh mục'"
                          type="button"
                          @click="toggleVisibility(cat.id)"
                        >
                          <span class="material-symbols-outlined text-[19px]">{{
                            cat.visible ? 'visibility_off' : 'visibility'
                          }}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Right: Create / Edit Category Form Card (5 cols) -->
          <div
            class="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant/50 ambient-card p-6 sticky top-24"
          >
            <div class="flex items-center justify-between pb-4 mb-5 border-b border-outline-variant/50">
              <div>
                <h2 id="formTitle" class="font-headline-sm text-headline-sm text-on-surface">
                  Create / Edit Category
                </h2>
                <p class="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                  Configure category details and storefront display.
                </p>
              </div>
              <span
                id="formModeBadge"
                class="px-2.5 py-1 rounded-full bg-primary-fixed/50 text-on-primary-fixed-variant font-label-sm text-label-sm"
                >{{ formModeBadge }}</span
              >
            </div>

            <form id="categoryForm" class="space-y-4" @submit.prevent="handleSubmit">
              <input id="editCategoryId" type="hidden" :value="editCategoryId ?? ''" />

              <!-- Category Name -->
              <div>
                <label class="block font-label-md text-label-md text-on-surface mb-1.5" for="catName">
                  Category Name <span class="text-error">*</span>
                </label>
                <input
                  id="catName"
                  ref="nameInputRef"
                  v-model="catName"
                  class="admin-field-input w-full h-12 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg font-body-md text-label-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:border-primary transition-colors"
                  maxlength="100"
                  placeholder="e.g., Rau củ"
                  required
                  type="text"
                  @input="handleNameInput"
                />
              </div>

              <!-- Slug & Display Order -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="sm:col-span-2">
                  <label class="block font-label-md text-label-md text-on-surface mb-1.5" for="catSlug">
                    Slug <span class="text-error">*</span>
                  </label>
                  <input
                    id="catSlug"
                    v-model="catSlug"
                    class="admin-field-input w-full h-12 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg font-mono text-label-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:border-primary transition-colors"
                    maxlength="150"
                    placeholder="e.g., rau-cu"
                    required
                    type="text"
                  />
                </div>
                <div>
                  <label class="block font-label-md text-label-md text-on-surface mb-1.5" for="catOrder">
                    Display Order
                  </label>
                  <input
                    id="catOrder"
                    v-model.number="catOrder"
                    class="admin-field-input w-full h-12 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg font-body-md text-label-md text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:border-primary transition-colors"
                    min="1"
                    type="number"
                  />
                </div>
              </div>

              <!-- Description -->
              <div>
                <label class="block font-label-md text-label-md text-on-surface mb-1.5" for="catDesc">
                  Description <span class="font-label-sm text-label-sm text-on-surface-variant font-normal">(optional)</span>
                </label>
                <textarea
                  id="catDesc"
                  v-model="catDesc"
                  class="admin-field-input w-full p-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg font-body-md text-label-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:border-primary transition-colors resize-none"
                  placeholder="e.g., Rau củ tươi sạch mỗi ngày"
                  rows="3"
                ></textarea>
              </div>

              <!-- Storefront Visibility Toggle -->
              <div
                class="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/50"
              >
                <div>
                  <div class="font-label-md text-label-md text-on-surface">Storefront Visibility</div>
                  <div class="font-label-sm text-label-sm text-on-surface-variant">Visible (Hiển thị trên cửa hàng)</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input id="catVisible" v-model="catVisible" class="sr-only peer" type="checkbox" />
                  <div
                    class="toggle-track w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary-container transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-surface-container-lowest after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"
                  ></div>
                </label>
              </div>

              <!-- Form Footer -->
              <div class="pt-3 flex items-center justify-end gap-3 border-t border-outline-variant/50">
                <button
                  id="resetFormBtn"
                  class="px-4 py-2.5 rounded-lg bg-primary-fixed/40 text-primary font-label-md text-label-md hover:bg-primary-fixed/70 transition-colors"
                  type="button"
                  @click="resetForm"
                >
                  Reset
                </button>
                <button
                  class="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-on-primary-fixed-variant transition-all emerald-glow"
                  type="submit"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.admin-category-page {
  background-color: #f8f9fa;
  color: #191c1d;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  line-height: 24px;
  font-weight: 400;
}

.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  user-select: none;
}

.material-symbols-outlined.text-\[18px\] {
  font-size: 18px;
}

.material-symbols-outlined.text-\[19px\] {
  font-size: 19px;
}

.material-symbols-outlined.text-\[20px\] {
  font-size: 20px;
}

.material-symbols-outlined.text-\[22px\] {
  font-size: 22px;
}

.ambient-card {
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.04);
}

.emerald-glow {
  box-shadow: 0px 10px 30px rgba(16, 185, 129, 0.14);
}

/* Override global main.css header & link rules cleanly within Category.vue */
.admin-header {
  position: sticky;
  top: 0;
  z-index: 20;
  width: calc(100% - 16rem);
  margin-left: 16rem;
  height: 4rem;
  background-color: #f8f9fa;
  border-bottom: none;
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

.bg-surface-container-low\/70 {
  background-color: rgb(243 244 245 / 0.7);
}

.bg-surface-container-lowest {
  background-color: #ffffff;
}

.bg-surface-container-high {
  background-color: #e7e8e9;
}

.bg-primary {
  background-color: #006c49;
}

.bg-primary-container {
  background-color: #10b981;
}

.bg-primary-fixed\/40 {
  background-color: rgb(111 251 190 / 0.4);
}

.bg-primary-fixed\/50 {
  background-color: rgb(111 251 190 / 0.5);
}

.bg-secondary-fixed {
  background-color: #ffddb8;
}

.bg-outline {
  background-color: #6c7a71;
}

.bg-outline-variant {
  background-color: #bbcabf;
}

.bg-outline-variant\/60 {
  background-color: rgb(187 202 191 / 0.6);
}

.hover\:bg-surface-container:hover {
  background-color: #edeeef;
}

.hover\:bg-surface-container-low\/60:hover {
  background-color: rgb(243 244 245 / 0.6);
}

.hover\:bg-on-primary-fixed-variant:hover {
  background-color: #005236;
}

.hover\:bg-primary-fixed\/70:hover {
  background-color: rgb(111 251 190 / 0.7);
}

.peer:checked ~ .toggle-track {
  background-color: #10b981;
}

.toggle-track::after {
  background-color: #ffffff;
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

.text-on-primary-fixed-variant {
  color: #005236;
}

.text-on-secondary-fixed-variant {
  color: #653e00;
}

.text-error {
  color: #ba1a1a;
}

.text-outline {
  color: #6c7a71;
}

.text-on-background {
  color: #191c1d;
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

.hover\:text-on-surface:hover {
  color: #191c1d;
}

.border {
  border-width: 1px;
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

.border-outline-variant {
  border-color: #bbcabf;
}

.border-outline-variant\/40 {
  border-color: rgb(187 202 191 / 0.4);
}

.border-outline-variant\/50 {
  border-color: rgb(187 202 191 / 0.5);
}

.border-outline-variant\/60 {
  border-color: rgb(187 202 191 / 0.6);
}

.border-outline-variant\/70 {
  border-color: rgb(187 202 191 / 0.7);
}

.divide-y > :not(:first-child) {
  border-top-width: 1px;
  border-bottom-width: 0px;
  border-style: solid;
}

.divide-outline-variant\/40 > :not(:first-child) {
  border-color: rgb(187 202 191 / 0.4);
}

/* Form controls (matching @tailwindcss/forms + utility overrides) */
.admin-search-wrapper:focus-within {
  box-shadow: 0 0 0 2px rgb(0 108 73 / 0.2);
}

.admin-top-search,
.admin-field-input {
  appearance: none;
  outline: none;
}

.admin-top-search::placeholder {
  color: rgb(60 74 66 / 0.7);
  opacity: 1;
}

.admin-field-input::placeholder {
  color: rgb(60 74 66 / 0.6);
  opacity: 1;
}

#categorySearchInput::placeholder {
  color: rgb(60 74 66 / 0.7);
  opacity: 1;
}

.admin-top-search:focus,
.admin-field-input:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: none;
  border-color: #006c49;
}

.admin-field-input:focus {
  background-color: #ffffff;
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

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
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

.font-normal {
  font-weight: 400;
}

th {
  font-weight: 700;
}

.leading-tight {
  line-height: 1.25;
}

/* Design tokens: Spacing & Layout (preserving against base.css unlayered * { margin: 0 }) */
.px-gutter {
  padding-left: 24px;
  padding-right: 24px;
}

.py-lg {
  padding-top: 24px;
  padding-bottom: 24px;
}

.gap-gutter {
  gap: 24px;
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

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-3 {
  margin-bottom: 0.75rem;
}

.mb-5 {
  margin-bottom: 1.25rem;
}

.mb-1\.5 {
  margin-bottom: 0.375rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-0\.5 {
  margin-top: 0.125rem;
}

.ml-64 {
  margin-left: 16rem;
}

.space-y-6 > :not(:first-child) {
  margin-top: 1.5rem;
}

.space-y-4 > :not(:first-child) {
  margin-top: 1rem;
}
</style>
