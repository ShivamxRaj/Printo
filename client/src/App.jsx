import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import CustomerView from './components/CustomerView';
import ShopkeeperDashboard from './components/ShopkeeperDashboard';
import StandeePoster from './components/StandeePoster';
import RegisterShopModal from './components/RegisterShopModal';
import NotFoundPage from './components/NotFoundPage';
import LegalPage from './components/LegalPage';
import { API_BASE } from './config';

const SEO_CONFIG = {
  landing: {
    title: 'Printo — Smart Self-Service QR Printing SaaS for Xerox Shops',
    description: 'Turn any shop printer into a self-service QR print kiosk with Printo. Customers scan QR, upload PDFs or Aadhaar, pay via UPI, and auto-print securely.',
    canonical: 'https://www.getprinto.in/',
    robots: 'index, follow'
  },
  contact: {
    title: 'Contact Us | Printo',
    description: 'Get in touch with Printo for shop onboarding, print agent support, payment setup, or partnership inquiries across India.',
    canonical: 'https://www.getprinto.in/contact',
    robots: 'index, follow'
  },
  privacy: {
    title: 'Privacy Policy | Printo',
    description: 'Learn how Printo protects customer documents with signed access tokens and automatic file deletion within 30 seconds after printing.',
    canonical: 'https://www.getprinto.in/privacy',
    robots: 'index, follow'
  },
  terms: {
    title: 'Terms & Conditions | Printo',
    description: 'Read the Terms and Conditions governing shopkeepers and customers using the Printo self-service QR printing platform.',
    canonical: 'https://www.getprinto.in/terms',
    robots: 'index, follow'
  },
  refund: {
    title: 'Refund & Cancellation Policy | Printo',
    description: 'Review Printo refund and cancellation policies for failed print jobs and UPI transactions at partner print shops.',
    canonical: 'https://www.getprinto.in/refund',
    robots: 'index, follow'
  },
  dashboard: {
    title: 'Shopkeeper Dashboard | Printo',
    description: 'Private shopkeeper portal for managing live print queues, printer agent status, and shop pricing.',
    canonical: 'https://www.getprinto.in/dashboard',
    robots: 'noindex, nofollow'
  },
  customer: {
    title: 'Instant Print | Printo',
    description: 'Self-service QR document upload and instant UPI print checkout.',
    canonical: 'https://www.getprinto.in/',
    robots: 'noindex, nofollow'
  },
  standee: {
    title: 'Counter Standee Poster | Printo',
    description: 'Printable QR counter standee poster for Printo partner shops.',
    canonical: 'https://www.getprinto.in/',
    robots: 'noindex, nofollow'
  },
  '404': {
    title: 'Page Not Found | Printo',
    description: 'The requested page could not be found on Printo.',
    canonical: 'https://www.getprinto.in/',
    robots: 'noindex, nofollow'
  }
};

