<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { adminStaffService } from '@/services/admin.service';
import { useAuthStore } from '@/stores/auth';
import type { AdminStaffDto } from '@/types/api';
import { extractErrorMessage, formatDateTime, getAvatarClass, getInitials } from '@/utils/adminFormat';

defineOptions({
  name: 'AdminStaff',
});

const authStore = useAuthStore();

const staffs = ref<AdminStaffDto[]>([]);
const searchQuery = ref('');
const statusFilter = ref<'all' | 'active' | 'locked'>('all');

const isLoading = ref(false);
const isActionLoading = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

// Detail modal
const isDetailOpen = ref(false);
const isDetailLoading = ref(false);
const detailError = ref<string | null>(null);
const selectedStaff = ref<AdminStaffDto | null>(null);

const filteredStaffs = computed(() => {
  return staffs.value.filter((staff) => {
    if (statusFilter.value === 'active' && !staff.isActive) return false;
    if (statusFilter.value === 'locked' && staff.isActive) return false;
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase();
      return (
        staff.fullName.toLowerCase().includes(q) ||
        staff.email.toLowerCase().includes(q) ||
        staff.roleName.toLowerCase().includes(q)
      );
    }
    return true;
  });
});

const totalCount = computed(() => staffs.value.length);
const activeCount = computed(() => staffs.value.filter((s) => s.isActive).length);
const lockedCount = computed(() => staffs.value.filter((s) => !s.isActive).length);

async function fetchStaffs() {
  isLoading.value = true;
  errorMessage.value = null;

  try {
    staffs.value = await adminStaffService.getAll();
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, 'Không thể tải danh sách nhân viên.');
  } finally {
    isLoading.value = false;
  }
}

async function openStaffDetail(staffId: number) {
  isDetailOpen.value = true;
  isDetailLoading.value = true;
  detailError.value = null;
  selectedStaff.value = null;

  try {
    selectedStaff.value = await adminStaffService.getById(staffId);
  } catch (err) {
    detailError.value = extractErrorMessage(err, 'Không thể tải thông tin nhân viên.');
  } finally {
    isDetailLoading.value = false;
  }
}

function closeStaffDetail() {
  isDetailOpen.value = false;
  selectedStaff.value = null;
  detailError.value = null;
}

async function toggleLockStaff(staff: AdminStaffDto) {
  const isSelf = authStore.currentUser?.id === staff.staffId;
  const actionLabel = staff.isActive ? 'khóa' : 'mở khóa';
  const promptMsg = isSelf && staff.isActive
    ? `Cảnh báo: Đây là tài khoản đang đăng nhập (${staff.email}). Bạn vẫn muốn khóa?`
    : `Bạn có chắc muốn ${actionLabel} nhân viên "${staff.fullName}"?`;

  if (!window.confirm(promptMsg)) {
    return;
  }

  isActionLoading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    if (staff.isActive) {
      await adminStaffService.lock(staff.staffId);
      successMessage.value = `Đã khóa tài khoản nhân viên "${staff.fullName}".`;
    } else {
      await adminStaffService.unlock(staff.staffId);
      successMessage.value = `Đã mở khóa tài khoản nhân viên "${staff.fullName}".`;
    }

    await fetchStaffs();
    if (selectedStaff.value?.staffId === staff.staffId) {
      selectedStaff.value = await adminStaffService.getById(staff.staffId);
    }
  } catch (err) {
    errorMessage.value = extractErrorMessage(err, `Không thể ${actionLabel} nhân viên.`);
  } finally {
    isActionLoading.value = false;
  }
}

onMounted(() => {
  fetchStaffs();
});
</script>

