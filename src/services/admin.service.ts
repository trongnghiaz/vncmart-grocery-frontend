import apiClient, { ApiError } from './api';
import type {
  AdminCustomerDetailDto,
  AdminCustomerDto,
  AdminOrderDetailDto,
  AdminOrderDto,
  AdminStaffDto,
  ApiResponse,
  CategoryDto,
  CreateCategoryRequest,
  CreateProductRequest,
  DashboardRecentOrdersRequest,
  DashboardRevenueRequest,
  DashboardSummaryDto,
  DashboardSummaryRequest,
  DashboardTopProductsRequest,
  ExcelImportResultDto,
  GetAdminCustomersRequest,
  GetAdminOrdersRequest,
  GetProductsRequest,
  OrderStatusValue,
  PagedResult,
  PaymentStatusValue,
  ProductDetailDto,
  ProductDto,
  RecentOrderDto,
  RevenueChartDto,
  TopProductDto,
  UpdateCategoryRequest,
  UpdateProductRequest,
} from '@/types/api';

function unwrapData<T>(response: { data: ApiResponse<T> }): T {
  return response.data.data;
}

export const adminDashboardService = {
  async getSummary(params?: DashboardSummaryRequest): Promise<DashboardSummaryDto> {
    const response = await apiClient.get<ApiResponse<DashboardSummaryDto>>('/admin/dashboard/summary', {
      params,
    });
    return unwrapData(response);
  },

  async getRevenue(params?: DashboardRevenueRequest): Promise<RevenueChartDto[]> {
    const response = await apiClient.get<ApiResponse<RevenueChartDto[]>>('/admin/dashboard/revenue', {
      params,
    });
    return unwrapData(response);
  },

  async getTopProducts(params?: DashboardTopProductsRequest): Promise<TopProductDto[]> {
    const response = await apiClient.get<ApiResponse<TopProductDto[]>>('/admin/dashboard/top-products', {
      params,
    });
    return unwrapData(response);
  },

  async getRecentOrders(params?: DashboardRecentOrdersRequest): Promise<RecentOrderDto[]> {
    const response = await apiClient.get<ApiResponse<RecentOrderDto[]>>('/admin/dashboard/recent-orders', {
      params,
    });
    return unwrapData(response);
  },
};

export const adminCategoryService = {
  async getAll(): Promise<CategoryDto[]> {
    const response = await apiClient.get<ApiResponse<CategoryDto[]>>('/admin/categories');
    return unwrapData(response);
  },

  async getById(id: number): Promise<CategoryDto> {
    const response = await apiClient.get<ApiResponse<CategoryDto>>(`/admin/categories/${id}`);
    return unwrapData(response);
  },

  async create(payload: CreateCategoryRequest): Promise<CategoryDto> {
    const response = await apiClient.post<ApiResponse<CategoryDto>>('/admin/categories', payload);
    return unwrapData(response);
  },

  async update(id: number, payload: UpdateCategoryRequest): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/categories/${id}`, payload);
    return unwrapData(response);
  },

  async remove(id: number): Promise<boolean> {
    const response = await apiClient.delete<ApiResponse<boolean>>(`/admin/categories/${id}`);
    return unwrapData(response);
  },
};

export const adminProductService = {
  async getList(params?: Partial<GetProductsRequest>): Promise<PagedResult<ProductDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ProductDto>>>('/admin/products', {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        ...(params?.searchTerm ? { searchTerm: params.searchTerm } : {}),
      },
    });
    return unwrapData(response);
  },

  async getById(id: number): Promise<ProductDetailDto> {
    const response = await apiClient.get<ApiResponse<ProductDetailDto>>(`/admin/products/${id}`);
    return unwrapData(response);
  },

  async create(payload: CreateProductRequest): Promise<ProductDetailDto> {
    const response = await apiClient.post<ApiResponse<ProductDetailDto>>('/admin/products', payload);
    return unwrapData(response);
  },

  async update(id: number, payload: UpdateProductRequest): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/products/${id}`, payload);
    return unwrapData(response);
  },

  async remove(id: number): Promise<boolean> {
    const response = await apiClient.delete<ApiResponse<boolean>>(`/admin/products/${id}`);
    return unwrapData(response);
  },

  async downloadImportTemplate(): Promise<Blob> {
    const response = await apiClient.get<Blob>('/admin/products/import-template', {
      responseType: 'blob',
    });
    return response.data;
  },

  async importExcel(file: File, allOrNothing = true): Promise<ExcelImportResultDto> {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await apiClient.post<ApiResponse<ExcelImportResultDto>>(
        '/admin/products/import',
        formData,
        {
          params: { allOrNothing },
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 60000,
        }
      );
      return unwrapData(response);
    } catch (error) {
      if (error instanceof ApiError && error.responseData && typeof error.responseData === 'object') {
        const apiPayload = error.responseData as Partial<ApiResponse<ExcelImportResultDto>>;
        if (apiPayload.data && typeof apiPayload.data === 'object' && 'totalRows' in apiPayload.data) {
          return apiPayload.data;
        }
      }
      throw error;
    }
  },
};

