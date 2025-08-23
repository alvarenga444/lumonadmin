import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { contentService } from '../../services/api';

const DashboardContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

const StatCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadow};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const StatIcon = styled.div<{ $color: string }>`
  width: 48px;
  height: 48px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ $color }) => $color + '20'};
  color: ${({ $color }) => $color};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
`;

const StatInfo = styled.div`
  text-align: right;
`;

const StatNumber = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSizes['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 1;
`;

const StatLabel = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  margin-top: ${({ theme }) => theme.spacing.xs};
`;

const RecentSection = styled.div`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadow};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const AddButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.textInverse};
  border: none;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  cursor: pointer;
  transition: ${({ theme }) => theme.transitions.fast};
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  text-align: left;
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`;

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`;

const ActionButton = styled.button<{ $variant: 'view' | 'edit' | 'delete' }>`
  background: none;
  border: none;
  color: ${({ theme, $variant }) => {
    switch ($variant) {
      case 'view': return theme.colors.info;
      case 'edit': return theme.colors.warning;
      case 'delete': return theme.colors.error;
      default: return theme.colors.textSecondary;
    }
  }};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.xs};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  margin-right: ${({ theme }) => theme.spacing.xs};
  
  &:hover {
    background: ${({ theme, $variant }) => {
      switch ($variant) {
        case 'view': return theme.colors.info + '10';
        case 'edit': return theme.colors.warning + '10';
        case 'delete': return theme.colors.error + '10';
        default: return theme.colors.bgSecondary;
      }
    }};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xxl};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    users: 0,
    services: 0,
    projects: 0,
    views: 0
  });
  const [recentServices, setRecentServices] = useState<any[]>([]);
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Buscar dados em paralelo
        const [servicesData, projectsData] = await Promise.all([
          contentService.getServices(),
          contentService.getProjects(),
        ]);

        // Calcular estatísticas
        setStats({
          users: 1, // Por enquanto apenas o admin
          services: servicesData.data?.length || 0,
          projects: projectsData.data?.length || 0,
          views: Math.floor(Math.random() * 1000) + 500, // Mock por enquanto
        });

        // Serviços recentes
        setRecentServices(servicesData.data?.slice(0, 3) || []);
        
        // Projetos recentes
        setRecentProjects(projectsData.data?.slice(0, 3) || []);

      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statsData = [
    {
      icon: '👥',
      color: '#3b82f6',
      number: stats.users.toString(),
      label: 'Usuários Ativos',
    },
    {
      icon: '📄',
      color: '#10b981',
      number: stats.services.toString(),
      label: 'Serviços',
    },
    {
      icon: '🖼️',
      color: '#f59e0b',
      number: stats.projects.toString(),
      label: 'Projetos',
    },
    {
      icon: '👁️',
      color: '#8b5cf6',
      number: stats.views.toString(),
      label: 'Visualizações',
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div>Carregando dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <DashboardContainer>
        {statsData.map((stat, index) => (
          <StatCard
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <StatHeader>
              <StatIcon $color={stat.color}>
                {stat.icon}
              </StatIcon>
              <StatInfo>
                <StatNumber>{stat.number}</StatNumber>
                <StatLabel>{stat.label}</StatLabel>
              </StatInfo>
            </StatHeader>
          </StatCard>
        ))}
      </DashboardContainer>

      <RecentSection>
        <SectionHeader>
          <SectionTitle>Serviços Recentes</SectionTitle>
          <AddButton onClick={() => navigate('/admin/services/new')}>
            + Novo Serviço
          </AddButton>
        </SectionHeader>
        {recentServices.length > 0 ? (
          <Table>
            <thead>
              <tr>
                <Th>Nome</Th>
                <Th>Status</Th>
                <Th>Última Atualização</Th>
                <Th>Ações</Th>
              </tr>
            </thead>
            <tbody>
              {recentServices.map((service) => (
                <tr key={service.id}>
                  <Td>{service.title}</Td>
                  <Td>{service.isActive ? 'Ativo' : 'Inativo'}</Td>
                  <Td>{new Date(service.updatedAt).toLocaleDateString('pt-BR')}</Td>
                  <Td>
                    <ActionButton $variant="view" title="Visualizar">
                      👁️
                    </ActionButton>
                    <ActionButton $variant="edit" title="Editar">
                      ✏️
                    </ActionButton>
                    <ActionButton $variant="delete" title="Excluir">
                      🗑️
                    </ActionButton>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState>Nenhum serviço encontrado</EmptyState>
        )}
      </RecentSection>

      <RecentSection>
        <SectionHeader>
          <SectionTitle>Projetos Recentes</SectionTitle>
          <AddButton onClick={() => navigate('/admin/projects/new')}>
            + Novo Projeto
          </AddButton>
        </SectionHeader>
        {recentProjects.length > 0 ? (
          <Table>
            <thead>
              <tr>
                <Th>Nome</Th>
                <Th>Categoria</Th>
                <Th>Status</Th>
                <Th>Última Atualização</Th>
                <Th>Ações</Th>
              </tr>
            </thead>
            <tbody>
              {recentProjects.map((project) => (
                <tr key={project.id}>
                  <Td>{project.title}</Td>
                  <Td>{project.category || 'N/A'}</Td>
                  <Td>{project.isActive ? 'Ativo' : 'Inativo'}</Td>
                  <Td>{new Date(project.updatedAt).toLocaleDateString('pt-BR')}</Td>
                  <Td>
                    <ActionButton $variant="view" title="Visualizar">
                      👁️
                    </ActionButton>
                    <ActionButton $variant="edit" title="Editar">
                      ✏️
                    </ActionButton>
                    <ActionButton $variant="delete" title="Excluir">
                      🗑️
                    </ActionButton>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState>Nenhum projeto encontrado</EmptyState>
        )}
      </RecentSection>
    </div>
  );
};

export default Dashboard;
