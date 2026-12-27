import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import AppShell from './components/layout/AppShell.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import SetPasswordPage from './pages/auth/SetPasswordPage.jsx';
import ContextPage from './pages/auth/ContextPage.jsx';
import HomePage from './pages/HomePage.jsx';
import UsersPage from './pages/users/UsersPage.jsx';
import ResourceModulePage from './pages/resources/ResourceModulePage.jsx';
import TeachersPage from './pages/teachers/TeachersPage.jsx';
import AttendancePage from './pages/attendance/AttendancePage.jsx';
import PaymentsPage from './pages/payments/PaymentsPage.jsx';
import EvaluationsPage from './pages/evaluations/EvaluationsPage.jsx';
import ParentsPage from './pages/parents/ParentsPage.jsx';
import ParentPortalPage from './pages/portal/ParentPortalPage.jsx';
import StudentPortalPage from './pages/portal/StudentPortalPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RoleRoute from './components/auth/RoleRoute.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import GroupDetailsPage from './pages/groups/GroupDetailsPage.jsx';
import ApplicationsPage from './pages/applications/ApplicationsPage.jsx';

const allow = (roles, element) => <RoleRoute roles={roles}>{element}</RoleRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/set-password" element={<SetPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/choose-context" element={<ContextPage />} />
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<HomePage />} />
            <Route path="/users" element={allow(['administrator', 'admin'], <UsersPage />)} />
            <Route path="/students" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <ResourceModulePage module="students" />)} />
            <Route path="/groups" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <ResourceModulePage module="groups" />)} />
            <Route path="/groups/:id" element={allow(['administrator', 'admin', 'head_of_education'], <GroupDetailsPage />)} />
            <Route path="/applications" element={allow(['administrator', 'admin', 'head_of_education'], <ApplicationsPage />)} />
            <Route path="/programs" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <ResourceModulePage module="programs" />)} />
            <Route path="/generations" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <ResourceModulePage module="generations" />)} />
            <Route path="/subjects" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <ResourceModulePage module="subjects" />)} />
            <Route path="/parents" element={allow(['administrator', 'admin', 'head_of_education'], <ParentsPage />)} />
            <Route path="/teachers" element={allow(['administrator', 'admin', 'head_of_education'], <TeachersPage />)} />
            <Route path="/attendance" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <AttendancePage />)} />
            <Route path="/payments" element={allow(['administrator', 'admin', 'head_of_education'], <PaymentsPage />)} />
            <Route path="/evaluations" element={allow(['administrator', 'admin', 'head_of_education', 'teacher'], <EvaluationsPage />)} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/family" element={allow(['parent'], <ParentPortalPage />)} />
            <Route path="/my-learning" element={allow(['student'], <StudentPortalPage />)} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
