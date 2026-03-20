import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    id: string;
    inStock: boolean;
    name: string;
    quantity: bigint;
    category: string;
    price: number;
    photoId?: string;
}
export type Time = bigint;
export interface DailyStats {
    date: string;
    totalSales: bigint;
    totalEarnings: number;
}
export interface PaymentBreakdown {
    totalOfflineAmount: number;
    totalOnlineAmount: number;
}
export interface MonthlyStats {
    month: string;
    totalSales: bigint;
    totalEarnings: number;
}
export interface YearlyStats {
    year: string;
    totalSales: bigint;
    totalEarnings: number;
}
export interface Sale {
    id: string;
    productId: string;
    productName: string;
    totalAmount: number;
    timestamp: Time;
    quantitySold: bigint;
    onlinePayment: boolean;
    unitPrice: number;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(id: string, name: string, category: string, price: number, quantity: bigint, photoId: string | null): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteProduct(id: string): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getAllSales(): Promise<Array<Sale>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDailyStats(year: bigint, month: bigint, day: bigint): Promise<DailyStats>;
    getMonthlyStats(year: bigint, month: bigint): Promise<MonthlyStats>;
    getPaymentBreakdown(): Promise<PaymentBreakdown>;
    getProduct(id: string): Promise<Product>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getYearlyStats(year: bigint): Promise<YearlyStats>;
    isCallerAdmin(): Promise<boolean>;
    recordSale(id: string, productId: string, productName: string, quantitySold: bigint, unitPrice: number, totalAmount: number, onlinePayment: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateProduct(id: string, name: string, category: string, price: number, quantity: bigint, photoId: string | null): Promise<void>;
}
