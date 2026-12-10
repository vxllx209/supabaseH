import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute, ScrollToTop } from './components/ProtectedRoute';
import { ActivitiesProvider } from './providers/ActivitiesProvider';
import { AuthProvider } from './providers/AuthProvider';
import { FavoritesProvider } from './providers/FavoritesProvider';
import { ToastProvider } from './providers/ToastProvider';
import { ActivityDetailPage } from './pages/ActivityDetailPage';
import { ExplorePage } from './pages/ExplorePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <ActivitiesProvider>
              <FavoritesProvider>
                <ScrollToTop />
                <Routes>
                  <Route element={<AppLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="explorar" element={<ExplorePage />} />
                    <Route path="plan/:activityId" element={<ActivityDetailPage />} />
                    <Route element={<ProtectedRoute />}>
                      <Route path="favoritos" element={<FavoritesPage />} />
                    </Route>
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                  <Route path="entrar" element={<LoginPage />} />
                  <Route path="crear-cuenta" element={<RegisterPage />} />
                </Routes>
              </FavoritesProvider>
            </ActivitiesProvider>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
