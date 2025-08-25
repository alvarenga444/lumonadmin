import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { FaBars, FaTimes, FaHome, FaCog, FaImages, FaFileAlt, FaUsers, FaSignOutAlt, FaPhone, FaBuilding, FaEnvelope } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const LayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
`;

const Sidebar = styled(motion.aside)<{ $isOpen: boolean }>`
  background: ${({ theme }) => theme.colors.bgPrimary};
  width: ${({ $isOpen }) => ($isOpen ? '280px' : '70px')};
  box-shadow: ${({ theme }) => theme.shadowMd};
  transition: ${({ theme }) => theme.transitions.normal};
  overflow: hidden;
  z-index: 1000;
  flex-shrink: 0;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    position: fixed;
    left: 0;
    top: 0;
    height: 100vh;
    transform: translateX(${({ $isOpen }) => ($isOpen ? '0' : '-100%')});
    width: 280px;
  }
`;

const SidebarHeader = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled.div<{ $isOpen: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  
  h1 {
    color: ${({ theme }) => theme.colors.primary};
    font-size: ${({ theme }) => theme.typography.fontSizes.lg};
    font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
    white-space: nowrap;
    opacity: ${({ $isOpen }) => ($isOpen ? '1' : '0')};
    transition: ${({ theme }) => theme.transitions.normal};
  }
  
  svg {
    cursor: pointer;
    transition: ${({ theme }) => theme.transitions.fast};
    
    &:hover {
      color: ${({ theme }) => theme.colors.primary};
      transform: scale(1.1);
    }
  }
`;

const ToggleButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  
  &:hover {
    background: ${({ theme }) => theme.colors.bgSecondary};
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const Nav = styled.nav`
  padding: ${({ theme }) => theme.spacing.md};
`;

const NavList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const NavItem = styled.li`
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const NavLink = styled(Link)<{ $isActive?: boolean; $isOpen?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  color: ${({ theme, $isActive }) => ($isActive ? theme.colors.primary : theme.colors.textSecondary)};
  text-decoration: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  transition: ${({ theme }) => theme.transitions.fast};
  white-space: nowrap;
  
  &:hover {
    background: ${({ theme, $isActive }) => ($isActive ? theme.colors.primary + '10' : theme.colors.bgSecondary)};
    color: ${({ theme, $isActive }) => ($isActive ? theme.colors.primary : theme.colors.textPrimary)};
  }
  
  span {
    opacity: ${({ $isOpen }) => ($isOpen ? '1' : '0')};
    transition: ${({ theme }) => theme.transitions.normal};
  }
`;

const MainContent = styled.main`
  flex: 1;
  background: ${({ theme }) => theme.colors.bgSecondary};
  overflow-y: auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const Header = styled.header`
  background: ${({ theme }) => theme.colors.bgPrimary};
  padding: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: ${({ theme }) => theme.shadow};
  flex-shrink: 0;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.md};
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const MobileToggle = styled.button`
  display: none;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: block;
  }
  
  &:hover {
    background: ${({ theme }) => theme.colors.bgSecondary};
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const PageTitle = styled.h1`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const UserName = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
`;

const LogoutButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  
  &:hover {
    background: ${({ theme }) => theme.colors.bgSecondary};
    color: ${({ theme }) => theme.colors.error};
  }
`;

const Content = styled.div`
  padding: ${({ theme }) => theme.spacing.xl};
  flex: 1;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.md};
  }
  
  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: ${({ theme }) => theme.spacing.sm};
  }
`;

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    display: none;
  }
`;

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title = 'Dashboard' }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleResize = () => {
      // Só força o sidebar a fechar em mobile, mas não força a abrir em desktop
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    console.log('Toggle sidebar clicked, current state:', sidebarOpen);
    setSidebarOpen(prev => {
      const newState = !prev;
      console.log('New sidebar state:', newState);
      return newState;
    });
  };
  
  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    logout();
  };

  const location = useLocation();
  
  const navItems = [
    { icon: <FaHome />, label: 'Dashboard', href: '/admin' },
    { icon: <FaFileAlt />, label: 'Serviços', href: '/admin/services' },
    { icon: <FaImages />, label: 'Projetos', href: '/admin/projects' },
    { icon: <FaPhone />, label: 'Contatos', href: '/admin/contacts' },
    { icon: <FaCog />, label: 'Configurações do Site', href: '/admin/settings' },
    { icon: <FaImages />, label: 'Imagens de Fundo', href: '/admin/hero-backgrounds' },
    { icon: <FaEnvelope />, label: 'Novos Leads', href: '/admin/leads' },
    { icon: <FaUsers />, label: 'Usuários', href: '/admin/users' },
    { icon: <FaBuilding />, label: 'Empresa', href: '/admin/company' },
  ];

  console.log('Sidebar state in render:', sidebarOpen);
  
  return (
    <LayoutContainer>
      <AnimatePresence>
        {sidebarOpen && (
          <Overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>

      <Sidebar
        $isOpen={sidebarOpen}
      >
        <SidebarHeader>
          <Logo $isOpen={sidebarOpen}>
            <FaCog size={24} onClick={toggleSidebar} />
            <h1>Admin</h1>
          </Logo>
          <ToggleButton onClick={toggleSidebar}>
            <FaTimes size={20} />
          </ToggleButton>
        </SidebarHeader>

        <Nav>
          <NavList>
            {navItems.map((item) => (
              <NavItem key={item.href}>
                <NavLink 
                  to={item.href} 
                  $isOpen={sidebarOpen}
                  $isActive={location.pathname === item.href}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              </NavItem>
            ))}
          </NavList>
        </Nav>
      </Sidebar>

      <MainContent>
        <Header>
          <HeaderLeft>
            <MobileToggle onClick={toggleSidebar}>
              <FaBars size={20} />
            </MobileToggle>
            <PageTitle>{title}</PageTitle>
          </HeaderLeft>

          <UserInfo>
            <UserName>Olá, {user?.name}</UserName>
            <LogoutButton onClick={handleLogout}>
              <FaSignOutAlt />
              Sair
            </LogoutButton>
          </UserInfo>
        </Header>

        <Content>
          {children}
        </Content>
      </MainContent>
    </LayoutContainer>
  );
};

export default Layout;
