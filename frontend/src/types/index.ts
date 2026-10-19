export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title?: string;
  message: string;
}

export interface CartItemOption {
  groupName: string;
  optionName: string;
  extraPrice: number;
}

export interface CartItem {
  id: string;
  foodId: number;
  slug: string;
  nameBn: string;
  priceBdt: number;
  quantity: number;
  selectedOptions: CartItemOption[];
  imageUrl?: string;
}
