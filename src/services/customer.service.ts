import apiClient from './api';
import type {
  AddToCartRequest,
  ApiResponse,
  CartDto,
  CategoryDto,
  CreateOrderDto,
  CreateSupportTicketRequest,
  GetProductsRequest,
  HomeCategoryProductsDto,
  PagedResult,
  ProductDetailDto,
  ProductDto,
  QrPaymentResultDto,
  SupportTicketDetailDto,
} from '@/types/api';

function unwrapData<T>(response: { data: ApiResponse<T> }): T {
  return response.data.data;
}

export const homeService = {
  async getCategoryProducts(): Promise<HomeCategoryProductsDto[]> {
    const response = await apiClient.get<ApiResponse<HomeCategoryProductsDto[]>>(
      '/home/category-products',
    );
    return unwrapData(response);
  },
};

export const categoryService = {
  async getAll(): Promise<CategoryDto[]> {
    const response = await apiClient.get<ApiResponse<CategoryDto[]>>('/category');
    return unwrapData(response);
  },

  async getById(id: number): Promise<CategoryDto> {
    const response = await apiClient.get<ApiResponse<CategoryDto>>(`/category/${id}`);
    return unwrapData(response);
  },
};

export const productService = {
  async getList(params?: Partial<GetProductsRequest>): Promise<PagedResult<ProductDto>> {
    const response = await apiClient.get<ApiResponse<PagedResult<ProductDto>>>('/product', {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 12,
        ...(params?.searchTerm ? { searchTerm: params.searchTerm } : {}),
        ...(params?.categoryId !== undefined ? { categoryId: params.categoryId } : {}),
      },
    });
    return unwrapData(response);
  },

  async getById(id: number): Promise<ProductDetailDto> {
    const response = await apiClient.get<ApiResponse<ProductDetailDto>>(`/product/${id}`);
    return unwrapData(response);
  },
};

export const cartService = {
  async getCart(): Promise<CartDto> {
    const response = await apiClient.get<ApiResponse<CartDto>>('/cart');
    return unwrapData(response);
  },

  async addToCart(payload: AddToCartRequest): Promise<CartDto> {
    const response = await apiClient.post<ApiResponse<CartDto>>('/cart/add', payload);
    return unwrapData(response);
  },

  async updateItemQuantity(productId: number, quantity: number): Promise<CartDto> {
    const response = await apiClient.put<ApiResponse<CartDto>>(`/cart/items/${productId}`, null, {
      params: { quantity },
    });
    return unwrapData(response);
  },

  async removeItem(productId: number): Promise<CartDto> {
    const response = await apiClient.delete<ApiResponse<CartDto>>(`/cart/items/${productId}`);
    return unwrapData(response);
  },
};

export const orderService = {
  async checkout(payload: CreateOrderDto): Promise<string> {
    const response = await apiClient.post<ApiResponse<string>>('/order/checkout', payload);
    return unwrapData(response);
  },

  async getQrPayment(orderCode: string): Promise<QrPaymentResultDto> {
    const response = await apiClient.get<ApiResponse<QrPaymentResultDto>>(
      `/order/${encodeURIComponent(orderCode)}/qr-payment`,
    );
    return unwrapData(response);
  },
};

export const supportService = {
  async createTicket(payload: CreateSupportTicketRequest): Promise<SupportTicketDetailDto> {
    const response = await apiClient.post<ApiResponse<SupportTicketDetailDto>>('/support', payload);
    return unwrapData(response);
  },
};
