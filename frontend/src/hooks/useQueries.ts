import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Product, Order, OrderStatus, DeliveryPartner } from '../backend';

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

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30_000,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['callerUserRole'],
    queryFn: async () => {
      if (!actor) return 'guest';
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30_000,
  });
}

// ── Products ──────────────────────────────────────────────────────────────────

export function useGetProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 60_000,
  });
}

export function useGetPriceFilterRange() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<[bigint, bigint]>({
    queryKey: ['priceFilterRange'],
    queryFn: async () => {
      if (!actor) return [BigInt(0), BigInt(1000)];
      return actor.getPriceFilterRange();
    },
    enabled: !!actor && !actorFetching,
    staleTime: 60_000,
  });
}

export function useAddProduct() {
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
        params.weightUnit
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['priceFilterRange'] });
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
        params.weightUnit
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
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
    },
  });
}

// ── Orders ────────────────────────────────────────────────────────────────────

export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { deliveryPartnerId: string; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createOrder(params.deliveryPartnerId, params.amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
    },
  });
}

export function useGetMyOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['myOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyOrders();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 15_000,
  });
}

export function useGetOrder(orderId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order | null>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !actorFetching && !!orderId,
    refetchInterval: 10_000,
  });
}

export function useGetAllOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['allOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 15_000,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { orderId: string; status: OrderStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateOrderStatus(params.orderId, params.status);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      queryClient.invalidateQueries({ queryKey: ['order', variables.orderId] });
    },
  });
}

// ── Delivery Partners ─────────────────────────────────────────────────────────

export function useGetDeliveryPartners() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DeliveryPartner[]>({
    queryKey: ['deliveryPartners'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDeliveryPartners();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddDeliveryPartner() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { name: string; mobileNumber: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addDeliveryPartner(params.name, params.mobileNumber);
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
    mutationFn: async (params: { id: string; available: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setDeliveryPartnerAvailability(params.id, params.available);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveryPartners'] });
    },
  });
}
