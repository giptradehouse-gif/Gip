import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactAboutPage } from './pages/ContactAboutPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';

const AppRouter: React.FC = () => {
  const { route, isFirebaseAdminConnected } = useStore();

  if (route === 'admin' && isFirebaseAdminConnected) {
    return <AdminDashboardPage />;
  }

  return (
    <div className="bg-light-surface text-light-on-surface min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        {route === 'home' && <HomePage />}
        {(route === 'products' || route === 'categories') && <CatalogPage />}
        {route === 'product-details' && <ProductDetailsPage />}
        {route === 'about' && <ContactAboutPage mode="about" />}
        {route === 'contact' && <ContactAboutPage mode="contact" />}
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
