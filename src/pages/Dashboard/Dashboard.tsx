import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaUsers, FaFileAlt, FaImages, FaEye, FaEdit, FaTrash } from 'react-icons/fa';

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
  // Dados mockados para demonstração
  const stats = [
    {
      icon: <FaUsers />,
      color: '#3b82f6',
      number: '12',
      label: 'Usuários Ativos',
    },
    {
      icon: <FaFileAlt />,
      color: '#10b981',
      number: '8',
      label: 'Serviços',
    },
    {
      icon: <FaImages />,
      color: '#f59e0b',
      number: '24',
      label: 'Projetos',
    },
    {
      icon: <FaEye />,
      color: '#8b5cf6',
      number: '1.2k',
      label: 'Visualizações',
    },
  ];

  const recentServices = [
    { id: 1, name: 'Instalações Elétricas', status: 'Ativo', updatedAt: '2024-01-15' },
    { id: 2, name: 'Instalações Hidráulicas', status: 'Ativo', updatedAt: '2024-01-14' },
    { id: 3, name: 'Combate a Incêndio', status: 'Ativo', updatedAt: '2024-01-13' },
  ];

  const recentProjects = [
    { id: 1, name: 'Shopping Center SP', category: 'Comercial', status: 'Concluído', updatedAt: '2024-01-15' },
    { id: 2, name: 'Residencial Jardins', category: 'Residencial', status: 'Em Andamento', updatedAt: '2024-01-14' },
    { id: 3, name: 'Fábrica Industrial', category: 'Industrial', status: 'Planejamento', updatedAt: '2024-01-13' },
  ];

  return (
    <div>
      <DashboardContainer>
        {stats.map((stat, index) => (
          <StatCard
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <RecentSection>
          <SectionTitle>Serviços Recentes</SectionTitle>
          {recentServices.length > 0 ? (
            <Table>
              <thead>
                <tr>
                  <Th>Nome</Th>
                  <Th>Status</Th>
                  <Th>Atualizado</Th>
                  <Th>Ações</Th>
                </tr>
              </thead>
              <tbody>
                {recentServices.map((service) => (
                  <tr key={service.id}>
                    <Td>{service.name}</Td>
                    <Td>
                      <span style={{ 
                        color: '#10b981', 
                        backgroundColor: '#10b98120', 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}>
                        {service.status}
                      </span>
                    </Td>
                    <Td>{service.updatedAt}</Td>
                    <Td>
                      <ActionButton $variant="view" title="Visualizar">
                        <FaEye />
                      </ActionButton>
                      <ActionButton $variant="edit" title="Editar">
                        <FaEdit />
                      </ActionButton>
                      <ActionButton $variant="delete" title="Excluir">
                        <FaTrash />
                      </ActionButton>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState>
              <p>Nenhum serviço encontrado</p>
            </EmptyState>
          )}
        </RecentSection>

        <RecentSection>
          <SectionTitle>Projetos Recentes</SectionTitle>
          {recentProjects.length > 0 ? (
            <Table>
              <thead>
                <tr>
                  <Th>Nome</Th>
                  <Th>Categoria</Th>
                  <Th>Status</Th>
                  <Th>Ações</Th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map((project) => (
                  <tr key={project.id}>
                    <Td>{project.name}</Td>
                    <Td>{project.category}</Td>
                    <Td>
                      <span style={{ 
                        color: project.status === 'Concluído' ? '#10b981' : 
                               project.status === 'Em Andamento' ? '#f59e0b' : '#64748b',
                        backgroundColor: project.status === 'Concluído' ? '#10b98120' : 
                                       project.status === 'Em Andamento' ? '#f59e0b20' : '#64748b20',
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}>
                        {project.status}
                      </span>
                    </Td>
                    <Td>
                      <ActionButton $variant="view" title="Visualizar">
                        <FaEye />
                      </ActionButton>
                      <ActionButton $variant="edit" title="Editar">
                        <FaEdit />
                      </ActionButton>
                      <ActionButton $variant="delete" title="Excluir">
                        <FaTrash />
                      </ActionButton>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState>
              <p>Nenhum projeto encontrado</p>
            </EmptyState>
          )}
        </RecentSection>
      </div>
    </div>
  );
};

export default Dashboard;