function upsertMeta(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState('landing'); // 'landing', 'customer', 'dashboard', 'standee', '404'
  const [shops, setShops] = useState([]);
  const [selectedShopId, setSelectedShopId] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('shop') || localStorage.getItem('printo_shopId') || 'shivam';
  });
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Load all registered shops
  const fetchShops = () => {
    fetch(`${API_BASE}/api/shops`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setShops(data);
        }
      })
      .catch(err => console.error('Failed to load shops:', err));
  };

  useEffect(() => {
    fetchShops();
  }, []);

  // Update URL and Route simultaneously
  const navigateTo = (route, shopId = selectedShopId) => {
    setCurrentRoute(route);
    let targetPath = '/';

    if (route === 'landing') {
      targetPath = '/';
      document.title = 'Printo — Smart Self-Service Printing SaaS | Automate Xerox & Cyber Cafes';
    } else if (route === 'dashboard') {
      targetPath = `/dashboard?shop=${shopId}`;
      document.title = `Shopkeeper Dashboard | Printo`;
    } else if (route === 'customer') {
      targetPath = `/s/${shopId}`;
      document.title = `Instant Print | Printo`;
    } else if (route === 'standee') {
      targetPath = `/standee/${shopId}`;
      document.title = `Counter Standee Poster | Printo`;
    } else if (['terms', 'privacy', 'refund', 'contact'].includes(route)) {
      targetPath = `/${route}`;
      const titles = {
        terms: 'Terms & Conditions | Printo',
        privacy: 'Privacy Policy | Printo',
        refund: 'Refund & Cancellation Policy | Printo',
        contact: 'Contact Us | Printo'
      };
      document.title = titles[route];
    } else if (route === '404') {
      document.title = 'Page Not Found | Printo';
    }

    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  // Check URL pathname on mount
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/' || path === '') {
      setCurrentRoute('landing');
      document.title = 'Printo — Smart Self-Service Printing SaaS | Automate Xerox & Cyber Cafes';
    } else if (path.startsWith('/dashboard') || path.startsWith('/admin')) {
      const urlParams = new URLSearchParams(window.location.search);
      const shopParam = urlParams.get('shop') || localStorage.getItem('printo_shopId') || 'shivam';
      setSelectedShopId(shopParam);
      localStorage.setItem('printo_shopId', shopParam);
      setCurrentRoute('dashboard');
      document.title = 'Shopkeeper Dashboard | Printo';
    } else if (path.startsWith('/standee')) {
      const parts = path.split('/');
      if (parts[2]) {
        setSelectedShopId(parts[2]);
        localStorage.setItem('printo_shopId', parts[2]);
        setCurrentRoute('standee');
      } else {
        setCurrentRoute('404');
      }
    } else if (path.startsWith('/s/')) {
      const parts = path.split('/');
      if (parts[2]) {
        setSelectedShopId(parts[2]);
        localStorage.setItem('printo_shopId', parts[2]);
        setCurrentRoute('customer');
      } else {
        setCurrentRoute('404');
      }
    } else if (path === '/terms' || path === '/privacy' || path === '/refund' || path === '/contact') {
      const legalKey = path.slice(1);
      setCurrentRoute(legalKey);
      const titles = {
        terms: 'Terms & Conditions | Printo',
        privacy: 'Privacy Policy | Printo',
        refund: 'Refund & Cancellation Policy | Printo',
        contact: 'Contact Us | Printo'
      };
      document.title = titles[legalKey];
    } else {
      setCurrentRoute('404');
    }
  }, []);

  // Apply dynamic per-route SEO meta tags (canonical, description, robots noindex for private/shop routes)
  useEffect(() => {
    const seo = SEO_CONFIG[currentRoute] || SEO_CONFIG.landing;
    document.title = seo.title;
    upsertMeta('description', seo.description);
    upsertMeta('robots', seo.robots);
    upsertCanonical(seo.canonical);
  }, [currentRoute]);

  const handleShopCreated = (newShop) => {
    fetchShops();
    setSelectedShopId(newShop.id);
    localStorage.setItem('printo_shopId', newShop.id);
    navigateTo('dashboard', newShop.id);
  };

  const handleSelectShop = (shopId) => {
    setSelectedShopId(shopId);
    localStorage.setItem('printo_shopId', shopId);
    navigateTo('dashboard', shopId);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* Main View Router */}
      <div className="flex-1">
        {currentRoute === 'landing' && (
          <LandingPage
            onOpenRegister={() => setIsRegisterModalOpen(true)}
            onGoToDashboard={() => {
              const saved = localStorage.getItem('printo_shopId');
              if (saved) {
                navigateTo('dashboard', saved);
              } else {
                setIsRegisterModalOpen(true);
              }
            }}
            onGoToDemo={() => navigateTo('customer')}
          />
        )}
        {currentRoute === 'customer' && <CustomerView key={selectedShopId} shopId={selectedShopId} />}
        {currentRoute === 'dashboard' && (
          <ShopkeeperDashboard
            key={selectedShopId}
            shopId={selectedShopId}
            onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
          />
        )}
        {currentRoute === 'standee' && <StandeePoster key={selectedShopId} shopId={selectedShopId} />}
        {['terms', 'privacy', 'refund', 'contact'].includes(currentRoute) && (
          <LegalPage type={currentRoute} onBack={() => navigateTo('landing')} />
        )}
        {currentRoute === '404' && (
          <NotFoundPage
            onGoHome={() => navigateTo('landing')}
            onGoDashboard={() => navigateTo('dashboard')}
          />
        )}
      </div>

      {/* Unified Register & Login Shop Modal */}
      <RegisterShopModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onShopCreated={handleShopCreated}
        shops={shops}
        onSelectShop={handleSelectShop}
      />
    </div>
  );
}
