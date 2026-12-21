import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import { AuthProvider } from "./providers/AuthProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import LoginManager from "./pages/manager/LoginManager";
import SpecialistList from "./pages/manager/specialist/SpecialistList";
import AddSpecialist from "./pages/manager/specialist/AddSpecialist";
import OverviewDashboard from "./pages/manager/overview/OverviewDashboard";
import Unauthorized from "./pages/Unauthorized";
import EditSpecialist from "./pages/manager/specialist/EditSpecialist";
import AddHospital from "./pages/manager/hospital/AddHospital";
import HospitalList from "./pages/manager/hospital/HospitalList";
import EditHospital from "./pages/manager/hospital/EditHospital";
import HospitalDetails from "./pages/manager/hospital/HospitalDetails";
import DoctorList from "./pages/manager/doctor/DoctorList";
import AddDoctor from "./pages/manager/doctor/AddDoctor";
import EditDoctor from "./pages/manager/doctor/EditDoctor";
import SpecialistDetails from "./pages/manager/specialist/SpecialistDetails";
import DoctorDetails from "./pages/manager/doctor/DoctorDetails";
import TransactionList from "./pages/manager/transaction/TransactionList";
import TransactionDetails from "./pages/manager/transaction/TransactionDetails";
import Discover from "./pages/customer/Discover";
import CustomerHospitalDetails from "./pages/customer/CustomerHospitalDetails";
import CustomerDoctorDetail from "./pages/customer/CustomerDoctorDetails";
import MyOrders from "./pages/customer/MyOrders";
import BookingDetails from "./pages/customer/BookingDetails";

function SpecialistRedirect() {
  const { specialistId } = useParams<{ specialistId: string }>();
  const parsed = Number(specialistId);
  const target =
    Number.isInteger(parsed) && parsed > 0 ? `/?specialist=${parsed}` : "/";
  return <Navigate to={target} replace />;
}

function BookingRedirect() {
  const { bookingCode } = useParams<{ bookingCode?: string }>();
  const normalized = (bookingCode ?? "").trim().toUpperCase();
  const target = normalized ? `/booking/${normalized}` : "/customer/my-orders";
  return <Navigate to={target} replace />;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Discover />} />
            <Route
              path="/customer/discover"
              element={<Navigate to="/" replace />}
            />
            <Route
              path="/customer/discover/specialists"
              element={<Navigate to="/" replace />}
            />
            <Route
              path="/customer/discover/:specialistId/hospitals"
              element={<SpecialistRedirect />}
            />
            <Route
              path="/customer/hospital/details/:hospitalId/:specialistId?"
              element={<CustomerHospitalDetails />}
            />
            <Route
              path="/customer/doctor/details/:doctorId"
              element={<CustomerDoctorDetail />}
            />
            <Route
              path="/customer/checkout/:bookingCode?"
              element={<BookingRedirect />}
            />
            <Route path="/customer/my-orders" element={<MyOrders />} />
            <Route
              path="/customer/my-orders/:bookingCode"
              element={<BookingRedirect />}
            />
            <Route path="/booking/:bookingCode" element={<BookingDetails />} />

            <Route path="/admin/login" element={<LoginManager />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route
              element={
                <ProtectedRoute roles={["manager"]}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin/overview" element={<OverviewDashboard />} />
              <Route path="/admin/specialists" element={<SpecialistList />} />
              <Route
                path="/admin/specialists/details/:id"
                element={<SpecialistDetails />}
              />
              <Route
                path="/admin/specialists/create"
                element={<AddSpecialist />}
              />
              <Route
                path="/admin/specialists/edit/:id"
                element={<EditSpecialist />}
              />
              <Route path="/admin/hospitals" element={<HospitalList />} />
              <Route path="/admin/hospitals/create" element={<AddHospital />} />
              <Route
                path="/admin/hospitals/edit/:id"
                element={<EditHospital />}
              />
              <Route
                path="/admin/hospitals/details/:id"
                element={<HospitalDetails />}
              />
              <Route path="/admin/transactions" element={<TransactionList />} />
              <Route
                path="/admin/transactions/details/:id"
                element={<TransactionDetails />}
              />
              <Route path="/admin/doctors" element={<DoctorList />} />
              <Route
                path="/admin/doctors/details/:id"
                element={<DoctorDetails />}
              />
              <Route path="/admin/doctors/create" element={<AddDoctor />} />
              <Route path="/admin/doctors/edit/:id" element={<EditDoctor />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