<template>
  <div class="p-gutter max-w-container-max mx-auto space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h2 class="font-headline-md text-headline-md text-primary leading-tight">Quản lý nhân viên</h2>
        <p class="text-on-surface-variant mt-1">
          Theo dõi danh sách nhân viên, vai trò và trạng thái hoạt động.
        </p>
      </div>
      <button
        type="button"
        class="px-4 py-2 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md flex items-center gap-2 hover:bg-surface-container cursor-pointer self-start"
        @click="fetchStaffs"
      >
        <span class="material-symbols-outlined text-[18px]">refresh</span> Làm mới
      </button>
    </div>

    <!-- KPI Strip -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter">
      <div class="ambient-card rounded-xl p-5 flex items-center justify-between">
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase">Tổng nhân viên</p>
          <p class="text-headline-md font-bold mt-1">{{ isLoading ? '...' : totalCount }}</p>
        </div>
        <span class="material-symbols-outlined text-on-surface-variant text-[28px]">badge</span>
      </div>
      <div class="ambient-card rounded-xl p-5 flex items-center justify-between">
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase">Đang hoạt động</p>
          <p class="text-headline-md font-bold text-primary mt-1">{{ isLoading ? '...' : activeCount }}</p>
        </div>
        <span class="material-symbols-outlined text-primary text-[28px]">verified_user</span>
      </div>
      <div class="ambient-card rounded-xl p-5 flex items-center justify-between">
        <div>
          <p class="text-label-sm text-on-surface-variant uppercase">Đã khóa</p>
          <p class="text-headline-md font-bold text-error mt-1">{{ isLoading ? '...' : lockedCount }}</p>
        </div>
        <span class="material-symbols-outlined text-error text-[28px]">lock</span>
      </div>
    </div>

    <div
      v-if="errorMessage"
      class="p-4 rounded-xl bg-error-container/20 border border-red-200 text-error flex items-center justify-between gap-3"
    >
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined">error</span>
        <span>{{ errorMessage }}</span>
      </div>
      <button type="button" class="text-label-sm underline cursor-pointer" @click="errorMessage = null">Đóng</button>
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

    <!-- Filter toolbar -->
    <div class="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/40 flex flex-col sm:flex-row gap-3 justify-between">
      <div class="relative flex-1">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
          search
        </span>
        <input
          v-model="searchQuery"
          class="admin-filter-input w-full bg-surface border border-outline-variant/60 rounded-lg pl-10 pr-4 py-2 text-body-md"
          placeholder="Tìm theo tên, email hoặc vai trò..."
          type="text"
        />
      </div>
      <select
        v-model="statusFilter"
        class="admin-filter-select w-full sm:w-52 bg-surface border border-outline-variant/60 rounded-lg px-3 py-2 text-body-md cursor-pointer"
      >
        <option value="all">Tất cả trạng thái</option>
        <option value="active">Đang hoạt động</option>
        <option value="locked">Đã khóa</option>
      </select>
    </div>

    <!-- Table -->
    <div class="bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0px_4px_20px_rgba(0,0,0,0.04)] overflow-hidden">
      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low border-b border-outline-variant/40">
            <tr>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Nhân viên</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Vai trò</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider">Ngày tạo</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-center">Trạng thái</th>
              <th class="p-4 text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/30">
            <tr v-if="isLoading">
              <td colspan="5" class="p-8 text-center text-on-surface-variant">Đang tải danh sách nhân viên...</td>
            </tr>
            <tr v-else-if="filteredStaffs.length === 0">
              <td colspan="5" class="p-8 text-center text-on-surface-variant">Không có nhân viên nào phù hợp.</td>
            </tr>
            <tr v-for="staff in filteredStaffs" :key="staff.staffId" class="hover:bg-surface-container-low/50">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                    :class="getAvatarClass(staff.staffId)"
                  >
                    {{ getInitials(staff.fullName, 'NV') }}
                  </div>
                  <div>
                    <p class="font-semibold text-on-surface">{{ staff.fullName }}</p>
                    <p class="text-label-sm text-outline">{{ staff.email }}</p>
                  </div>
                </div>
              </td>
              <td class="p-4">
                <span class="px-2.5 py-1 rounded-md bg-surface-container text-label-sm font-semibold text-on-surface">
                  {{ staff.roleName }}
                </span>
              </td>
              <td class="p-4 text-on-surface-variant">{{ formatDateTime(staff.createdAt) }}</td>
              <td class="p-4 text-center">
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-bold"
                  :class="
                    staff.isActive
                      ? 'bg-primary-fixed/50 text-on-primary-fixed-variant'
                      : 'bg-error-container text-error'
                  "
                >
                  {{ staff.isActive ? 'Hoạt động' : 'Đã khóa' }}
                </span>
              </td>
              <td class="p-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    class="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer"
                    title="Xem chi tiết nhân viên"
                    @click="openStaffDetail(staff.staffId)"
                  >
                    <span class="material-symbols-outlined text-[20px]">visibility</span>
                  </button>
                  <button
                    type="button"
                    class="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
                    :class="staff.isActive ? 'hover:text-error' : 'hover:text-primary'"
                    :disabled="isActionLoading"
                    :title="staff.isActive ? 'Khóa nhân viên' : 'Mở khóa nhân viên'"
                    @click="toggleLockStaff(staff)"
                  >
                    <span class="material-symbols-outlined text-[20px]">
                      {{ staff.isActive ? 'lock' : 'lock_open' }}
                    </span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Staff Detail Modal -->
    <div
      v-if="isDetailOpen"
      class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="closeStaffDetail"
    >
      <div class="bg-white rounded-2xl shadow-xl border border-outline-variant w-full max-w-lg overflow-hidden">
        <div class="px-6 py-4 border-b border-outline-variant/50 flex items-center justify-between">
          <h3 class="font-headline-sm text-headline-sm text-on-surface">Chi tiết nhân viên</h3>
          <button type="button" class="p-2 rounded-lg hover:bg-surface-container cursor-pointer" @click="closeStaffDetail">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="p-6 space-y-4">
          <div v-if="isDetailLoading" class="py-6 text-center text-on-surface-variant">Đang tải...</div>
          <div v-if="detailError" class="p-3 rounded-lg bg-error-container/20 border border-red-200 text-error">
            {{ detailError }}
          </div>

          <template v-if="selectedStaff && !isDetailLoading">
            <div class="flex items-center gap-3 p-4 rounded-xl bg-surface-container-low">
              <div
                class="w-12 h-12 rounded-full flex items-center justify-center font-bold"
                :class="getAvatarClass(selectedStaff.staffId)"
              >
                {{ getInitials(selectedStaff.fullName, 'NV') }}
              </div>
              <div>
                <h4 class="font-bold text-on-surface">{{ selectedStaff.fullName }}</h4>
                <p class="text-label-sm text-on-surface-variant">{{ selectedStaff.email }}</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3 text-body-md">
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Mã nhân viên</p>
                <p class="font-semibold mt-0.5">#{{ selectedStaff.staffId }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Vai trò</p>
                <p class="font-semibold mt-0.5">{{ selectedStaff.roleName }} (ID: {{ selectedStaff.roleId }})</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Trạng thái</p>
                <p class="font-semibold mt-0.5">{{ selectedStaff.isActive ? 'Đang hoạt động' : 'Đã khóa' }}</p>
              </div>
              <div class="p-3 rounded-lg border border-outline-variant/40">
                <p class="text-label-sm text-outline">Ngày tạo</p>
                <p class="font-semibold mt-0.5">{{ formatDateTime(selectedStaff.createdAt) }}</p>
              </div>
            </div>
          </template>
        </div>

        <div class="px-6 py-4 border-t border-outline-variant/50 flex justify-between items-center bg-surface-container-low">
          <button
            v-if="selectedStaff"
            type="button"
            :disabled="isActionLoading"
            class="px-4 py-2 rounded-lg text-label-md cursor-pointer disabled:opacity-50"
            :class="selectedStaff.isActive ? 'bg-error-container text-error' : 'bg-primary text-on-primary'"
            @click="toggleLockStaff(selectedStaff)"
          >
            {{ selectedStaff.isActive ? 'Khóa nhân viên' : 'Mở khóa nhân viên' }}
          </button>
          <span v-else></span>
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-outline-variant bg-white text-on-surface text-label-md cursor-pointer"
            @click="closeStaffDetail"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
