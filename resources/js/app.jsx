import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import NoticeTicker from './components/NoticeTicker';
import Footer from './components/Footer';
import ScrollToTopButton from './components/ScrollToTopButton';
import MobileBottomNav from './components/MobileBottomNav';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ReportDetailPage from './pages/ReportDetailPage';
import SubmitReportPage from './pages/SubmitReportPage';
import TrackReportPage from './pages/TrackReportPage';
import CategoriesPage from './pages/CategoriesPage';
import EntityPage from './pages/EntityPage';
import BlogPage from './pages/BlogPage';
import AboutLegalPage from './pages/AboutLegalPage';
import AuthPage from './pages/AuthPage';
import UserDashboardPage from './pages/UserDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function AnimatedRoutes() {
    const location = useLocation();
    return (
        <div key={location.pathname} className="animate-page-enter">
            <Routes location={location}>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/reports/:slug" element={<ReportDetailPage />} />
                <Route path="/report" element={<SubmitReportPage />} />
                <Route path="/track" element={<TrackReportPage />} />
                <Route path="/track/:trackingId" element={<TrackReportPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/categories/:slug" element={<CategoriesPage />} />
                <Route path="/entities/:uid" element={<EntityPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPage />} />
                <Route path="/news" element={<BlogPage contentType="alert" />} />
                <Route path="/about" element={<AboutLegalPage section="about" />} />
                <Route path="/terms" element={<AboutLegalPage section="terms" />} />
                <Route path="/privacy-policy" element={<AboutLegalPage section="privacy" />} />
                <Route path="/community-guidelines" element={<AboutLegalPage section="guidelines" />} />
                <Route path="/disclaimer" element={<AboutLegalPage section="disclaimer" />} />
                <Route path="/legal" element={<AboutLegalPage section="disclaimer" />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/dashboard" element={<UserDashboardPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
            </Routes>
        </div>
    );
}

function AppShell() {
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith('/admin');

    if (isAdminRoute) {
        return (
            <div className="min-h-screen bg-slate-100">
                <Routes location={location}>
                    <Route path="/admin/*" element={<AdminDashboardPage />} />
                </Routes>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 pb-16 lg:pb-0">
            <Navbar />
            <NoticeTicker />
            <main className="flex-1">
                <AnimatedRoutes />
            </main>
            <Footer />
            <ScrollToTopButton />
            <MobileBottomNav />
        </div>
    );
}

function App() {
    return (
        <LanguageProvider>
            <AuthProvider>
                <BrowserRouter>
                    <AppShell />
                </BrowserRouter>
            </AuthProvider>
        </LanguageProvider>
    );
}

createRoot(document.getElementById('root')).render(<App />);
