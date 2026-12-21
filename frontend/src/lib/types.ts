// docs/API.md dagi obyektlar. O'zgartirishdan oldin guruhda kelishing!

export type Role = "buyer" | "seller" | "admin";

export interface User {
  id: number;
  name: string;
  phone: string;
  role: Role;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number; // so'm, butun son
  stock: number;
  image: string;
  category: { id: number; name: string };
  seller: { id: number; name: string };
  createdAt: string;
}

export type OrderStatus = "new" | "shipping" | "delivered" | "cancelled";

export interface OrderItem {
  productId: number;
  title: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  customerName: string;
  phone: string;
  address: string;
  total: number;
  items: OrderItem[];
  createdAt: string;
}
