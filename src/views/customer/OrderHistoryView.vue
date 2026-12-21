<template>
  <div class="mx-auto max-w-4xl px-4 py-12 sm:px-8">
    <div
      class="rounded-2xl border border-amber-200 bg-white p-10 text-center shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
    >
      <div
        class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600"
      >
        <span class="material-symbols-outlined text-4xl">receipt_long</span>
      </div>
      <h1 class="text-2xl font-bold text-gray-900">Lịch sử đơn hàng</h1>
      <p class="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-600">
        Backend hiện chưa cung cấp API tra cứu lịch sử hoặc chi tiết đơn hàng của khách hàng. Vui
        lòng giữ lại mã đơn hàng sau khi đặt hoặc gửi yêu cầu hỗ trợ nếu cần kiểm tra trạng thái đơn.
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <RouterLink
          :to="{ name: 'Support' }"
          class="rounded-xl bg-[#006c49] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#00563a]"
        >
          Liên hệ hỗ trợ
        </RouterLink>
        <RouterLink
          :to="{ name: 'Products' }"
          class="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-700 transition hover:border-[#006c49]"
        >
          Tiếp tục mua sắm
        </RouterLink>
      </div>
    </div>
  </div>
</template>
