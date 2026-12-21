export const PRODUCT_PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23ecfdf5'/%3E%3Cpath d='M160 225c22-45 64-72 95-72-12 36-38 78-82 94-7 2-17-7-13-22Z' fill='%23006c49' fill-opacity='.25'/%3E%3Ctext x='200' y='285' text-anchor='middle' font-family='Arial,sans-serif' font-size='18' fill='%23006c49' fill-opacity='.65'%3EVNC Mart%3C/text%3E%3C/svg%3E";

export function resolveProductImage(url?: string | null): string {
  if (!url || !url.trim()) {
    return PRODUCT_PLACEHOLDER_IMAGE;
  }
  return url;
}

export function onProductImageError(event: Event): void {
  const img = event.target as HTMLImageElement | null;
  if (img && img.src !== PRODUCT_PLACEHOLDER_IMAGE) {
    img.src = PRODUCT_PLACEHOLDER_IMAGE;
  }
}

export function formatVnd(value: number): string {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
    .format(value)
    .replace('₫', 'đ');
}

export function calculateDiscountPercent(price: number, originalPrice?: number | null): number {
  if (!originalPrice || originalPrice <= price) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
