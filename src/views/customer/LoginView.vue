<template>
  <div class="auth-page">
    <div class="app-container relative max-w-120 px-4">
      <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          class="absolute left-[-5%] top-[-10%] h-[40%] w-[40%] rounded-full bg-emerald-500/5 blur-[120px]"
        ></div>
        <div
          class="absolute bottom-[-10%] right-[-5%] h-[40%] w-[40%] rounded-full bg-amber-500/5 blur-[120px]"
        ></div>
      </div>

      <div
        class="auth-card flex flex-col items-center overflow-hidden rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"
      >
        <div class="logo-container mb-8 flex flex-col items-center">
          <div class="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
            <span
              class="material-symbols-outlined select-none text-[40px] text-[#006c49]"
              style="font-variation-settings: 'FILL' 1"
              >eco</span
            >
          </div>
          <h1 class="text-2xl font-bold tracking-tight text-[#006c49]">VNC Mart</h1>
          <p class="mt-1 text-center text-sm text-gray-500">
            {{
              isStaffLogin
                ? 'Cổng đăng nhập nhân viên'
                : authMode === 'register'
                  ? 'Tạo tài khoản khách hàng mới'
                  : 'Thực phẩm tươi ngon giao tận nơi'
            }}
          </p>
        </div>

        <div v-if="!isStaffLogin" class="mb-6 flex w-full border-b border-gray-200">
          <button
            type="button"
            :class="[
              'flex-1 border-b-2 py-3 text-center text-sm font-semibold transition-all',
              authMode === 'login'
                ? 'border-[#006c49] text-[#006c49]'
                : 'border-transparent text-gray-500 hover:text-[#006c49]',
            ]"
            @click="switchMode('login')"
          >
            Đăng nhập
          </button>
          <button
            type="button"
            :class="[
              'flex-1 border-b-2 py-3 text-center text-sm font-semibold transition-all',
              authMode === 'register'
                ? 'border-[#006c49] text-[#006c49]'
                : 'border-transparent text-gray-500 hover:text-[#006c49]',
            ]"
            @click="switchMode('register')"
          >
            Đăng ký
          </button>
        </div>

        <div
          v-if="successMessage"
          class="mb-4 flex w-full items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-[#006c49]"
        >
          <span class="material-symbols-outlined text-base">check_circle</span>
          <span>{{ successMessage }}</span>
        </div>

        <div
          v-if="authStore.authError"
          class="mb-4 flex w-full items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3.5 text-sm text-red-600"
        >
          <span class="material-symbols-outlined text-base">error</span>
          <span>{{ authStore.authError }}</span>
        </div>

        <!-- Login Form -->
        <form
          v-if="authMode === 'login'"
          class="w-full space-y-5"
          @submit.prevent="handleLogin"
        >
          <div class="space-y-2">
            <label class="ml-1 text-sm font-semibold text-gray-600">{{ accountLabel }}</label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-4 select-none text-gray-400">
                {{ accountIcon }}
              </span>
              <input
                v-model.trim="account"
                :type="accountInputType"
                required
                :placeholder="accountPlaceholder"
                class="h-12 w-full rounded-xl border border-transparent bg-gray-50 pl-12 pr-4 text-sm text-gray-800 transition-colors focus:border-[#006c49] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div class="space-y-2">
            <label class="ml-1 text-sm font-semibold text-gray-600">Mật khẩu</label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-4 select-none text-gray-400"
                >lock</span
              >
              <input
                v-model="password"
                :type="isPasswordVisible ? 'text' : 'password'"
                required
                placeholder="Nhập mật khẩu"
                class="h-12 w-full rounded-xl border border-transparent bg-gray-50 pl-12 pr-12 text-sm text-gray-800 transition-colors focus:border-[#006c49] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                class="absolute right-4 flex items-center text-gray-400 transition-colors hover:text-[#006c49]"
                @click="isPasswordVisible = !isPasswordVisible"
              >
                <span class="material-symbols-outlined select-none">{{
                  isPasswordVisible ? 'visibility_off' : 'visibility'
                }}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="authStore.isLoading"
            class="login-btn-shadow mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#006c49] text-lg font-semibold text-white transition-all hover:bg-[#00422b] active:scale-[0.98] disabled:opacity-50"
          >
            <span
              v-if="authStore.isLoading"
              class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
            ></span>
            <span v-else class="flex items-center gap-2">
              Đăng nhập
              <span class="material-symbols-outlined text-xl">arrow_forward</span>
            </span>
          </button>
        </form>

        <!-- Register Form -->
        <form v-else class="w-full space-y-4" @submit.prevent="handleRegister">
          <div class="space-y-1.5">
            <label class="ml-1 text-sm font-semibold text-gray-600">
              Số điện thoại <span class="text-red-500">*</span>
            </label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-4 select-none text-gray-400"
                >call</span
              >
              <input
                v-model.trim="registerPhone"
                type="tel"
                required
                maxlength="15"
                placeholder="Ví dụ: 0901234567"
                class="h-12 w-full rounded-xl border border-transparent bg-gray-50 pl-12 pr-4 text-sm text-gray-800 transition-colors focus:border-[#006c49] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="ml-1 text-sm font-semibold text-gray-600">Họ và tên</label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-4 select-none text-gray-400"
                >person</span
              >
              <input
                v-model.trim="registerFullName"
                type="text"
                maxlength="100"
                placeholder="Nguyễn Văn A"
                class="h-12 w-full rounded-xl border border-transparent bg-gray-50 pl-12 pr-4 text-sm text-gray-800 transition-colors focus:border-[#006c49] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="ml-1 text-sm font-semibold text-gray-600">Email (tùy chọn)</label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-4 select-none text-gray-400"
                >mail</span
              >
              <input
                v-model.trim="registerEmail"
                type="email"
                maxlength="100"
                placeholder="example@email.com"
                class="h-12 w-full rounded-xl border border-transparent bg-gray-50 pl-12 pr-4 text-sm text-gray-800 transition-colors focus:border-[#006c49] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="ml-1 text-sm font-semibold text-gray-600">
              Mật khẩu <span class="text-red-500">*</span>
            </label>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-4 select-none text-gray-400"
                >lock</span
              >
              <input
                v-model="registerPassword"
                :type="isPasswordVisible ? 'text' : 'password'"
                required
                minlength="6"
                maxlength="100"
                placeholder="Tối thiểu 6 ký tự"
                class="h-12 w-full rounded-xl border border-transparent bg-gray-50 pl-12 pr-12 text-sm text-gray-800 transition-colors focus:border-[#006c49] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                class="absolute right-4 flex items-center text-gray-400 transition-colors hover:text-[#006c49]"
                @click="isPasswordVisible = !isPasswordVisible"
              >
                <span class="material-symbols-outlined select-none">{{
                  isPasswordVisible ? 'visibility_off' : 'visibility'
                }}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="authStore.isLoading"
            class="login-btn-shadow mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#006c49] text-lg font-semibold text-white transition-all hover:bg-[#00422b] active:scale-[0.98] disabled:opacity-50"
          >
            <span
              v-if="authStore.isLoading"
              class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
            ></span>
            <span v-else>Tạo tài khoản</span>
          </button>
        </form>

        <div class="mt-6 w-full text-center">
          <p v-if="!isStaffLogin && authMode === 'login'" class="text-sm text-gray-500">
            Chưa có tài khoản?
            <button
              type="button"
              class="ml-1 text-sm font-semibold text-[#006c49] underline-offset-4 hover:underline"
              @click="switchMode('register')"
            >
              Đăng ký ngay
            </button>
          </p>
          <p v-else-if="!isStaffLogin" class="text-sm text-gray-500">
            Đã có tài khoản?
            <button
              type="button"
              class="ml-1 text-sm font-semibold text-[#006c49] underline-offset-4 hover:underline"
              @click="switchMode('login')"
            >
              Đăng nhập
            </button>
          </p>
          <p v-else class="text-sm font-semibold text-[#006c49]">Staff Portal</p>
        </div>

        <div class="mt-8 w-full border-t border-gray-100 pt-6 text-center">
          <p class="text-xs text-gray-400">© {{ currentYear }} VNC Mart. Freshness & Efficiency.</p>
        </div>
      </div>

      <div
        class="pointer-events-none mt-6 flex select-none justify-center gap-6 text-gray-400 opacity-20 grayscale"
      >
        <span class="material-symbols-outlined text-[32px]">grocery</span>
        <span class="material-symbols-outlined text-[32px]">egg</span>
        <span class="material-symbols-outlined text-[32px]">nutrition</span>
        <span class="material-symbols-outlined text-[32px]">local_shipping</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const currentYear = new Date().getFullYear();
const authMode = ref<'login' | 'register'>('login');
const successMessage = ref<string | null>(null);

const account = ref('');
const password = ref('');
const isPasswordVisible = ref(false);

const registerPhone = ref('');
const registerFullName = ref('');
const registerEmail = ref('');
const registerPassword = ref('');

const isStaffLogin = computed(() => route.name === 'AdminLogin');
const accountLabel = computed(() => (isStaffLogin.value ? 'Email nhân viên' : 'Số điện thoại'));
const accountIcon = computed(() => (isStaffLogin.value ? 'mail' : 'call'));
const accountInputType = computed(() => (isStaffLogin.value ? 'email' : 'tel'));
const accountPlaceholder = computed(() =>
  isStaffLogin.value ? 'Nhập email nhân viên' : 'Nhập số điện thoại',
);

function switchMode(mode: 'login' | 'register') {
  if (isStaffLogin.value) return;
  authMode.value = mode;
  authStore.setAuthError(null);
  successMessage.value = null;
}

async function handleLogin() {
  successMessage.value = null;

  try {
    if (isStaffLogin.value) {
      await authStore.loginStaff(account.value, password.value);
    } else {
      await authStore.loginCustomer(account.value, password.value);
    }

    const redirectTo =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : null;

    if (redirectTo) {
      router.push(redirectTo);
    } else if (authStore.isAdmin) {
      router.push({ name: 'AdminDashboard' });
    } else {
      router.push({ name: 'Home' });
    }
  } catch {
    // Error is already displayed via authStore.authError
  }
}

async function handleRegister() {
  successMessage.value = null;

  try {
    await authStore.registerCustomer({
      phoneNumber: registerPhone.value,
      password: registerPassword.value,
      fullName: registerFullName.value || null,
      email: registerEmail.value || null,
    });

    account.value = registerPhone.value;
    password.value = '';
    registerPassword.value = '';
    authMode.value = 'login';
    successMessage.value = 'Đăng ký thành công! Vui lòng đăng nhập bằng số điện thoại vừa tạo.';
  } catch {
    // Error is already displayed via authStore.authError
  }
}

watch(isStaffLogin, (staff) => {
  if (staff) {
    authMode.value = 'login';
  }
  authStore.setAuthError(null);
  successMessage.value = null;
});
</script>

<style scoped>
.auth-card {
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.02);
}
.login-btn-shadow {
  box-shadow: 0px 10px 30px rgba(0, 108, 73, 0.15);
}
.auth-page h1 {
  font-size: 32px;
  font-weight: 700;
}
.auth-page .logo-container p {
  font-size: 16px;
  font-weight: 400;
}
.auth-page label {
  font-size: 14px;
  font-weight: 500;
}
</style>
