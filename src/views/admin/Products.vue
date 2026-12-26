<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { adminCategoryService, adminProductService } from '@/services/admin.service';
import ProductImportModal from '@/components/admin/ProductImportModal.vue';
import type {
  CategoryDto,
  CreateProductRequest,
  ExcelImportResultDto,
  ProductDto,
  UpdateProductRequest,
} from '@/types/api';
import { extractErrorMessage, formatCurrency, slugify } from '@/utils/adminFormat';

defineOptions({
  name: 'AdminProducts',
});

const route = useRoute();
const router = useRouter();

const products = ref<ProductDto[]>([]);
const categories = ref<CategoryDto[]>([]);
const totalCount = ref(0);
const pageNumber = ref(1);
const pageSize = ref(10);
const totalPages = ref(0);

const searchTerm = ref('');
const isLoading = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

// Modal state
const isModalOpen = ref(false);
const isImportModalOpen = ref(false);
const isDetailLoading = ref(false);
const editProductId = ref<number | null>(null);
const formError = ref<string | null>(null);

const productCode = ref('');
const productName = ref('');
const slug = ref('');
const categoryId = ref<number>(0);
const price = ref<number>(0);
const originalPrice = ref<string>('');
const stockQuantity = ref<number>(0);
const thumbnailUrl = ref('');
const description = ref('');
// Hardcoded default true when editing because ProductDetailDto does not return isVisible
const isVisible = ref(true);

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

async function fetchCategories() {
  try {
    categories.value = await adminCategoryService.getAll();
    if (categoryId.value === 0 && categories.value.length > 0) {
      categoryId.value = categories.value[0]!.categoryId;
    }
  } catch {
    // Categories load failure handled when opening modal if empty
  }
}

async function fetchProducts() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    const res = await adminProductService.getList({
      searchTerm: searchTerm.value.trim() || undefined,
      pageNumber: pageNumber.value,
      pageSize: pageSize.value,
    });
    products.value = res.items;
    totalCount.value = res.totalCount;
    pageNumber.value = res.pageNumber;
    totalPages.value = res.totalPages;
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách sản phẩm.');
  } finally {
    isLoading.value = false;
  }
}

function resetForm() {
  editProductId.value = null;
  formError.value = null;
  productCode.value = '';
  productName.value = '';
  slug.value = '';
  categoryId.value = categories.value[0]?.categoryId ?? 0;
  price.value = 0;
  originalPrice.value = '';
  stockQuantity.value = 0;
  thumbnailUrl.value = '';
  description.value = '';
  isVisible.value = true;
}

async function openCreateModal() {
  if (categories.value.length === 0) {
    await fetchCategories();
  }
  resetForm();
  isModalOpen.value = true;
}

function matchCategoryIdByName(catName: string): number {
  const matched = categories.value.find(
    (c) => c.categoryName.toLowerCase() === catName.trim().toLowerCase()
  );
  return matched?.categoryId ?? categories.value[0]?.categoryId ?? 0;
}

async function openEditModal(product: ProductDto) {
  if (categories.value.length === 0) {
    await fetchCategories();
  }
  resetForm();
  editProductId.value = product.productId;
  isModalOpen.value = true;
  isDetailLoading.value = true;

  try {
    const detail = await adminProductService.getById(product.productId);
    productCode.value = detail.productCode;
    productName.value = detail.productName;
    slug.value = detail.slug;
    // ProductDetailDto only returns categoryName (no categoryId) -> resolve via categories list
    categoryId.value = matchCategoryIdByName(detail.categoryName);
    price.value = detail.price;
    originalPrice.value = detail.originalPrice !== null && detail.originalPrice !== undefined ? String(detail.originalPrice) : '';
    stockQuantity.value = detail.stockQuantity;
    thumbnailUrl.value = detail.thumbnailUrl ?? '';
    description.value = detail.description ?? '';
    // ProductDetailDto does not include isVisible -> default true
    isVisible.value = true;
  } catch (err) {
    formError.value = extractErrorMessage(err, 'Không thể tải chi tiết sản phẩm.');
  } finally {
    isDetailLoading.value = false;
  }
}

function closeModal() {
  isModalOpen.value = false;
  formError.value = null;
  if (route.query.action) {
    router.replace({ name: 'AdminProducts' });
  }
}

function openImportModal() {
  isImportModalOpen.value = true;
}

