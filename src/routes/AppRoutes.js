import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from './ProtectedRoute';
import ProfileGate from './ProfileGate';
import AdminRoute from './AdminRoute';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import CreateProfilePage from '../pages/CreateProfilePage';
import PlansPage from '../pages/PlansPage';
import PlanDetailPage from '../pages/PlanDetailPage';
import WorkoutPage from '../pages/WorkoutPage';
import ExercisesPage from '../pages/ExercisesPage';
import ProgressPage from '../pages/ProgressPage';
import NotificationsPage from '../pages/NotificationsPage';
import EditProfilePage from '../pages/EditProfilePage';
import NotFoundPage from '../pages/NotFoundPage';
import RouteErrorBoundary from '../components/feedback/RouteErrorBoundary';
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboard from '../pages/AdminDashboard';
import AdminUsersPage from '../pages/AdminUsersPage';
import AdminUserDetailPage from '../pages/AdminUserDetailPage';
import AdminAuditLogsPage from '../pages/AdminAuditLogsPage';
import AdminSettingsPage from '../pages/AdminSettingsPage';
import AdminBroadcastPage from '../pages/AdminBroadcastPage';
import AdminExercisesPage from '../pages/AdminExercisesPage';
import AdminExerciseFormPage from '../pages/AdminExerciseFormPage';
import AdminPlansPage from '../pages/AdminPlansPage';
import AdminPlanFormPage from '../pages/AdminPlanFormPage';
import AdminPlanBuilderPage from '../pages/AdminPlanBuilderPage';
import AdminPlanPreviewPage from '../pages/AdminPlanPreviewPage';
import ProfileRoute, { AdminProfileRoute } from './ProfileRoute';
import LandingRoute from './LandingRoute';

function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteErrorBoundary>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="users/:userId" element={<AdminUserDetailPage />} />
                <Route path="exercises" element={<AdminExercisesPage />} />
                <Route path="exercises/create" element={<AdminExerciseFormPage />} />
                <Route path="exercises/:exerciseId/edit" element={<AdminExerciseFormPage />} />
                <Route path="plans" element={<AdminPlansPage />} />
                <Route path="plans/create" element={<AdminPlanFormPage />} />
                <Route path="plans/:planId/edit" element={<AdminPlanFormPage />} />
                <Route path="plans/:planId/builder" element={<AdminPlanBuilderPage />} />
                <Route path="plans/:planId/preview" element={<AdminPlanPreviewPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route path="broadcast" element={<AdminBroadcastPage />} />
                <Route path="profile" element={<AdminProfileRoute />} />
              </Route>
            </Route>

            <Route element={<ProfileGate />}>
              <Route path="/profile/create" element={<CreateProfilePage />} />
              <Route element={<AppLayout />}>
                <Route path="/" element={<LandingRoute />} />
                <Route path="/dashboard" element={<Navigate to="/" replace />} />
                <Route path="/plans" element={<PlansPage />} />
                <Route path="/plans/:planId" element={<PlanDetailPage />} />
                <Route path="/workout" element={<WorkoutPage />} />
                <Route path="/exercises" element={<ExercisesPage />} />
                <Route path="/progress" element={<ProgressPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfileRoute />} />
                <Route path="/profile/edit" element={<EditProfilePage />} />
              </Route>
            </Route>
          </Route>

          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}

export default AppRoutes;
