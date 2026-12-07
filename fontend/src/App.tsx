import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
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
import AssignHospitalSpecialist from "./pages/manager/hospital/AssignHospitalSpecialist";
import DoctorList from "./pages/manager/doctor/DoctorList";
import AddDoctor from "./pages/manager/doctor/AddDoctor";
import EditDoctor from "./pages/manager/doctor/EditDoctor";
import SpecialistDetails from "./pages/manager/specialist/SpecialistDetails";
import DoctorDetails from "./pages/manager/doctor/DoctorDetails";
import TransactionList from "./pages/manager/transaction/TransactionList";
import TransactionDetails from "./pages/manager/transaction/TransactionDetails";
import LoginCustomer from "./pages/customer/LoginCustomer";
import RegisterCustomer from "./pages/customer/RegisterCustomer";
import Discover from "./pages/customer/Discover";
import BrowseHospital from "./pages/customer/BrowseHospital";
import CustomerHospitalDetails from "./pages/customer/CustomerHospitalDetails";
import BrowseDoctor from "./pages/customer/BrowseDoctor";
import CustomerDoctorDetail from "./pages/customer/CustomerDoctorDetails";
import BookDoctor from "./pages/customer/BookDoctor";
import CheckoutDoctor from "./pages/customer/CheckoutDoctor";
import BookFinished from "./pages/customer/BookFinished";
import MyOrders from "./pages/customer/MyOrders";
import CustomerSettings from "./pages/customer/CustomerSettings";
import MyOrderDetails from "./pages/customer/MyOrderDetails";
import BrowseSpecialist from "./pages/customer/BrowseSpecialist";
import Onboarding from "./pages/customer/Onboarding";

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
            <Route path="/" element={<Onboarding />} />
            <Route path="/customer/login" element={<LoginCustomer />} />
            <Route path="/customer/register" element={<RegisterCustomer />} />

            <Route path="/admin/login" element={<LoginManager />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route
              element={
                <ProtectedRoute roles={["customer"]}>
                  <Outlet />
                </ProtectedRoute>
              }
            >
              <Route path="/customer/discover" element={<Discover />} />
              <Route
                path="/customer/discover/specialists"
                element={<BrowseSpecialist />}
              />
              <Route
                path="/customer/discover/:specialistId/hospitals"
                element={<BrowseHospital />}
              />
              <Route
                path="/customer/hospital/details/:hospitalId/:specialistId"
                element={<CustomerHospitalDetails />}
              />
              <Route
                path="/customer/browse-doctors/:hospitalId/:specialistId"
                element={<BrowseDoctor />}
              />
              <Route
                path="/customer/doctor/details/:doctorId"
                element={<CustomerDoctorDetail />}
              />
              <Route
                path="/customer/book-doctor/:doctorId"
                element={<BookDoctor />}
              />
              <Route
                path="/customer/checkout/:orderId?"
                element={<CheckoutDoctor />}
              />
              <Route
                path="/customer/booking-finished"
                element={<BookFinished />}
              />
              <Route path="/customer/my-orders" element={<MyOrders />} />
              <Route
                path="/customer/my-orders/:orderId"
                element={<MyOrderDetails />}
              />
              <Route path="/customer/settings" element={<CustomerSettings />} />
            </Route>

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
              <Route
                path="/admin/hospitals/details/:id/assign-specialist"
                element={<AssignHospitalSpecialist />}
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
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
