import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GlobalStyles } from './styles/GlobalStyles';
import { theme } from './styles/theme';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Services from './pages/Services';
import Projects from './pages/Projects';
import Contacts from './pages/Contacts';
import SiteConfig from './pages/SiteConfig';
import Company from './pages/Company';
import HeroBackgrounds from './pages/HeroBackgrounds';
import Leads from './pages/Leads';

// Configuração do React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Componente para rotas protegidas
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Componente para redirecionar usuários logados
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <GlobalStyles />
        <AuthProvider>
          <Router>
            <Routes>
              <Route 
                path="/login" 
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute>
                    <Layout title="Dashboard">
                      <Dashboard />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/services" 
                element={
                  <ProtectedRoute>
                    <Layout title="Gerenciar Serviços">
                      <Services />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/services/new" 
                element={
                  <ProtectedRoute>
                    <Layout title="Novo Serviço">
                      <Services />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/projects" 
                element={
                  <ProtectedRoute>
                    <Layout title="Gerenciar Projetos">
                      <Projects />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/projects/new" 
                element={
                  <ProtectedRoute>
                    <Layout title="Novo Projeto">
                      <Projects />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/contacts" 
                element={
                  <ProtectedRoute>
                    <Layout title="Gerenciar Contatos">
                      <Contacts />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/settings" 
                element={
                  <ProtectedRoute>
                    <Layout title="Configurações do Site">
                      <SiteConfig />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/hero-backgrounds" 
                element={
                  <ProtectedRoute>
                    <Layout title="Imagens de Fundo do Hero">
                      <HeroBackgrounds />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/leads" 
                element={
                  <ProtectedRoute>
                    <Layout title="Novos Leads">
                      <Leads />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/users" 
                element={
                  <ProtectedRoute>
                    <Layout title="Gerenciar Usuários">
                      <div>Página de Usuários (em desenvolvimento)</div>
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/company" 
                element={
                  <ProtectedRoute>
                    <Layout title="Empresa">
                      <Company />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/" 
                element={<Navigate to="/admin" replace />} 
              />
              <Route 
                path="*" 
                element={<Navigate to="/admin" replace />} 
              />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
