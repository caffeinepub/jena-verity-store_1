import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useGetAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllSales() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["sales"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSales();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDailyStats() {
  const { actor, isFetching } = useActor();
  const now = new Date();
  return useQuery({
    queryKey: [
      "dailyStats",
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
    ],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDailyStats(
        BigInt(now.getFullYear()),
        BigInt(now.getMonth() + 1),
        BigInt(now.getDate()),
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMonthlyStats() {
  const { actor, isFetching } = useActor();
  const now = new Date();
  return useQuery({
    queryKey: ["monthlyStats", now.getFullYear(), now.getMonth() + 1],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMonthlyStats(
        BigInt(now.getFullYear()),
        BigInt(now.getMonth() + 1),
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetYearlyStats() {
  const { actor, isFetching } = useActor();
  const now = new Date();
  return useQuery({
    queryKey: ["yearlyStats", now.getFullYear()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getYearlyStats(BigInt(now.getFullYear()));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPaymentBreakdown() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["paymentBreakdown"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPaymentBreakdown();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      id: string;
      name: string;
      category: string;
      price: number;
      quantity: bigint;
      photoId: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addProduct(
        args.id,
        args.name,
        args.category,
        args.price,
        args.quantity,
        args.photoId,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      id: string;
      name: string;
      category: string;
      price: number;
      quantity: bigint;
      photoId: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateProduct(
        args.id,
        args.name,
        args.category,
        args.price,
        args.quantity,
        args.photoId,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteProduct(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useRecordSale() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      id: string;
      productId: string;
      productName: string;
      quantitySold: bigint;
      unitPrice: number;
      totalAmount: number;
      onlinePayment: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.recordSale(
        args.id,
        args.productId,
        args.productName,
        args.quantitySold,
        args.unitPrice,
        args.totalAmount,
        args.onlinePayment,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sales"] });
      qc.invalidateQueries({ queryKey: ["dailyStats"] });
      qc.invalidateQueries({ queryKey: ["monthlyStats"] });
      qc.invalidateQueries({ queryKey: ["yearlyStats"] });
      qc.invalidateQueries({ queryKey: ["paymentBreakdown"] });
    },
  });
}
