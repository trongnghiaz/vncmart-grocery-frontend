<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { adminProductService } from '@/services/admin.service';
import { ApiError } from '@/services/api';
import type { ExcelImportResultDto } from '@/types/api';
import { extractErrorMessage } from '@/utils/adminFormat';

defineOptions({
  name: 'ProductImportModal',
});

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
  imported: [result: ExcelImportResultDto];
}>();

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const TEMPLATE_FILENAME = 'product-import-template.xlsx';

const fileInputRef = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const allOrNothing = ref(true);
const isDragging = ref(false);
const dragDepth = ref(0);

const isDownloadingTemplate = ref(false);
const isImporting = ref(false);
const errorMessage = ref<string | null>(null);
const importResult = ref<ExcelImportResultDto | null>(null);

const resultStatus = computed<'success' | 'partial' | 'error' | null>(() => {
  if (!importResult.value) return null;
  if (importResult.value.isSuccess) return 'success';
  if (importResult.value.successCount > 0) return 'partial';
  return 'error';
});

const resultBannerClass = computed(() => {
  switch (resultStatus.value) {
    case 'success':
      return 'bg-primary-fixed/40 border-primary/20 text-on-primary-container';
    case 'partial':
      return 'bg-secondary-container/20 border-secondary/20 text-on-secondary-fixed-variant';
    default:
      return 'bg-error-container/20 border-red-200 text-error';
  }
});

const resultIcon = computed(() => {
  switch (resultStatus.value) {
    case 'success':
      return 'check_circle';
    case 'partial':
      return 'warning';
    default:
      return 'error';
  }
});

const resultTitle = computed(() => {
  switch (resultStatus.value) {
    case 'success':
      return 'Import thành công';
    case 'partial':
      return 'Import hoàn tất một phần';
    default:
      return 'Import không thành công';
  }
});

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function resetState() {
  selectedFile.value = null;
  allOrNothing.value = true;
  isDragging.value = false;
  dragDepth.value = 0;
  errorMessage.value = null;
  importResult.value = null;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
}

function validateAndSetFile(file: File | undefined | null) {
  errorMessage.value = null;
  importResult.value = null;

  if (!file) return;

  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    errorMessage.value = 'Định dạng file không được hỗ trợ. Chỉ chấp nhận file .xlsx.';
    return;
  }

  if (file.size === 0) {
    errorMessage.value = 'Vui lòng chọn file Excel (.xlsx) hợp lệ.';
    return;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    errorMessage.value = 'Dung lượng file không được vượt quá 10MB.';
    return;
  }

  selectedFile.value = file;
}

function triggerFilePicker() {
  if (isImporting.value) return;
  fileInputRef.value?.click();
}

function handleFileInputChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  validateAndSetFile(file);
  input.value = '';
}

function handleDragEnter(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  if (isImporting.value) return;
  dragDepth.value += 1;
  isDragging.value = true;
}

function handleDragOver(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  if (isImporting.value) return;
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy';
  }
  isDragging.value = true;
}

function handleDragLeave(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  dragDepth.value = Math.max(0, dragDepth.value - 1);
  if (dragDepth.value === 0) {
    isDragging.value = false;
  }
}

function handleDrop(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  dragDepth.value = 0;
  isDragging.value = false;
  if (isImporting.value) return;

  const files = event.dataTransfer?.files;
  if (!files || files.length === 0) return;

  validateAndSetFile(files[0]);
}

function clearSelectedFile() {
  if (isImporting.value) return;
  selectedFile.value = null;
  errorMessage.value = null;
  importResult.value = null;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
}

async function parseBlobErrorMessage(error: unknown, fallback: string): Promise<string> {
  if (error instanceof ApiError && error.responseData instanceof Blob) {
    try {
      const text = await error.responseData.text();
      const parsed = JSON.parse(text) as { errorMessage?: string; message?: string };
      if (parsed.errorMessage) return parsed.errorMessage;
      if (parsed.message) return parsed.message;
    } catch {
      // Fallback to default message below
    }
  }
  return extractErrorMessage(error, fallback);
}

async function handleDownloadTemplate() {
  errorMessage.value = null;
  isDownloadingTemplate.value = true;

  try {
    const blob = await adminProductService.downloadImportTemplate();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = TEMPLATE_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    errorMessage.value = await parseBlobErrorMessage(err, 'Không thể tải file Excel mẫu.');
  } finally {
    isDownloadingTemplate.value = false;
  }
}

