import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../api/axiosConfig";
import { AxiosError } from "axios";
import { BookingTransaction } from "../types/types";

export interface PaginatedTransactions {
  data: BookingTransaction[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    approved_revenue: number;
  };
}

export const useFetchTransactions = (page = 1) => {
  return useQuery<PaginatedTransactions, AxiosError>({
    queryKey: ["transactions", page],
    queryFn: async () => {
      const response = await apiClient.get("/transactions", {
        params: { page },
      });
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

 
export const useFetchTransaction = (id: number) => {
    return useQuery<BookingTransaction, AxiosError>({
      queryKey: ["transaction", id],
      queryFn: async () => {
      const response = await apiClient.get(`/transactions/${id}`);
      return response.data;
      },
      enabled: !!id,
    });
  };

  export const useUpdateTransactionStatus = () => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: async ({
        id,
        status,
      }: {
        id: number;
        status: "Approved" | "Rejected";
      }) => {
        const response = await apiClient.patch(`/transactions/${id}/status`, { status });
        return response.data;
      },
      onSuccess: (_, { id }) => {
        queryClient.invalidateQueries({ queryKey: ["transaction", id] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
      },
    });
  };
