import { JSX, ReactNode } from "react";

export interface Role {
  id: number;
  name: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  photo: string;
  phone: string;
  gender: string;
  // roles?: Role[];
  roles?: string[];
  token?: string;
}

export interface Specialist {
  id: number;
  name: string;
  price: number;
  about: string;
  photo: string;
  doctors_count: number;
  doctors?: Doctor[];
  hospitals_count?: number;
  hospitals?: Hospital[];
}

export interface Doctor {
  id: number;
  name: string;
  yoe: number;
  specialist_id: number;
  hospital_id: number;
  about: string;
  photo: string;
  gender: string;
  specialist: Specialist;
  hospital: Hospital;
  booking_transactions?: BookingTransaction[];
  booking_transactions_count?: number;
}

export interface BookingTransaction {
  id: number;
  booking_code?: string | null;
  started_at: string;
  time_at: string;
  status: "Approved" | "Rejected" | "Waiting" | "Pending";
  expires_at?: string | null;
  user: User | null;
  patient_name?: string | null;
  patient_phone?: string | null;
  patient_gender?: string | null;
  doctor: Doctor;
  doctor_id: number;
  sub_total: number;
  tax_total: number;
  grand_total: number;
  proof: string | null;
}

export interface CreateSpecialistPayload {
  name: string;
  price: string;
  about: string;
  photo: File;
}

export interface ReserveBookingPayload {
  doctor_id: number;
  started_at: string;
  time_at: string;
  replace_booking_code?: string;
}

export interface SubmitGuestBookingPayload {
  bookingCode: string;
  patient_name: string;
  patient_phone: string;
  patient_gender: "Male" | "Female";
  proof: File;
}

export interface LookupBookingPayload {
  booking_code: string;
  patient_phone: string;
}

export interface ApiErrorResponse {
  message?: string;
  errors: Record<string, string[]>;
}

export interface Hospital {
  id: number;
  name: string;
  photo: string;
  about: string;
  address: string;
  city: string;
  post_code: string;
  phone: string;
  specialists_count: number;
  doctors_count: number;
  specialists: Specialist[];
  doctors: Doctor[];
}

export interface CreateHospitalPayload {
  name: string;
  about: string;
  address: string;
  city: string;
  post_code: string;
  phone: string;
  photo: File;
}

export interface CreateDoctorPayload {
  name: string;
  yoe: number;
  about: string;
  gender: string;
  specialist_id: number;
  hospital_id: number;
  photo: File;
}

export interface DeleteHospitalSpecialistPayload {
  hospital_id: number;
  specialist_id: number;
}

export interface AssignHospitalSpecialistPayload {
  hospital_id: number;
  specialist_id: number;
} 

export interface AuthProviderProps {
  children: ReactNode;
}

export interface ProtectedRouteProps {
  children: JSX.Element;
  roles?: string[];
}