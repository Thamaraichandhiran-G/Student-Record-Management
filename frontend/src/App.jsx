import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import DashboardLayout from './layouts/DashboardLayout';

// Public
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import RegisterAlumni from './pages/auth/RegisterAlumni';
import Unauthorized from './pages/Unauthorized';
import ResetPassword from './pages/auth/ResetPassword';
import ForgotPassword from './pages/auth/ForgotPassword';

// Student
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentDocuments from './pages/student/StudentDocuments';
import StudentTranscript from './pages/student/StudentTranscript';

// Registrar
import RegistrarDashboard from './pages/registrar/RegistrarDashboard';
import DocumentVerification from './pages/registrar/DocumentVerification';
import StudentList from './pages/registrar/StudentList';
import RegistrarReports from './pages/registrar/RegistrarReports';
import RegistrarAlumniRequests from './pages/registrar/RegistrarAlumniRequests';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSettings from './pages/admin/AdminSettings';
import AuditLogs from './pages/admin/AuditLogs';
import ManageUsers from './pages/admin/ManageUsers';
import ChangePasswordPage from './pages/ChangePasswordPage';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading)
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-primary-900 font-bold">
      Loading...
    </div>;

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role?.toUpperCase())) {
    const role = user.role?.toUpperCase();
    if (role === 'STUDENT' || role === 'ALUMNI') return <Navigate to="/student/dashboard" replace />;
    if (role === 'REGISTRAR') return <Navigate to="/registrar/dashboard" replace />;
    if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register-alumni" element={<RegisterAlumni />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Protected Routes */}
            <Route element={<DashboardLayout />}>
              {/* Student Routes */}
              <Route path="/student">
                <Route path="dashboard" element={
                  <ProtectedRoute allowedRoles={['STUDENT', 'ALUMNI']}><StudentDashboard /></ProtectedRoute>
                } />
                <Route path="profile" element={
                  <ProtectedRoute allowedRoles={['STUDENT', 'ALUMNI']}><StudentProfile /></ProtectedRoute>
                } />
                <Route path="documents" element={
                  <ProtectedRoute allowedRoles={['STUDENT', 'ALUMNI']}><StudentDocuments /></ProtectedRoute>
                } />
                <Route path="transcript" element={
                  <ProtectedRoute allowedRoles={['ALUMNI']}><StudentTranscript /></ProtectedRoute>
                } />
              </Route>

              {/* Registrar Routes */}
              <Route path="/registrar">
                <Route path="dashboard" element={
                  <ProtectedRoute allowedRoles={['REGISTRAR']}><RegistrarDashboard /></ProtectedRoute>
                } />
                <Route path="students" element={
                  <ProtectedRoute allowedRoles={['REGISTRAR']}><StudentList /></ProtectedRoute>
                } />
                <Route path="verification" element={
                  <ProtectedRoute allowedRoles={['REGISTRAR']}><DocumentVerification /></ProtectedRoute>
                } />
                <Route path="reports" element={
                  <ProtectedRoute allowedRoles={['REGISTRAR']}><RegistrarReports /></ProtectedRoute>
                } />
                <Route path="alumni-requests" element={
                  <ProtectedRoute allowedRoles={['REGISTRAR']}><RegistrarAlumniRequests /></ProtectedRoute>
                } />
              </Route>

              {/* Admin Routes */}
              <Route path="/admin">
                <Route path="dashboard" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
                } />
                <Route path="settings" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}><AdminSettings /></ProtectedRoute>
                } />
                <Route path="audit" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}><AuditLogs /></ProtectedRoute>
                } />
                <Route path="users" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}><ManageUsers /></ProtectedRoute>
                } />
              </Route>

              {/* Universal Protected Routes */}
              <Route path="/change-password" element={
                <ProtectedRoute><ChangePasswordPage /></ProtectedRoute>
              } />

            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
