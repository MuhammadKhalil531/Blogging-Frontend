import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardLayout } from './components/DashboardLayout';
import { AdminEntry } from './components/AdminEntry';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestOnlyRoute } from './components/GuestOnlyRoute';
import { Home } from './pages/Home';
import { BlogList } from './pages/BlogList';
import { BlogSingle } from './pages/BlogSingle';
import { ToolsPage } from './pages/ToolsPage';
import { InstallWalletPage } from './pages/InstallWalletPage';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { AuthCallback } from './pages/AuthCallback';
import { DashboardProfile } from './pages/dashboard/DashboardProfile';
import { DashboardAbout } from './pages/dashboard/DashboardAbout';
import { DashboardContact } from './pages/dashboard/DashboardContact';
import { DashboardSubscriptions } from './pages/dashboard/DashboardSubscriptions';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminBlogList } from './pages/admin/AdminBlogList';
import { AdminBlogNew } from './pages/admin/AdminBlogNew';
import { AdminBlogEdit } from './pages/admin/AdminBlogEdit';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminEarningSites } from './pages/admin/AdminEarningSites';
import { AdminAccessRequests } from './pages/admin/AdminAccessRequests';
import { useAuthStore } from './store/authStore';

function App() {
  const loadStored = useAuthStore((s) => s.loadStored);

  useEffect(() => {
    loadStored();
  }, [loadStored]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="blog" element={<BlogList />} />
          <Route path="blog/:slug" element={<BlogSingle />} />
          <Route path="tools" element={<ToolsPage />} />
          <Route path="tools/install-wallet" element={<InstallWalletPage />} />
          <Route path="login" element={<GuestOnlyRoute><Login /></GuestOnlyRoute>} />
          <Route path="signup" element={<GuestOnlyRoute><Signup /></GuestOnlyRoute>} />
          <Route path="auth/callback" element={<AuthCallback />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardProfile />} />
            <Route path="about" element={<DashboardAbout />} />
            <Route path="contact" element={<DashboardContact />} />
            <Route path="subscriptions" element={<DashboardSubscriptions />} />
          </Route>
        </Route>
        {/* Admin route outside Layout - match /admin and /admin/ */}
        <Route path="admin/*" element={
            <ErrorBoundary>
              <AdminEntry />
            </ErrorBoundary>
          }>
          <Route index element={<AdminDashboard />} />
          <Route path="blogs" element={<AdminBlogList />} />
          <Route path="blogs/new" element={<AdminBlogNew />} />
          <Route path="blogs/:id" element={<AdminBlogEdit />} />
          <Route path="earning-sites" element={<AdminEarningSites />} />
          <Route path="access-requests" element={<AdminAccessRequests />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
