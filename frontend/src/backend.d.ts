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
    /**
     * / Add a delivery partner. Admin only.
     */
    addDeliveryPartner(name: string, mobileNumber: string): Promise<string>;
    /**
     * / Add a new product to the catalog. Admin only.
     */
    addNewProduct(name: string, categories: Array<string>, priceAmount: bigint, priceCurrency: string, imageURL: string, available: boolean, weight: number, weightUnit: string): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    /**
     * / Create a new order. Requires a logged-in user (#user role).
     * / The customerId is derived from the caller's principal to prevent spoofing.
     */
    createOrder(deliveryPartnerId: string, amount: bigint): Promise<string>;
    /**
     * / Delete a product from the catalog. Admin only.
     */
    deleteProduct(id: string): Promise<void>;
    /**
     * / Get all orders. Admin only.
     */
    getAllOrders(): Promise<Array<Order>>;
    /**
     * / Get the calling user's own profile. Requires at least #user role.
     */
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    /**
     * / List all delivery partners. Admin only.
     */
    getDeliveryPartners(): Promise<Array<DeliveryPartner>>;
    /**
     * / Get all orders for the calling user. Requires #user role.
     */
    getMyOrders(): Promise<Array<Order>>;
    /**
     * / Get a specific order. Users can only view their own orders; admins can view any.
     */
    getOrder(orderId: string): Promise<Order | null>;
    /**
     * / Get the min/max price range across all products. Public — no authentication required.
     */
    getPriceFilterRange(): Promise<[bigint, bigint]>;
    /**
     * / Get a single product by ID. Public — no authentication required.
     */
    getProduct(id: string): Promise<Product | null>;
    /**
     * / Browse the product catalog. Public — no authentication required.
     */
    getProducts(): Promise<Array<Product>>;
    /**
     * / Get another user's profile. Admins can view any profile; users can only view their own.
     */
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    /**
     * / Save or update the calling user's profile. Requires at least #user role.
     */
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    /**
     * / Toggle a delivery partner's availability. Admin only.
     */
    setDeliveryPartnerAvailability(id: string, available: boolean): Promise<void>;
    /**
     * / Update an order's status. Admin only.
     */
    updateOrderStatus(orderId: string, status: OrderStatus): Promise<void>;
    /**
     * / Update an existing product. Admin only.
     */
    updateProduct(id: string, name: string, categories: Array<string>, priceAmount: bigint, priceCurrency: string, imageURL: string, available: boolean, weight: number, weightUnit: string): Promise<void>;
}
