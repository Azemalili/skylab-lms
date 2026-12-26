import { useAuthStore } from '../store/authStore.js';
import OverviewPage from './OverviewPage.jsx';
import ParentPortalPage from './portal/ParentPortalPage.jsx';
import StudentPortalPage from './portal/StudentPortalPage.jsx';

export default function HomePage() {
  const role = useAuthStore((state) => state.activeContext?.role);
  if (role === 'parent') return <ParentPortalPage />;
  if (role === 'student') return <StudentPortalPage />;
  return <OverviewPage />;
}