function closeImportModal() {
  isImportModalOpen.value = false;
}

async function handleProductsImported(result: ExcelImportResultDto) {
  errorMessage.value = null;
  successMessage.value = result.message;
  await fetchProducts();
}

function handleNameInput() {
  if (editProductId.value === null) {
    slug.value = slugify(productName.value);
  }
}

async function handleSubmit() {
  formError.value = null;
  errorMessage.value = null;
  successMessage.value = null;

  const trimmedCode = productCode.value.trim();
  const trimmedName = productName.value.trim();
  const trimmedSlug = slug.value.trim() || slugify(trimmedName);

  if (!trimmedCode || !trimmedName || !trimmedSlug) {
    formError.value = 'Mã sản phẩm, tên sản phẩm và slug là bắt buộc.';
    return;
  }

  if (!categoryId.value) {
    formError.value = 'Vui lòng chọn danh mục hợp lệ.';
    return;
  }

  const parsedOriginal = originalPrice.value === '' ? null : Number(originalPrice.value);
  if (parsedOriginal !== null && (Number.isNaN(parsedOriginal) || parsedOriginal < 0)) {
    formError.value = 'Giá gốc phải là số >= 0.';
    return;
  }

  const basePayload: CreateProductRequest = {
    productCode: trimmedCode,
    productName: trimmedName,
    slug: trimmedSlug,
    categoryId: Number(categoryId.value),
    price: Math.max(0, Number(price.value) || 0),
    originalPrice: parsedOriginal,
    description: description.value.trim() || null,
    thumbnailUrl: thumbnailUrl.value.trim() || null,
    stockQuantity: Math.max(0, Math.floor(Number(stockQuantity.value) || 0)),
  };

  isSubmitting.value = true;
  try {
    if (editProductId.value !== null) {
      const updatePayload: UpdateProductRequest = {
        ...basePayload,
        isVisible: isVisible.value,
      };
      await adminProductService.update(editProductId.value, updatePayload);
      successMessage.value = `Đã cập nhật sản phẩm "${basePayload.productName}".`;
    } else {
      await adminProductService.create(basePayload);
      successMessage.value = `Đã thêm sản phẩm "${basePayload.productName}".`;
    }
    closeModal();
    await fetchProducts();
  } catch (err) {
    formError.value = extractErrorMessage(err, 'Không thể lưu sản phẩm.');
  } finally {
    isSubmitting.value = false;
  }
}

async function softDeleteProduct(product: ProductDto) {
  if (!window.confirm(`Bạn có chắc muốn ẩn (xóa mềm) sản phẩm "${product.productName}"?`)) {
    return;
  }

  errorMessage.value = null;
  successMessage.value = null;
  try {
    await adminProductService.remove(product.productId);
    successMessage.value = `Đã ẩn sản phẩm "${product.productName}".`;
    await fetchProducts();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể xóa sản phẩm.');
  }
}

function applySearch() {
  pageNumber.value = 1;
  fetchProducts();
}

function goToPage(target: number) {
  if (target < 1 || target > Math.max(totalPages.value, 1) || target === pageNumber.value) return;
  pageNumber.value = target;
  fetchProducts();
}

watch(
  () => route.query.action,
  (action) => {
    if (action === 'create') {
      openCreateModal();
    }
  }
);

onMounted(async () => {
  await Promise.all([fetchCategories(), fetchProducts()]);
  if (route.query.action === 'create') {
    openCreateModal();
  }
});
</script>

