export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  costPrice: number;
  quantity: number;
  minStock: number;
  unit: string;
  supplier: string;
  sku: string;
  location: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  productCount?: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: "entry" | "exit";
  quantity: number;
  reason: string;
  date: string;
  reference: string;
  note: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  productImage: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  total: number;
  tvaRate: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  client: Client;
  items: InvoiceItem[];
  subtotal: number;
  tvaAmount: number;
  discount: number;
  discountType: "percent" | "fixed";
  total: number;
  status: "paid" | "pending" | "cancelled";
  paymentMethod: "cash" | "card" | "transfer" | "check";
  date: string;
  dueDate: string;
  notes: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalStockValue: number;
  totalCostValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalMovements: number;
  totalEntries: number;
  totalExits: number;
  categoriesCount: number;
}

export type ModalMode = "create" | "edit" | "view";