async function handleImport() {
  if (!selectedFile.value || isImporting.value) return;

  errorMessage.value = null;
  importResult.value = null;
  isImporting.value = true;

  try {
    const result = await adminProductService.importExcel(selectedFile.value, allOrNothing.value);
    importResult.value = result;

    if (result.successCount > 0) {
      emit('imported', result);
    }
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể import dữ liệu từ file Excel.');
  } finally {
    isImporting.value = false;
  }
}

function requestClose() {
  if (isImporting.value) return;
  emit('close');
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    requestClose();
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      resetState();
      window.addEventListener('keydown', handleKeydown);
    } else {
      window.removeEventListener('keydown', handleKeydown);
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
    @click.self="requestClose"
  >
    <div
      class="bg-white rounded-2xl shadow-xl border border-outline-variant w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-import-modal-title"
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b border-outline-variant/50 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined">upload_file</span>
          </div>
          <div class="min-w-0">
            <h3 id="product-import-modal-title" class="font-headline-sm text-headline-sm text-on-surface leading-tight">
              Import sản phẩm từ Excel
            </h3>
            <p class="text-label-sm text-on-surface-variant truncate">
              Tải lên file .xlsx để thêm mới hoặc cập nhật sản phẩm hàng loạt.
            </p>
          </div>
        </div>
        <button
          type="button"
          class="p-2 rounded-lg hover:bg-surface-container disabled:opacity-40 cursor-pointer shrink-0"
          :disabled="isImporting"
          aria-label="Đóng"
          @click="requestClose"
        >
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 overflow-y-auto custom-scrollbar space-y-5">
        <!-- Template download section -->
        <div
          class="p-4 rounded-xl bg-surface-container-low border border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="space-y-1">
            <p class="text-label-md text-on-surface flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[18px] text-primary">description</span>
              Bước 1: Chuẩn bị file theo mẫu
            </p>
            <p class="text-label-sm text-on-surface-variant">
              File mẫu gồm sheet <span class="font-semibold text-on-surface">Products</span> (upload trực tiếp) và
              <span class="font-semibold text-on-surface">HuongDan</span> mô tả các cột bắt buộc/tùy chọn.
            </p>
          </div>
          <button
            type="button"
            class="px-4 py-2 bg-white border border-primary/20 text-primary rounded-lg font-label-md text-label-md flex items-center justify-center gap-2 hover:bg-primary/10 disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
            :disabled="isDownloadingTemplate"
            @click="handleDownloadTemplate"
          >
            <span class="material-symbols-outlined text-[18px]" :class="{ 'animate-spin': isDownloadingTemplate }">
              {{ isDownloadingTemplate ? 'progress_activity' : 'download' }}
            </span>
            {{ isDownloadingTemplate ? 'Đang tải...' : 'Tải file mẫu' }}
          </button>
        </div>

        <!-- Upload dropzone section -->
        <div class="space-y-2.5">
          <p class="text-label-md text-on-surface flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px] text-primary">cloud_upload</span>
            Bước 2: Tải file Excel lên
          </p>

          <input
            ref="fileInputRef"
            type="file"
            accept=".xlsx"
            class="hidden"
            :disabled="isImporting"
            @change="handleFileInputChange"
          />

          <div
            class="import-dropzone relative rounded-xl border-2 border-dashed p-6 transition-all text-center select-none"
            :class="[
              isDragging
                ? 'import-dropzone--dragging border-primary-container bg-primary-container/10 scale-[1.01]'
                : selectedFile
                  ? 'import-dropzone--selected border-primary-container bg-primary/10'
                  : 'border-outline-variant bg-surface',
              isImporting ? 'opacity-60 pointer-events-none' : 'cursor-pointer',
            ]"
            role="button"
            tabindex="0"
            @click="triggerFilePicker"
            @keydown.enter.prevent="triggerFilePicker"
            @keydown.space.prevent="triggerFilePicker"
            @dragenter="handleDragEnter"
            @dragover="handleDragOver"
            @dragleave="handleDragLeave"
            @drop="handleDrop"
          >
            <!-- Empty / Drag prompt -->
            <template v-if="!selectedFile">
              <div
                class="w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center transition-colors"
                :class="isDragging ? 'bg-primary text-on-primary' : 'bg-primary/10 text-primary'"
              >
                <span class="material-symbols-outlined text-[30px]">
                  {{ isDragging ? 'file_download' : 'upload_file' }}
                </span>
              </div>
              <p class="text-body-md font-semibold text-on-surface">
                {{ isDragging ? 'Thả file Excel vào đây' : 'Kéo thả file Excel vào đây hoặc nhấn để chọn file' }}
              </p>
              <p class="text-label-sm text-on-surface-variant mt-1">
                Chỉ chấp nhận định dạng <span class="font-semibold text-on-surface">.xlsx</span> · Tối đa 10MB · Tối đa 10.000 dòng dữ liệu
              </p>
            </template>

            <!-- Selected file preview -->
            <template v-else>
              <div class="flex flex-col sm:flex-row items-center justify-between gap-4 text-left" @click.stop>
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-[26px]">table_view</span>
                  </div>
                  <div class="min-w-0">
                    <p class="font-semibold text-on-surface truncate" :title="selectedFile.name">
                      {{ selectedFile.name }}
                    </p>
                    <p class="text-label-sm text-on-surface-variant">
                      {{ formatFileSize(selectedFile.size) }} · Sẵn sàng import (có thể kéo thả file khác để thay thế)
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    class="px-3 py-1.5 rounded-lg border border-outline-variant bg-white text-on-surface text-label-sm hover:bg-surface-container cursor-pointer disabled:opacity-40"
                    :disabled="isImporting"
                    @click="triggerFilePicker"
                  >
                    Đổi file
                  </button>
                  <button
                    type="button"
                    class="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 cursor-pointer disabled:opacity-40"
                    title="Xóa file đã chọn"
                    :disabled="isImporting"
                    @click="clearSelectedFile"
                  >
                    <span class="material-symbols-outlined text-[20px]">delete</span>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Import mode option -->
        <label
          class="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/50 cursor-pointer select-none"
        >
          <input
            v-model="allOrNothing"
            type="checkbox"
            class="mt-0.5 w-4 h-4 accent-[#006c49] cursor-pointer shrink-0"
            :disabled="isImporting"
          />
          <div class="space-y-0.5">
            <span class="block text-label-md text-on-surface">
              Chỉ lưu khi toàn bộ file hợp lệ (All or Nothing)
            </span>
            <span class="block text-label-sm text-on-surface-variant">
              Khi bật, chỉ cần 1 dòng lỗi thì không lưu bất kỳ dòng nào. Khi tắt, hệ thống vẫn lưu các dòng hợp lệ và bỏ qua dòng lỗi.
            </span>
          </div>
        </label>

        <!-- General error banner -->
        <div
          v-if="errorMessage"
          class="p-3.5 rounded-xl bg-error-container/20 border border-red-200 text-error flex items-start gap-2.5 text-body-md"
        >
          <span class="material-symbols-outlined text-[20px] shrink-0 mt-0.5">error</span>
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Import result section -->
        <div v-if="importResult" class="space-y-4">
          <div class="p-4 rounded-xl border flex items-start gap-3" :class="resultBannerClass">
            <span class="material-symbols-outlined shrink-0 mt-0.5">{{ resultIcon }}</span>
            <div class="space-y-1 min-w-0 flex-1">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-semibold">{{ resultTitle }}</p>
                <span class="text-label-sm opacity-80">Thời gian xử lý: {{ importResult.durationMs }} ms</span>
              </div>
              <p class="text-body-md">{{ importResult.message }}</p>
            </div>
          </div>

          <!-- Stats grid -->
          <div v-if="importResult.totalRows > 0" class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-center">
              <p class="text-label-sm text-on-surface-variant">Tổng dòng</p>
              <p class="text-headline-sm font-bold text-on-surface mt-0.5">{{ importResult.totalRows }}</p>
            </div>
            <div class="p-3 rounded-xl bg-primary-fixed/40 border border-primary/20 text-center">
              <p class="text-label-sm text-on-primary-container">Thêm mới</p>
              <p class="text-headline-sm font-bold text-primary mt-0.5">{{ importResult.insertedCount }}</p>
            </div>
            <div class="p-3 rounded-xl bg-tertiary-container/20 border border-primary/20 text-center">
              <p class="text-label-sm text-tertiary">Cập nhật</p>
              <p class="text-headline-sm font-bold text-tertiary mt-0.5">{{ importResult.updatedCount }}</p>
            </div>
            <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-center">
              <p class="text-label-sm text-on-surface-variant">Bỏ qua</p>
              <p class="text-headline-sm font-bold text-on-surface-variant mt-0.5">{{ importResult.skippedCount }}</p>
            </div>
            <div
              class="p-3 rounded-xl border text-center"
              :class="
                importResult.failedCount > 0
                  ? 'bg-error-container/20 border-red-200'
                  : 'bg-surface-container-low border-outline-variant/40'
              "
            >
              <p class="text-label-sm" :class="importResult.failedCount > 0 ? 'text-error' : 'text-on-surface-variant'">
                Lỗi
              </p>
              <p
                class="text-headline-sm font-bold mt-0.5"
                :class="importResult.failedCount > 0 ? 'text-error' : 'text-on-surface-variant'"
              >
                {{ importResult.failedCount }}
              </p>
            </div>
          </div>

          <!-- Errors table -->
          <div
            v-if="importResult.errors && importResult.errors.length > 0"
            class="rounded-xl border border-red-200 overflow-hidden"
          >
            <div class="px-4 py-2.5 bg-error-container/20 border-b border-red-200 flex items-center justify-between gap-2">
              <p class="text-label-md text-error">
                Chi tiết lỗi ({{ importResult.errors.length }})
              </p>
              <p class="text-label-sm text-on-surface-variant">Vui lòng sửa các dòng bên dưới rồi tải lên lại</p>
            </div>
            <div class="max-h-56 overflow-auto custom-scrollbar">
              <table class="w-full text-left border-collapse text-body-md">
                <thead class="bg-surface-container-low sticky top-0 z-10 border-b border-outline-variant/40">
                  <tr>
                    <th class="px-3.5 py-2 text-label-sm text-on-surface-variant uppercase whitespace-nowrap">Dòng</th>
                    <th class="px-3.5 py-2 text-label-sm text-on-surface-variant uppercase whitespace-nowrap">Cột</th>
                    <th class="px-3.5 py-2 text-label-sm text-on-surface-variant uppercase whitespace-nowrap">Giá trị</th>
                    <th class="px-3.5 py-2 text-label-sm text-on-surface-variant uppercase">Nội dung lỗi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant/30 bg-white">
                  <tr v-for="(errItem, idx) in importResult.errors" :key="`${errItem.rowNumber}-${errItem.columnName}-${idx}`">
                    <td class="px-3.5 py-2 font-mono font-semibold text-on-surface whitespace-nowrap">
                      {{ errItem.rowNumber }}
                    </td>
                    <td class="px-3.5 py-2 font-mono text-primary whitespace-nowrap">
                      {{ errItem.columnName }}
                    </td>
                    <td class="px-3.5 py-2 font-mono text-on-surface-variant max-w-[160px] truncate" :title="errItem.rawValue ?? ''">
                      {{ errItem.rawValue ?? '—' }}
                    </td>
                    <td class="px-3.5 py-2 text-error">
                      {{ errItem.message }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 border-t border-outline-variant/50 flex items-center justify-between gap-3 bg-surface-container-low/50">
        <p class="text-label-sm text-on-surface-variant hidden sm:block">
          Trùng <span class="font-mono font-semibold text-on-surface">ProductCode</span> trong DB sẽ tự động cập nhật.
        </p>
        <div class="flex items-center gap-3 ml-auto">
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-outline-variant bg-white text-on-surface text-label-md hover:bg-surface-container disabled:opacity-40 cursor-pointer"
            :disabled="isImporting"
            @click="requestClose"
          >
            Đóng
          </button>
          <button
            type="button"
            class="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md flex items-center gap-2 hover:opacity-90 emerald-glow disabled:opacity-50 cursor-pointer"
            :disabled="!selectedFile || isImporting"
            @click="handleImport"
          >
            <span class="material-symbols-outlined text-[18px]" :class="{ 'animate-spin': isImporting }">
              {{ isImporting ? 'progress_activity' : 'upload' }}
            </span>
            {{ isImporting ? 'Đang import...' : 'Import dữ liệu' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.import-dropzone:hover:not(.import-dropzone--dragging):not(.import-dropzone--selected) {
  border-color: #006c49;
  background-color: #f3f4f5;
}
</style>
