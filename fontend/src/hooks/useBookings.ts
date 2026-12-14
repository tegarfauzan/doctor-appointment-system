import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ApiErrorResponse,
  BookingTransaction,
  LookupBookingPayload,
  ReserveBookingPayload,
  SubmitGuestBookingPayload,
} from "../types/types";
import { AxiosError } from "axios";
import apiClient from "../api/axiosConfig";

const SAVED_BOOKING_CODES_KEY = "guest_booking_codes";

export const getSavedBookingCodes = (): string[] => {
  try {
    const raw = localStorage.getItem(SAVED_BOOKING_CODES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((c): c is string => typeof c === "string")
      : [];
  } catch {
    return [];
  }
};

export const saveBookingCode = (code: string) => {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;

  try {
    const next = [
      normalized,
      ...getSavedBookingCodes().filter((existing) => existing !== normalized),
    ].slice(0, 20);
    localStorage.setItem(SAVED_BOOKING_CODES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private mode failures.
  }
};

export const useReserveBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<
    BookingTransaction,
    AxiosError<ApiErrorResponse>,
    ReserveBookingPayload
  >({
    mutationFn: async (payload) => {
      const response = await apiClient.post("/bookings", payload);
      return response.data;
    },
    onSuccess: (transaction, payload) => {
      if (transaction.booking_code) {
        saveBookingCode(transaction.booking_code);
        queryClient.setQueryData(
          ["my-order", transaction.booking_code],
          transaction
        );
      }
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      queryClient.invalidateQueries({
        queryKey: ["doctor-availability", payload.doctor_id],
      });
    },
  });
};

export const useSubmitGuestBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<
    BookingTransaction,
    AxiosError<ApiErrorResponse>,
    SubmitGuestBookingPayload
  >({
    mutationFn: async ({
      bookingCode,
      patient_name,
      patient_phone,
      patient_gender,
      proof,
    }) => {
      const formData = new FormData();
      formData.append("patient_name", patient_name);
      formData.append("patient_phone", patient_phone);
      formData.append("patient_gender", patient_gender);
      formData.append("proof", proof);

      const response = await apiClient.post(
        `/bookings/${bookingCode}/proof`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      return response.data;
    },
    onSuccess: (transaction, { bookingCode }) => {
      if (transaction.booking_code) {
        saveBookingCode(transaction.booking_code);
      }
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      queryClient.setQueryData(["my-order", bookingCode], transaction);
      queryClient.invalidateQueries({ queryKey: ["doctor-availability"] });
    },
  });
};

export const useMyOrders = () => {
  return useQuery<BookingTransaction[], AxiosError>({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const codes = getSavedBookingCodes();
      if (codes.length === 0) return [];
      const response = await apiClient.post("/bookings/by-codes", { codes });
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

export const useMyOrderDetails = (bookingCode: string) => {
  const normalized = bookingCode.trim().toUpperCase();
  return useQuery<BookingTransaction, AxiosError>({
    queryKey: ["my-order", normalized],
    queryFn: async () => {
      const response = await apiClient.get(`/bookings/${normalized}`);
      return response.data;
    },
    enabled: Boolean(normalized),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

export const useLookupBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<
    BookingTransaction,
    AxiosError<ApiErrorResponse>,
    LookupBookingPayload
  >({
    mutationFn: async (payload) => {
      const response = await apiClient.post("/bookings/lookup", payload);
      return response.data;
    },
    onSuccess: (transaction) => {
      if (transaction.booking_code) {
        saveBookingCode(transaction.booking_code);
        queryClient.setQueryData(
          ["my-order", transaction.booking_code],
          transaction
        );
      }
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
};
