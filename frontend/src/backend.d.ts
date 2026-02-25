import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Price {
    currency: string;
    amount: bigint;
}
export type Time = bigint;
export interface Admin {
    id: bigint;
    name: string;
    createdAt: Time;
    email: string;
}
export interface DeliveryPartner {
    id: string;
    name: string;
    mobileNumber: string;
    available: boolean;
}
export interface Order {
    id: string;
    status: OrderStatus;
    totalAmount: Price;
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
    addAdmin(name: string, email: string): Promise<void>;
    addDeliveryPartner(name: string, mobileNumber: string): Promise<string>;
    addNewProduct(name: string, categories: Array<string>, priceAmount: bigint, priceCurrency: string, imageURL: string, available: boolean, weight: number, weightUnit: string, stockQuantity: bigint): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrder(deliveryPartnerId: string, amount: bigint): Promise<string>;
    deleteProduct(id: string): Promise<void>;
    getAdmins(): Promise<Array<Admin> | null>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProductsForManagement(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDeliveryPartners(): Promise<Array<DeliveryPartner>>;
    getMyOrders(): Promise<Array<Order>>;
    getOrder(orderId: string): Promise<Order | null>;
    getPriceFilterRange(): Promise<[bigint, bigint]>;
    getProduct(id: string): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isAdmin(email: string): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    removeAdmin(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setDeliveryPartnerAvailability(id: string, available: boolean): Promise<void>;
    toggleProductAvailability(productId: string, available: boolean): Promise<void>;
    updateOrderStatus(orderId: string, status: OrderStatus): Promise<void>;
    updateProduct(id: string, name: string, categories: Array<string>, priceAmount: bigint, priceCurrency: string, imageURL: string, available: boolean, weight: number, weightUnit: string, stockQuantity: bigint): Promise<void>;
    updateProductStock(productId: string, stockQuantity: bigint): Promise<void>;
}
