import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { BookRidePage } from './pages/BookRidePage';
import { ContactHelpPage } from './pages/ContactHelpPage';
import { DriverDashboardPage } from './pages/DriverDashboardPage';
import { HomePage } from './pages/HomePage';
import { MyBookingsPage } from './pages/MyBookingsPage';

function AppRoutes() {
  const { activePage } = useApp();

  return (
    <Layout>
      {activePage === 'home' && <HomePage />}
      {activePage === 'book' && <BookRidePage />}
      {activePage === 'bookings' && <MyBookingsPage />}
      {activePage === 'driver' && <DriverDashboardPage />}
      {activePage === 'help' && <ContactHelpPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </ErrorBoundary>
  );
}
