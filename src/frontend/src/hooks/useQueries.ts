import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { Product, Order, UserProfile, OrderStatus, DeliveryPartner } from "../backend";

// ── Products ──────────────────────────────────────────────────────────

export function useProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

// Alias for backward compatibility
export const useGetProducts = useProducts;

export function useAvailableProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["availableProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProductsByCategory(category: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["productsByCategory", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProductsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useAllProductsForManagement() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["allProductsManagement"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProductsForManagement();
    },
    enabled: !!actor && !isFetching,
  });
}

// Alias for backward compatibility
export const useGetAllProductsForManagement = useAllProductsForManagement;

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (product: {
      name: string;
      categories: string[];
      priceAmount: bigint;
      priceCurrency: string;
      imageURL: string;
      available: boolean;
      weight: number;
      weightUnit: string;
      stockQuantity: bigint;
      notes: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addNewProduct(
        product.name,
        product.categories,
        product.priceAmount,
        product.priceCurrency,
        product.imageURL,
        product.available,
        product.weight,
        product.weightUnit,
        product.stockQuantity,
        product.notes
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["allProductsManagement"] });
    },
  });
}

// Alias for backward compatibility
export const useAddNewProduct = useAddProduct;

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (product: {
      id: string;
      name: string;
      categories: string[];
      priceAmount: bigint;
      priceCurrency: string;
      imageURL: string;
      available: boolean;
      weight: number;
      weightUnit: string;
      stockQuantity: bigint;
      notes: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateProduct(
        product.id,
        product.name,
        product.categories,
        product.priceAmount,
        product.priceCurrency,
        product.imageURL,
        product.available,
        product.weight,
        product.weightUnit,
        product.stockQuantity,
        product.notes
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["allProductsManagement"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["allProductsManagement"] });
    },
  });
}

export function useUpdateProductStock() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      stockQuantity,
    }: {
      productId: string;
      stockQuantity: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateProductStock(productId, stockQuantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["allProductsManagement"] });
    },
  });
}

export function useToggleProductAvailability() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      available,
    }: {
      productId: string;
      available: boolean;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.toggleProductAvailability(productId, available);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["allProductsManagement"] });
    },
  });
}

// ── Orders ────────────────────────────────────────────────────────────

export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      deliveryPartnerId,
      amount,
    }: {
      deliveryPartnerId: string;
      amount: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createOrder(deliveryPartnerId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["myOrders"] });
    },
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      deliveryPartnerId,
      amount,
    }: {
      deliveryPartnerId: string;
      amount: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.placeOrder(deliveryPartnerId, amount);
    },
    onSuccess: () => {
      // Invalidate all order-related queries so store manager and delivery partner see new orders immediately
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["myOrders"] });
      queryClient.invalidateQueries({ queryKey: ["customerOrderHistory"] });
      queryClient.invalidateQueries({ queryKey: ["ordersForPartner"] });
    },
  });
}

export function useGetAllOrders() {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000, // Poll every 10s so new orders appear automatically
  });
}

export function useGetMyOrders() {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["myOrders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetOrder(orderId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Order | null>({
    queryKey: ["order", orderId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !isFetching && !!orderId,
  });
}

export function useGetCustomerOrderHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["customerOrderHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCustomerOrderHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: OrderStatus;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateOrderStatus(orderId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// ── User Profile ──────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ── Delivery Partners ─────────────────────────────────────────────────

export function useGetDeliveryPartners() {
  const { actor, isFetching } = useActor();
  return useQuery<DeliveryPartner[]>({
    queryKey: ["deliveryPartners"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDeliveryPartners();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddDeliveryPartner() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      mobileNumber,
    }: {
      name: string;
      mobileNumber: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addDeliveryPartner(name, mobileNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliveryPartners"] });
    },
  });
}

export function useGetOrdersForDeliveryPartner(partnerId: string | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<Order[]>({
    queryKey: ["ordersForPartner", partnerId],
    queryFn: async () => {
      if (!actor) return [];
      // If partnerId is available, filter by partner; otherwise show all orders
      const allOrders = await actor.getAllOrders();
      if (partnerId) {
        return allOrders.filter((o) => o.deliveryPartnerId === partnerId);
      }
      // Show all non-delivered orders so delivery partners can pick them up
      return allOrders;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000, // Poll every 15s for new orders
  });
}

export function useGetEarningsForDeliveryPartner(partnerId: string | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["earningsForPartner", partnerId],
    queryFn: async () => {
      if (!actor || !partnerId) return BigInt(0);
      return actor.getEarningsForDeliveryPartner(partnerId);
    },
    enabled: !!actor && !isFetching && !!partnerId,
  });
}

export function useUpdateDeliveryStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      orderId,
      newStatus,
    }: {
      orderId: string;
      newStatus: OrderStatus;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateDeliveryStatus(orderId, newStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["ordersForPartner"] });
    },
  });
}

export function useGetPriceFilterRange() {
  const { actor, isFetching } = useActor();
  return useQuery<[bigint, bigint]>({
    queryKey: ["priceFilterRange"],
    queryFn: async () => {
      if (!actor) return [BigInt(0), BigInt(1000)];
      return actor.getPriceFilterRange();
    },
    enabled: !!actor && !isFetching,
  });
}