export const adminOrderService = {
  async getList(params?: Partial<GetAdminOrdersRequest>): Promise<PagedResult<AdminOrderDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<AdminOrderDto>>>('/admin/orders', {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        ...(params?.searchTerm ? { searchTerm: params.searchTerm } : {}),
        ...(params?.orderStatusValue !== undefined ? { orderStatusValue: params.orderStatusValue } : {}),
        ...(params?.paymentStatusValue !== undefined ? { paymentStatusValue: params.paymentStatusValue } : {}),
        ...(params?.fromDate ? { fromDate: params.fromDate } : {}),
        ...(params?.toDate ? { toDate: params.toDate } : {}),
      },
    });
    return unwrapData(response);
  },

  async getById(id: number): Promise<AdminOrderDetailDto> {
    const response = await apiClient.get<ApiResponse<AdminOrderDetailDto>>(`/admin/orders/${id}`);
    return unwrapData(response);
  },

  async updateStatus(id: number, statusValue: OrderStatusValue): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/orders/${id}/status`, null, {
      params: { statusValue },
    });
    return unwrapData(response);
  },

  async updatePaymentStatus(id: number, paymentStatusValue: PaymentStatusValue): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/orders/${id}/payment-status`, null, {
      params: { paymentStatusValue },
    });
    return unwrapData(response);
  },
};

export const adminCustomerService = {
  async getList(params?: Partial<GetAdminCustomersRequest>): Promise<PagedResult<AdminCustomerDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<AdminCustomerDto>>>('/admin/customers', {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        ...(params?.searchTerm ? { searchTerm: params.searchTerm } : {}),
        ...(params?.isActive !== undefined ? { isActive: params.isActive } : {}),
      },
    });
    return unwrapData(response);
  },

  async getById(id: number): Promise<AdminCustomerDetailDto> {
    const response = await apiClient.get<ApiResponse<AdminCustomerDetailDto>>(`/admin/customers/${id}`);
    return unwrapData(response);
  },

  async lock(id: number): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/customers/${id}/lock`);
    return unwrapData(response);
  },

  async unlock(id: number): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/customers/${id}/unlock`);
    return unwrapData(response);
  },
};

export const adminStaffService = {
  // async getAll(): Promise<AdminStaffDto[]> {
  //   const response = await apiClient.get<ApiResponse<AdminStaffDto[]>>('/admin/staffs');
  //   return unwrapData(response);
  // },
  async getAll(): Promise<AdminStaffDto[]> {
    const response = await apiClient.get<ApiResponse<PagedResult<AdminStaffDto>>>('/admin/staffs');
    return unwrapData(response).items;
  },

  async getById(id: number): Promise<AdminStaffDto> {
    const response = await apiClient.get<ApiResponse<AdminStaffDto>>(`/admin/staffs/${id}`);
    return unwrapData(response);
  },

  async lock(id: number): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/staffs/${id}/lock`);
    return unwrapData(response);
  },

  async unlock(id: number): Promise<boolean> {
    const response = await apiClient.put<ApiResponse<boolean>>(`/admin/staffs/${id}/unlock`);
    return unwrapData(response);
  },
};
