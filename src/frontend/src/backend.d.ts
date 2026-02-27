import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DeliveryPartner {
    id: string;
    name: string;
    mobileNumber: string;
    available: boolean;
    earnings: bigint;
}
export interface Order {
    id: string;
    status: OrderStatus;
    totalAmount: {
        currency: string;
        amount: bigint;
    };
    customerId: Principal;
    deliveryPartnerId: string;
}
export interface UserProfile {
    name: string;
    role: string;
    savedAddresses: Array<string>;
    mobileNumber: string;
}
export interface Product {
    id: string;
    categories: Array<string>;
    weight: number;
    stockQuantity: bigint;
    priceAmount: bigint;
    name: string;
    weightUnit: string;
    available: boolean;
    imageUrl: string;
    notes: string;
    priceCurrency: string;
}
export enum OrderStatus {
    pending = "pending",
    outForDelivery = "outForDelivery",
    pickedUp = "pickedUp",
    delivered = "delivered",
    accepted = "accepted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDeliveryPartner(name: string, mobileNumber: string): Promise<string>;
    addNewProduct(name: string, categories: Array<string>, priceAmount: bigint, priceCurrency: string, imageURL: string, available: boolean, weight: number, weightUnit: string, stockQuantity: bigint, notes: string): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrder(deliveryPartnerId: string, amount: bigint): Promise<string>;
    deleteProduct(id: string): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProductsForManagement(): Promise<Array<Product>>;
    getAvailableProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCustomerOrderHistory(): Promise<Array<Order>>;
    getDeliveryPartners(): Promise<Array<DeliveryPartner>>;
    getEarningsForDeliveryPartner(deliveryPartnerId: string): Promise<bigint>;
    getMyOrders(): Promise<Array<Order>>;
    getOrder(orderId: string): Promise<Order | null>;
    getOrderStatus(orderId: string): Promise<OrderStatus | null>;
    getOrdersForDeliveryPartner(deliveryPartnerId: string): Promise<Array<Order>>;
    getPriceFilterRange(): Promise<[bigint, bigint]>;
    getProduct(id: string): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getProductsByCategory(category: string): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(deliveryPartnerId: string, amount: bigint): Promise<string>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setDeliveryPartnerAvailability(id: string, available: boolean): Promise<void>;
    toggleProductAvailability(productId: string, available: boolean): Promise<void>;
    updateDeliveryStatus(orderId: string, newStatus: OrderStatus): Promise<void>;
    updateOrderStatus(orderId: string, status: OrderStatus): Promise<void>;
    updateProduct(id: string, name: string, categories: Array<string>, priceAmount: bigint, priceCurrency: string, imageURL: string, available: boolean, weight: number, weightUnit: string, stockQuantity: bigint, notes: string): Promise<void>;
    updateProductStock(productId: string, stockQuantity: bigint): Promise<void>;
}
