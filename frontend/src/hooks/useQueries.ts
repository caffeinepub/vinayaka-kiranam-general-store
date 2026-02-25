import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Product, UserProfile, Order, OrderStatus, DeliveryPartner, Admin } from '../backend';

// ── User Profile ──────────────────────────────────────────────────────────────
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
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
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ── Products (Public) ─────────────────────────────────────────────────────────
export function useGetProducts() {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetProduct(id: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Order | null>({
    queryKey: ['order', id],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrder(id);
    },
    enabled: !!actor && !isFetching && !!id,
    refetchInterval: 10_000,
  });
}

// ── Products (Admin Management) ───────────────────────────────────────────────
export function useGetAllProductsForManagement() {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['adminProducts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProductsForManagement();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddNewProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      name: string;
      categories: string[];
      priceAmount: bigint;
      priceCurrency: string;
      imageURL: string;
      available: boolean;
      weight: number;
      weightUnit: string;
      stockQuantity: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addNewProduct(
        params.name,
        params.categories,
        params.priceAmount,
        params.priceCurrency,
        params.imageURL,
        params.available,
        params.weight,
        params.weightUnit,
        params.stockQuantity,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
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
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProduct(
        params.id,
        params.name,
        params.categories,
        params.priceAmount,
        params.priceCurrency,
        params.imageURL,
        params.available,
        params.weight,
        params.weightUnit,
        params.stockQuantity,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    },
  });
}

export function useToggleProductAvailability() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, available }: { productId: string; available: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.toggleProductAvailability(productId, available);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    },
  });
}

export function useUpdateProductStock() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, stockQuantity }: { productId: string; stockQuantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProductStock(productId, stockQuantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    },
  });
}

// ── Orders ────────────────────────────────────────────────────────────────────
export function useGetMyOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['myOrders'],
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
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !isFetching && !!orderId,
    refetchInterval: 10_000,
  });
}

export function useGetAllOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['allOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10_000,
  });
}

export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ deliveryPartnerId, amount }: { deliveryPartnerId: string; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createOrder(deliveryPartnerId, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateOrderStatus(orderId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
    },
  });
}

// ── Delivery Partners ─────────────────────────────────────────────────────────
export function useGetDeliveryPartners() {
  const { actor, isFetching } = useActor();

  return useQuery<DeliveryPartner[]>({
    queryKey: ['deliveryPartners'],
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
    mutationFn: async ({ name, mobileNumber }: { name: string; mobileNumber: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addDeliveryPartner(name, mobileNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveryPartners'] });
    },
  });
}

export function useSetDeliveryPartnerAvailability() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, available }: { id: string; available: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setDeliveryPartnerAvailability(id, available);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveryPartners'] });
    },
  });
}

// ── Admin Management ──────────────────────────────────────────────────────────
export function useGetAdmins() {
  const { actor, isFetching } = useActor();

  return useQuery<Admin[] | null>({
    queryKey: ['admins'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAdmins();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, email }: { name: string; email: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addAdmin(name, email);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
  });
}

export function useRemoveAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeAdmin(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
  });
}

// ── Price Filter Range ────────────────────────────────────────────────────────
export function useGetPriceFilterRange() {
  const { actor, isFetching } = useActor();

  return useQuery<[bigint, bigint]>({
    queryKey: ['priceFilterRange'],
    queryFn: async () => {
      if (!actor) return [BigInt(0), BigInt(0)];
      return actor.getPriceFilterRange();
    },
    enabled: !!actor && !isFetching,
  });
}
