import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import Tasks from './pages/Tasks';
import Habits from './pages/Habits';
import CalendarPage from './pages/CalendarPage';
import Finances from './pages/Finances';
import PaydayPage from './pages/PaydayPage';
import Bookmarks from './pages/Bookmarks';
import Notes from './pages/Notes';
import Projects from './pages/Projects';
import Reviews from './pages/Reviews';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="goals" element={<Goals />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="habits" element={<Habits />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="finances" element={<Finances />} />
        <Route path="payday" element={<PaydayPage />} />
        <Route path="bookmarks" element={<Bookmarks />} />
        <Route path="notes" element={<Notes />} />
        <Route path="projects" element={<Projects />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
