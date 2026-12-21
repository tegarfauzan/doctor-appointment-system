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
const PENDING_BY_DOCTOR_KEY = "guest_pending_by_doctor";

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

export const removeSavedBookingCode = (code: string) => {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;

  try {
    const next = getSavedBookingCodes().filter(
      (existing) => existing !== normalized
    );
    localStorage.setItem(SAVED_BOOKING_CODES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures.
  }
};

const readPendingByDoctorMap = (): Record<string, string> => {
  try {
    const raw = localStorage.getItem(PENDING_BY_DOCTOR_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
};

export const getPendingBookingCodeForDoctor = (
  doctorId: number
): string | null => {
  const map = readPendingByDoctorMap();
  return map[String(doctorId)] ?? null;
};

export const setPendingBookingCodeForDoctor = (
  doctorId: number,
  code: string
) => {
  try {
    const map = readPendingByDoctorMap();
    map[String(doctorId)] = code.trim().toUpperCase();
    localStorage.setItem(PENDING_BY_DOCTOR_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage failures.
  }
};

export const clearPendingBookingCodeForDoctor = (doctorId: number) => {
  try {
    const map = readPendingByDoctorMap();
    delete map[String(doctorId)];
    localStorage.setItem(PENDING_BY_DOCTOR_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage failures.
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
      if (
        payload.replace_booking_code &&
        payload.replace_booking_code !== transaction.booking_code
      ) {
        removeSavedBookingCode(payload.replace_booking_code);
      }
      if (transaction.booking_code) {
        const normalizedCode = transaction.booking_code.trim().toUpperCase();
        saveBookingCode(normalizedCode);
        setPendingBookingCodeForDoctor(payload.doctor_id, normalizedCode);
        queryClient.setQueryData(["my-order", normalizedCode], transaction);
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
      const normalizedCode = (transaction.booking_code ?? bookingCode)
        .trim()
        .toUpperCase();
      clearPendingBookingCodeForDoctor(transaction.doctor_id);
      if (normalizedCode) {
        saveBookingCode(normalizedCode);
        queryClient.setQueryData(["my-order", normalizedCode], transaction);
      }
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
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
        const normalizedCode = transaction.booking_code.trim().toUpperCase();
        saveBookingCode(normalizedCode);
        queryClient.setQueryData(["my-order", normalizedCode], transaction);
      }
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
};
