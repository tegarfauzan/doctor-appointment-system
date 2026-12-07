import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ApiErrorResponse,
  BookingTransaction,
  ReserveBookingPayload,
  UploadProofPayload,
} from "../types/types";
import { AxiosError } from "axios";
import apiClient from "../api/axiosConfig";

export const useReserveBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<
    BookingTransaction,
    AxiosError<ApiErrorResponse>,
    ReserveBookingPayload
  >({
    mutationFn: async (payload) => {
      const response = await apiClient.post("/my-orders", payload);
      return response.data;
    },
    onSuccess: (transaction, payload) => {
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      queryClient.invalidateQueries({
        queryKey: ["doctor-availability", payload.doctor_id],
      });
      queryClient.setQueryData(["my-order", transaction.id], transaction);
    },
  });
};

export const useUploadBookingProof = () => {
  const queryClient = useQueryClient();

  return useMutation<
    BookingTransaction,
    AxiosError<ApiErrorResponse>,
    UploadProofPayload
  >({
    mutationFn: async ({ orderId, proof }) => {
      const formData = new FormData();
      formData.append("proof", proof);

      const response = await apiClient.post(
        `/my-orders/${orderId}/proof`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      return response.data;
    },
    onSuccess: (transaction, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      queryClient.setQueryData(["my-order", orderId], transaction);
      queryClient.invalidateQueries({ queryKey: ["doctor-availability"] });
    },
  });
};

export const useMyOrders = () => {
  return useQuery<BookingTransaction[], AxiosError>({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const response = await apiClient.get("/my-orders");
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

export const useMyOrderDetails = (id: number) => {
  return useQuery<BookingTransaction, AxiosError>({
    queryKey: ["my-order", id],
    queryFn: async () => {
      const response = await apiClient.get(`/my-orders/${id}`);
      return response.data;
    },
    enabled: !!id,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};