<template>
  <div class="p-gutter max-w-container-max mx-auto space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h2 class="font-headline-md text-headline-md text-primary leading-tight">Quản lý sản phẩm</h2>
        <p class="text-on-surface-variant mt-1">
          Tổng <span class="font-bold text-on-surface">{{ totalCount }}</span> sản phẩm trong hệ thống.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <button
          type="button"
          class="px-4 py-2 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md flex items-center gap-2 hover:bg-surface-container cursor-pointer"
          @click="fetchProducts"
        >
          <span class="material-symbols-outlined text-[18px]">refresh</span> Làm mới
        </button>
        <button
          type="button"
          class="px-4 py-2 bg-white border border-primary/20 text-primary rounded-lg font-label-md flex items-center gap-2 hover:bg-primary/10 cursor-pointer"
          @click="openImportModal"
        >
          <span class="material-symbols-outlined text-[18px]">upload_file</span> Import Excel
        </button>
        <button
          type="button"
          class="px-5 py-2.5 bg-primary text-on-primary rounded-lg font-label-md flex items-center gap-2 hover:opacity-90 emerald-glow cursor-pointer"
          @click="openCreateModal"
        >
          <span class="material-symbols-outlined text-[18px]">add</span> Thêm sản phẩm
        </button>
      </div>
    </div>

    <!-- Feedback banners -->
    <div
      v-if="errorMessage"
      class="p-4 rounded-xl bg-error-container/20 border border-red-200 text-error flex items-center justify-between gap-3"
    >
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined">error</span>
        <span>{{ errorMessage }}</span>
      </div>
      <button type="button" class="text-label-sm underline cursor-pointer" @click="fetchProducts">Thử lại</button>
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

    <!-- Search Bar -->
    <form
      class="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0px_4px_20px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row gap-3"
      @submit.prevent="applySearch"
    >
      <div class="relative flex-1">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
          search
        </span>
        <input
          v-model="searchTerm"
          class="admin-filter-input w-full bg-surface border border-outline-variant/60 rounded-lg pl-10 pr-4 py-2 text-body-md"
          placeholder="Tìm theo mã sản phẩm hoặc tên sản phẩm..."
          type="text"
        />
      </div>
      <button
        type="submit"
        class="px-5 py-2 bg-primary text-on-primary rounded-lg text-label-md hover:opacity-90 cursor-pointer"
      >
        Tìm kiếm
      </button>
    </form>

    <!-- Table -->
    <div class="bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0px_4px_20px_rgba(0,0,0,0.04)] overflow-hidden">
      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low border-b border-outline-variant/40">
            <tr>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Sản phẩm</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Danh mục</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Giá bán</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-center">Tồn kho</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-center">Trạng thái</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/30">
            <tr v-if="isLoading">
              <td colspan="6" class="p-8 text-center text-on-surface-variant">Đang tải danh sách sản phẩm...</td>
            </tr>
            <tr v-else-if="products.length === 0">
              <td colspan="6" class="p-8 text-center text-on-surface-variant">Chưa có sản phẩm nào.</td>
            </tr>
            <tr v-for="product in products" :key="product.productId" class="hover:bg-surface-container-low/50">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <img
                    v-if="product.thumbnailUrl"
                    :src="product.thumbnailUrl"
                    :alt="product.productName"
                    class="w-11 h-11 rounded-lg object-cover border border-outline-variant/50 shrink-0"
                  />
                  <div
                    v-else
                    class="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0"
                  >
                    <span class="material-symbols-outlined">inventory_2</span>
                  </div>
                  <div>
                    <p class="font-semibold text-on-surface">{{ product.productName }}</p>
                    <p class="text-label-sm text-outline font-mono">{{ product.productCode }} · {{ product.slug }}</p>
                  </div>
                </div>
              </td>
              <td class="p-4 text-on-surface-variant">{{ product.categoryName }}</td>
              <td class="p-4 text-right">
                <p class="font-bold text-primary">{{ formatCurrency(product.price) }}</p>
                <p v-if="product.originalPrice" class="text-label-sm text-outline line-through">
                  {{ formatCurrency(product.originalPrice) }}
                </p>
              </td>
              <td class="p-4 text-center font-semibold">{{ product.stockQuantity }}</td>
              <td class="p-4 text-center">
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-bold"
                  :class="
                    product.isAvailable
                      ? 'bg-primary-fixed/50 text-on-primary-fixed-variant'
                      : 'bg-error-container text-error'
                  "
                >
                  {{ product.isAvailable ? 'Còn hàng' : 'Hết hàng' }}
                </span>
              </td>
              <td class="p-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
                    title="Chỉnh sửa sản phẩm"
                    @click="openEditModal(product)"
                  >
                    <span class="material-symbols-outlined text-[20px]">edit</span>
                  </button>
                  <button
                    type="button"
                    class="p-2 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 cursor-pointer"
                    title="Ẩn sản phẩm (xóa mềm)"
                    @click="softDeleteProduct(product)"
                  >
                    <span class="material-symbols-outlined text-[20px]">delete</span>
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
          Trang {{ pageNumber }} / {{ Math.max(totalPages, 1) }} · Tổng {{ totalCount }} sản phẩm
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

    <!-- Create / Edit Product Modal -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-2xl shadow-xl border border-outline-variant w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-outline-variant/50 flex items-center justify-between">
          <h3 class="font-headline-sm text-headline-sm text-on-surface">
            {{ editProductId !== null ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới' }}
          </h3>
          <button type="button" class="p-2 rounded-lg hover:bg-surface-container cursor-pointer" @click="closeModal">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <form class="p-6 overflow-y-auto custom-scrollbar space-y-4" @submit.prevent="handleSubmit">
          <div v-if="isDetailLoading" class="py-8 text-center text-on-surface-variant">Đang tải thông tin sản phẩm...</div>

          <div
            v-if="formError"
            class="p-3 rounded-lg bg-error-container/20 border border-red-200 text-error text-body-md"
          >
            {{ formError }}
          </div>

          <template v-if="!isDetailLoading">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-label-md mb-1">Mã sản phẩm <span class="text-error">*</span></label>
                <input
                  v-model="productCode"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                  maxlength="50"
                  placeholder="VD: SP-001"
                  required
                  type="text"
                />
              </div>
              <div>
                <label class="block text-label-md mb-1">Danh mục <span class="text-error">*</span></label>
                <select
                  v-model.number="categoryId"
                  class="admin-filter-select w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                  required
                >
                  <option :value="0" disabled>-- Chọn danh mục --</option>
                  <option v-for="cat in categories" :key="cat.categoryId" :value="cat.categoryId">
                    {{ cat.categoryName }}
                  </option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-label-md mb-1">Tên sản phẩm <span class="text-error">*</span></label>
                <input
                  v-model="productName"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                  maxlength="200"
                  placeholder="VD: Bơ sáp Đắk Lắk"
                  required
                  type="text"
                  @input="handleNameInput"
                />
              </div>
              <div>
                <label class="block text-label-md mb-1">Slug <span class="text-error">*</span></label>
                <input
                  v-model="slug"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg font-mono"
                  maxlength="250"
                  placeholder="VD: bo-sap-dak-lak"
                  required
                  type="text"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-label-md mb-1">Giá bán (VNĐ) <span class="text-error">*</span></label>
                <input
                  v-model.number="price"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                  min="0"
                  required
                  type="number"
                />
              </div>
              <div>
                <label class="block text-label-md mb-1">Giá gốc (tùy chọn)</label>
                <input
                  v-model="originalPrice"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                  min="0"
                  placeholder="Để trống nếu không có"
                  type="number"
                />
              </div>
              <div>
                <label class="block text-label-md mb-1">Số lượng tồn <span class="text-error">*</span></label>
                <input
                  v-model.number="stockQuantity"
                  class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                  min="0"
                  required
                  type="number"
                />
              </div>
            </div>

            <div>
              <label class="block text-label-md mb-1">Thumbnail URL</label>
              <input
                v-model="thumbnailUrl"
                class="admin-field-input w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg"
                maxlength="500"
                placeholder="https://..."
                type="text"
              />
            </div>

            <div>
              <label class="block text-label-md mb-1">Mô tả sản phẩm</label>
              <textarea
                v-model="description"
                class="admin-field-input w-full p-3.5 bg-surface-container-low border border-outline-variant/70 rounded-lg resize-none"
                rows="3"
              ></textarea>
            </div>

            <div
              v-if="editProductId !== null"
              class="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/50"
            >
              <div>
                <div class="text-label-md text-on-surface">Hiển thị sản phẩm</div>
                <div class="text-label-sm text-on-surface-variant">
                  Mặc định bật (API chi tiết sản phẩm chưa trả về trường isVisible)
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input v-model="isVisible" class="sr-only peer" type="checkbox" />
                <div
                  class="toggle-track w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary-container transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"
                ></div>
              </label>
            </div>
          </template>

          <div class="pt-4 border-t border-outline-variant/50 flex justify-end gap-3">
            <button
              type="button"
              class="px-4 py-2 rounded-lg border border-outline-variant bg-white text-on-surface text-label-md cursor-pointer"
              @click="closeModal"
            >
              Hủy
            </button>
            <button
              type="submit"
              :disabled="isSubmitting || isDetailLoading"
              class="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {{ isSubmitting ? 'Đang lưu...' : editProductId !== null ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    <!-- Import Excel Modal -->
    <ProductImportModal
      :open="isImportModalOpen"
      @close="closeImportModal"
      @imported="handleProductsImported"
    />
  </div>
</template>
