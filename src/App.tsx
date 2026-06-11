import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Login from '@/pages/Login';
import DeviceList from '@/pages/DeviceList';
import BookingCalendar from '@/pages/BookingCalendar';
import MyBookings from '@/pages/MyBookings';
import AdminDevices from '@/pages/admin/AdminDevices';
import AdminSettings from '@/pages/admin/AdminSettings';
import AdminDates from '@/pages/admin/AdminDates';
import AdminBookings from '@/pages/admin/AdminBookings';
import AdminStatistics from '@/pages/admin/AdminStatistics';
import NotFound from '@/pages/NotFound';
import useStore from '@/store/useStore';

const ProtectedRoute = ({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) => {
  const { currentUser } = useStore();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && currentUser.role !== 'admin') {
    return <Navigate to="/devices" replace />;
  }

  return <>{children}</>;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>{children}</main>
    </div>
  );
};

export default function App() {
  const { currentUser, updateBookingStatus, bookings } = useStore();

  useEffect(() => {
    const checkOverdueBookings = () => {
      const now = new Date();
      bookings.forEach((booking) => {
        if (booking.status === 'active' && new Date(booking.endTime) < now) {
          updateBookingStatus(booking.id, 'overdue');
        }
      });
    };

    checkOverdueBookings();
    const interval = setInterval(checkOverdueBookings, 60000);
    return () => clearInterval(interval);
  }, [bookings, updateBookingStatus]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Navigate to="/devices" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/devices"
          element={
            <ProtectedRoute>
              <AppLayout>
                <DeviceList />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <AppLayout>
                <BookingCalendar />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <AppLayout>
                <MyBookings />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/devices"
          element={
            <ProtectedRoute requireAdmin>
              <AppLayout>
                <AdminDevices />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute requireAdmin>
              <AppLayout>
                <AdminSettings />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dates"
          element={
            <ProtectedRoute requireAdmin>
              <AppLayout>
                <AdminDates />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute requireAdmin>
              <AppLayout>
                <AdminBookings />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/statistics"
          element={
            <ProtectedRoute requireAdmin>
              <AppLayout>
                <AdminStatistics />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
