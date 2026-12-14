<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { adminCategoryService } from '@/services/admin.service';
import type { CategoryDto, CreateCategoryRequest } from '@/types/api';
import { extractErrorMessage, slugify } from '@/utils/adminFormat';

defineOptions({
  name: 'AdminCategory',
});

const categories = ref<CategoryDto[]>([]);
const isLoading = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

const activeFilter = ref<'all' | 'visible' | 'hidden'>('all');
const searchQuery = ref('');

const editCategoryId = ref<number | null>(null);
const catName = ref('');
const catSlug = ref('');
const catOrder = ref<number>(0);
const catDesc = ref('');
const catVisible = ref(true);

const nameInputRef = ref<HTMLInputElement | null>(null);

const formModeBadge = computed(() => (editCategoryId.value !== null ? 'Đang chỉnh sửa' : 'Tạo mới'));
const totalCount = computed(() => categories.value.length);
const visibleCount = computed(() => categories.value.filter((c) => c.isVisible).length);
const hiddenCount = computed(() => categories.value.filter((c) => !c.isVisible).length);

const filteredCategories = computed(() => {
  return [...categories.value]
    .filter((cat) => {
      if (activeFilter.value === 'visible' && !cat.isVisible) return false;
      if (activeFilter.value === 'hidden' && cat.isVisible) return false;
      if (searchQuery.value.trim()) {
        const q = searchQuery.value.trim().toLowerCase();
        return (
          cat.categoryName.toLowerCase().includes(q) ||
          cat.slug.toLowerCase().includes(q) ||
          (cat.description ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
});

function clearMessages() {
  errorMessage.value = null;
  successMessage.value = null;
}

async function fetchCategories() {
  isLoading.value = true;
  errorMessage.value = null;
  try {
    categories.value = await adminCategoryService.getAll();
    if (editCategoryId.value === null) {
      catOrder.value = categories.value.length;
    }
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách danh mục.');
  } finally {
    isLoading.value = false;
  }
}

function handleNameInput() {
  if (editCategoryId.value === null) {
    catSlug.value = slugify(catName.value);
  }
}

async function editCategory(id: number) {
  clearMessages();
  const localCat = categories.value.find((c) => c.categoryId === id);
  if (localCat) {
    populateForm(localCat);
  }

  try {
    const freshCat = await adminCategoryService.getById(id);
    populateForm(freshCat);
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải chi tiết danh mục.');
  }
  nameInputRef.value?.focus();
}

function populateForm(cat: CategoryDto) {
  editCategoryId.value = cat.categoryId;
  catName.value = cat.categoryName;
  catSlug.value = cat.slug;
  catOrder.value = cat.displayOrder;
  catDesc.value = cat.description ?? '';
  catVisible.value = cat.isVisible;
}

async function toggleVisibility(cat: CategoryDto) {
  clearMessages();
  isSubmitting.value = true;
  try {
    if (cat.isVisible) {
      // Soft delete API sets IsVisible = false
      await adminCategoryService.remove(cat.categoryId);
      successMessage.value = `Đã ẩn danh mục "${cat.categoryName}".`;
    } else {
      await adminCategoryService.update(cat.categoryId, {
        categoryName: cat.categoryName,
        slug: cat.slug,
        displayOrder: cat.displayOrder,
        isVisible: true,
        description: cat.description ?? null,
      });
      successMessage.value = `Đã hiển thị lại danh mục "${cat.categoryName}".`;
    }
    await fetchCategories();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể cập nhật trạng thái hiển thị danh mục.');
  } finally {
    isSubmitting.value = false;
  }
}

function resetForm() {
  editCategoryId.value = null;
  catName.value = '';
  catSlug.value = '';
  catOrder.value = categories.value.length;
  catDesc.value = '';
  catVisible.value = true;
}

function handleAddNewCategory() {
  clearMessages();
  resetForm();
  nameInputRef.value?.focus();
}

async function handleSubmit() {
  clearMessages();
  const categoryName = catName.value.trim();
  const slug = catSlug.value.trim() || slugify(categoryName);

  if (!categoryName || !slug) {
    errorMessage.value = 'Tên danh mục và Slug là bắt buộc.';
    return;
  }

  const payload: CreateCategoryRequest = {
    categoryName,
    slug,
    displayOrder: Number.isFinite(Number(catOrder.value)) ? Number(catOrder.value) : 0,
    isVisible: catVisible.value,
    description: catDesc.value.trim() || null,
  };

  isSubmitting.value = true;
  try {
    if (editCategoryId.value !== null) {
      await adminCategoryService.update(editCategoryId.value, payload);
      successMessage.value = `Đã cập nhật danh mục "${payload.categoryName}".`;
    } else {
      await adminCategoryService.create(payload);
      successMessage.value = `Đã tạo danh mục "${payload.categoryName}".`;
    }
    resetForm();
    await fetchCategories();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể lưu danh mục.');
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(() => {
  fetchCategories();
});
</script>

<template>
  <div class="px-gutter py-lg">
    <div class="max-w-container-max mx-auto space-y-6">
      <!-- Header Row -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="font-headline-md text-headline-md text-on-surface tracking-tight">Quản lý danh mục</h1>
          <p class="font-body-md text-body-md text-on-surface-variant mt-1">
            Sắp xếp danh mục sản phẩm, thứ tự hiển thị và trạng thái trên cửa hàng.
          </p>
        </div>
        <button
          id="addNewCategoryBtn"
          class="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:opacity-90 transition-all emerald-glow shrink-0 cursor-pointer"
          type="button"
          @click="handleAddNewCategory"
        >
          <span class="material-symbols-outlined text-[18px]">add</span>
          <span>Thêm danh mục mới</span>
        </button>
      </div>

      <!-- Feedback banners -->
      <div
        v-if="errorMessage"
        class="p-4 rounded-xl bg-error-container/20 border border-red-200 text-error flex items-center justify-between gap-3"
      >
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-[20px]">error</span>
          <span>{{ errorMessage }}</span>
        </div>
        <button type="button" class="text-label-sm underline cursor-pointer" @click="errorMessage = null">Đóng</button>
      </div>

      <div
        v-if="successMessage"
        class="p-4 rounded-xl bg-primary-fixed/40 border border-primary/20 text-on-primary-container flex items-center justify-between gap-3"
      >
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{{ successMessage }}</span>
        </div>
        <button type="button" class="text-label-sm underline cursor-pointer" @click="successMessage = null">Đóng</button>
      </div>

      <!-- Summary KPI Strip -->
      <section aria-label="Tóm tắt danh mục" class="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div class="ambient-card rounded-xl p-5 flex items-center justify-between">
          <div>
            <p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Tổng danh mục</p>
            <p id="kpiTotal" class="font-headline-md text-headline-md text-on-surface mt-1">
              {{ isLoading ? '...' : totalCount }}
            </p>
          </div>
          <div class="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span class="material-symbols-outlined">category</span>
          </div>
        </div>
        <div class="ambient-card rounded-xl p-5 flex items-center justify-between">
          <div>
            <p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Đang hiển thị</p>
            <div class="flex items-center gap-2.5 mt-1">
              <p id="kpiVisible" class="font-headline-md text-headline-md text-on-surface">
                {{ isLoading ? '...' : visibleCount }}
              </p>
              <span class="px-2.5 py-0.5 rounded-full bg-primary-fixed/50 text-on-primary-fixed-variant text-label-sm">
                Live
              </span>
            </div>
          </div>
          <div class="w-11 h-11 rounded-lg bg-primary-fixed/40 flex items-center justify-center text-primary">
            <span class="material-symbols-outlined">visibility</span>
          </div>
        </div>
        <div class="ambient-card rounded-xl p-5 flex items-center justify-between">
          <div>
            <p class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Đang ẩn</p>
            <div class="flex items-center gap-2.5 mt-1">
              <p id="kpiHidden" class="font-headline-md text-headline-md text-on-surface">
                {{ isLoading ? '...' : hiddenCount }}
              </p>
              <span class="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-label-sm">
                Hidden
              </span>
            </div>
          </div>
          <div class="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
            <span class="material-symbols-outlined">visibility_off</span>
          </div>
        </div>
      </section>

      <!-- Split Layout -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        <!-- Category List Table -->
        <div class="lg:col-span-7 ambient-card rounded-xl overflow-hidden">
          <div class="p-5 border-b border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="relative flex-1">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                search
              </span>
              <input
                id="categorySearchInput"
                v-model="searchQuery"
                class="admin-field-input w-full h-11 pl-10 pr-4 bg-surface-container-low border border-outline-variant/60 rounded-lg text-label-md"
                placeholder="Tìm danh mục theo tên hoặc slug..."
                type="text"
              />
            </div>

            <div
              aria-label="Lọc trạng thái hiển thị"
              class="inline-flex p-1 bg-surface-container-low rounded-lg border border-outline-variant/40 shrink-0"
              role="group"
            >
              <button
                class="px-3 py-1.5 rounded-md text-label-sm transition-all cursor-pointer"
                :class="
                  activeFilter === 'all'
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                "
                type="button"
                @click="activeFilter = 'all'"
              >
                Tất cả
              </button>
              <button
                class="px-3 py-1.5 rounded-md text-label-sm transition-all cursor-pointer"
                :class="
                  activeFilter === 'visible'
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                "
                type="button"
                @click="activeFilter = 'visible'"
              >
                Hiển thị
              </button>
              <button
                class="px-3 py-1.5 rounded-md text-label-sm transition-all cursor-pointer"
                :class="
                  activeFilter === 'hidden'
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                "
                type="button"
                @click="activeFilter = 'hidden'"
              >
                Đang ẩn
              </button>
            </div>
          </div>

          <div class="overflow-x-auto custom-scrollbar">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-container-low/70 border-b border-outline-variant/50">
                  <th class="py-3 px-4 text-label-sm text-on-surface-variant uppercase tracking-wider w-20">Thứ tự</th>
                  <th class="py-3 px-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Tên danh mục</th>
                  <th class="py-3 px-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Slug</th>
                  <th class="py-3 px-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Hiển thị</th>
                  <th class="py-3 px-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody id="categoryTableBody" class="divide-y divide-outline-variant/40">
                <tr v-if="isLoading">
                  <td colspan="5" class="py-8 px-4 text-center text-on-surface-variant">Đang tải danh mục...</td>
                </tr>
                <tr v-else-if="filteredCategories.length === 0">
                  <td colspan="5" class="py-8 px-4 text-center text-on-surface-variant">Không có danh mục nào phù hợp.</td>
                </tr>
                <tr
                  v-for="cat in filteredCategories"
                  :key="cat.categoryId"
                  class="hover:bg-surface-container-low/60 transition-colors"
                  :class="{ 'bg-primary-fixed/40': editCategoryId === cat.categoryId }"
                >
                  <td class="py-3.5 px-4 font-semibold text-on-surface">{{ cat.displayOrder }}</td>
                  <td class="py-3.5 px-4">
                    <div class="font-semibold text-on-surface">{{ cat.categoryName }}</div>
                    <div class="text-label-sm text-on-surface-variant mt-0.5">{{ cat.description || '—' }}</div>
                  </td>
                  <td class="py-3.5 px-4">
                    <span class="inline-block px-2.5 py-1 rounded-md bg-surface-container font-mono text-label-sm text-on-surface-variant">
                      {{ cat.slug }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4">
                    <span
                      v-if="cat.isVisible"
                      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed/50 text-on-primary-fixed-variant text-label-sm"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>Hiển thị
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-label-sm"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-outline"></span>Đang ẩn
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-right">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button
                        class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                        title="Chỉnh sửa danh mục"
                        type="button"
                        @click="editCategory(cat.categoryId)"
                      >
                        <span class="material-symbols-outlined text-[19px]">edit</span>
                      </button>
                      <button
                        class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                        :disabled="isSubmitting"
                        :title="cat.isVisible ? 'Ẩn danh mục (xóa mềm)' : 'Hiển thị lại danh mục'"
                        type="button"
                        @click="toggleVisibility(cat)"
                      >
                        <span class="material-symbols-outlined text-[19px]">
                          {{ cat.isVisible ? 'visibility_off' : 'visibility' }}
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Create / Edit Category Form Card -->
        <div class="lg:col-span-5 ambient-card rounded-xl p-6 sticky top-24">
          <div class="flex items-center justify-between pb-4 mb-5 border-b border-outline-variant/50">
            <div>
              <h2 class="font-headline-sm text-headline-sm text-on-surface">
                {{ editCategoryId !== null ? 'Chỉnh sửa danh mục' : 'Tạo danh mục mới' }}
              </h2>
              <p class="text-label-sm text-on-surface-variant mt-0.5">
                Cấu hình thông tin và trạng thái hiển thị của danh mục.
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-primary-fixed/50 text-on-primary-fixed-variant text-label-sm">
              {{ formModeBadge }}
            </span>
          </div>

          <form id="categoryForm" class="space-y-4" @submit.prevent="handleSubmit">
            <div>
              <label class="block text-label-md text-on-surface mb-1.5" for="catName">
                Tên danh mục <span class="text-error">*</span>
              </label>
              <input
                id="catName"
                ref="nameInputRef"
                v-model="catName"
                class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg text-label-md"
                maxlength="100"
                placeholder="VD: Rau củ"
                required
                type="text"
                @input="handleNameInput"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="sm:col-span-2">
                <label class="block text-label-md text-on-surface mb-1.5" for="catSlug">
                  Slug <span class="text-error">*</span>
                </label>
                <input
                  id="catSlug"
                  v-model="catSlug"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg font-mono text-label-md"
                  maxlength="150"
                  placeholder="VD: rau-cu"
                  required
                  type="text"
                />
              </div>
              <div>
                <label class="block text-label-md text-on-surface mb-1.5" for="catOrder">Thứ tự</label>
                <input
                  id="catOrder"
                  v-model.number="catOrder"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg text-label-md"
                  min="0"
                  type="number"
                />
              </div>
            </div>

            <div>
              <label class="block text-label-md text-on-surface mb-1.5" for="catDesc">
                Mô tả <span class="text-label-sm text-on-surface-variant font-normal">(tùy chọn)</span>
              </label>
              <textarea
                id="catDesc"
                v-model="catDesc"
                class="admin-field-input w-full p-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg text-label-md resize-none"
                placeholder="VD: Rau củ tươi sạch mỗi ngày"
                rows="3"
              ></textarea>
            </div>

            <div class="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/50">
              <div>
                <div class="text-label-md text-on-surface">Hiển thị trên cửa hàng</div>
                <div class="text-label-sm text-on-surface-variant">Bật để khách hàng thấy danh mục này</div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input id="catVisible" v-model="catVisible" class="sr-only peer" type="checkbox" />
                <div
                  class="toggle-track w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary-container transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"
                ></div>
              </label>
            </div>

            <div class="pt-3 flex items-center justify-end gap-3 border-t border-outline-variant/50">
              <button
                id="resetFormBtn"
                class="px-4 py-2.5 rounded-lg bg-primary-fixed/40 text-primary text-label-md hover:opacity-80 transition-opacity cursor-pointer"
                type="button"
                @click="resetForm"
              >
                Đặt lại
              </button>
              <button
                class="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-label-md hover:opacity-90 transition-all emerald-glow cursor-pointer disabled:opacity-50"
                :disabled="isSubmitting"
                type="submit"
              >
                {{ isSubmitting ? 'Đang lưu...' : editCategoryId !== null ? 'Cập nhật danh mục' : 'Lưu danh mục' }}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  </div>
</template>
