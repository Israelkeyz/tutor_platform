import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const path = location.pathname;
  let title = 'Dashboard';
  if (path.includes('/quizzes')) title = 'Quizzes';
  else if (path.includes('/assignments')) title = 'Assigned Lessons';
  else if (path.includes('/teaching-logs')) title = 'Weekly Teaching Logs';
  else if (path.includes('/requests')) title = 'Tutor Requests';
  else if (path.includes('/feedback')) title = 'Weekly Feedback & Ratings';
  else if (path.includes('/tutors')) title = 'Tutors Directory';
  else if (path.includes('/students')) title = 'Students & Parents';
  else if (path.includes('/appointments')) title = 'Appointments Manager';
  else if (path.includes('/assessments')) title = 'Assessments Audit';
  else if (path.includes('/profile')) title = 'My Profile & Files';

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-bg-soft)]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopNavbar
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
        />

        <main className="flex-1 overflow-y-auto scroll-content p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
