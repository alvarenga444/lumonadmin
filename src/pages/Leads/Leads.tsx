import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FaEnvelope, 
  FaUser, 
  FaPhone, 
  FaTag, 
  FaComment, 
  FaEye, 
  FaEyeSlash,
  FaTrash,
  FaEdit,
  FaCheck,
  FaTimes,
  FaClock,
  FaCalendarAlt
} from 'react-icons/fa';
import { api } from '../../services/api';

interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  readAt?: Date;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  notes?: string;
  source?: string;
  createdAt: Date;
  updatedAt: Date;
}

const Container = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e5e7eb;

  h1 {
    font-size: 2rem;
    color: #1f2937;
    margin: 0;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div<{ variant?: 'primary' | 'success' | 'warning' | 'danger' }>`
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${({ variant }) => {
    switch (variant) {
      case 'primary': return '#3b82f6';
      case 'success': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'danger': return '#ef4444';
      default: return '#6b7280';
    }
  }};

  .number {
    font-size: 2rem;
    font-weight: bold;
    color: #1f2937;
    margin-bottom: 5px;
  }

  .label {
    color: #6b7280;
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`;

const Filters = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const FilterButton = styled.button<{ active?: boolean }>`
  padding: 8px 16px;
  border: 2px solid ${({ active }) => active ? '#3b82f6' : '#d1d5db'};
  background: ${({ active }) => active ? '#3b82f6' : 'white'};
  color: ${({ active }) => active ? 'white' : '#374151'};
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    border-color: #3b82f6;
    background: ${({ active }) => active ? '#2563eb' : '#f3f4f6'};
  }
`;

const LeadsGrid = styled.div`
  display: grid;
  gap: 15px;
`;

const LeadCard = styled.div<{ isRead: boolean }>`
  background: white;
  border: 2px solid ${({ isRead }) => isRead ? '#e5e7eb' : '#3b82f6'};
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s;
  position: relative;

  &:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }

  ${({ isRead }) => !isRead && `
    background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%);
    border-color: #3b82f6;
  `}
`;

const LeadHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
`;

const LeadInfo = styled.div`
  flex: 1;
`;

const LeadName = styled.h3<{ isRead: boolean }>`
  font-size: 1.1rem;
  color: ${({ isRead }) => isRead ? '#374151' : '#1f2937'};
  margin: 0 0 5px 0;
  font-weight: ${({ isRead }) => isRead ? '500' : '600'};
`;

const LeadMeta = styled.div`
  display: flex;
  gap: 15px;
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 10px;
`;

const LeadActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button<{ variant?: 'primary' | 'success' | 'danger' }>`
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 5px;

  background: ${({ variant }) => {
    switch (variant) {
      case 'primary': return '#3b82f6';
      case 'success': return '#10b981';
      case 'danger': return '#ef4444';
      default: return '#6b7280';
    }
  }};
  color: white;

  &:hover {
    opacity: 0.8;
    transform: translateY(-1px);
  }
`;

const LeadContent = styled.div`
  margin-bottom: 15px;
`;

const LeadSubject = styled.h4`
  font-size: 1rem;
  color: #374151;
  margin: 0 0 10px 0;
  font-weight: 600;
`;

const LeadMessage = styled.p`
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const LeadFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #e5e7eb;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: capitalize;
  
  background: ${({ status }) => {
    switch (status) {
      case 'new': return '#dbeafe';
      case 'contacted': return '#fef3c7';
      case 'qualified': return '#d1fae5';
      case 'converted': return '#dcfce7';
      case 'lost': return '#fee2e2';
      default: return '#f3f4f6';
    }
  }};
  
  color: ${({ status }) => {
    switch (status) {
      case 'new': return '#1e40af';
      case 'contacted': return '#92400e';
      case 'qualified': return '#065f46';
      case 'converted': return '#166534';
      case 'lost': return '#991b1b';
      default: return '#374151';
    }
  }};
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;

  h3 {
    font-size: 1.5rem;
    margin-bottom: 10px;
    color: #374151;
  }

  p {
    font-size: 1.1rem;
    margin-bottom: 20px;
  }
`;

const Leads: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    new: 0,
    contacted: 0,
    qualified: 0,
    converted: 0,
    lost: 0,
  });
  const [filter, setFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  useEffect(() => {
    fetchLeads();
    fetchStats();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const response = await api.get('/leads');
      setLeads(response.data);
    } catch (error) {
      console.error('Erro ao carregar leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/leads/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const markAsRead = async (leadId: string) => {
    try {
      await api.patch(`/leads/${leadId}/read`);
      setLeads(prev => prev.map(lead => 
        lead.id === leadId 
          ? { ...lead, isRead: true, readAt: new Date() }
          : lead
      ));
      fetchStats();
    } catch (error) {
      console.error('Erro ao marcar como lido:', error);
    }
  };

  const updateStatus = async (leadId: string, status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost') => {
    try {
      await api.patch(`/leads/${leadId}/status`, { status });
      setLeads(prev => prev.map(lead => 
        lead.id === leadId ? { ...lead, status } : lead
      ));
      fetchStats();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const deleteLead = async (leadId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este lead?')) return;
    
    try {
      await api.delete(`/leads/${leadId}`);
      setLeads(prev => prev.filter(lead => lead.id !== leadId));
      fetchStats();
    } catch (error) {
      console.error('Erro ao excluir lead:', error);
    }
  };

  const filteredLeads = leads.filter(lead => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !lead.isRead;
    return lead.status === filter;
  });

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Container>
        <div>Carregando...</div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <h1>Novos Leads</h1>
      </Header>

      <StatsGrid>
        <StatCard variant="primary">
          <div className="number">{stats.total}</div>
          <div className="label">Total de Leads</div>
        </StatCard>
        <StatCard variant="warning">
          <div className="number">{stats.unread}</div>
          <div className="label">Não Lidos</div>
        </StatCard>
        <StatCard variant="success">
          <div className="number">{stats.new}</div>
          <div className="label">Novos</div>
        </StatCard>
        <StatCard>
          <div className="number">{stats.contacted}</div>
          <div className="label">Contactados</div>
        </StatCard>
        <StatCard variant="success">
          <div className="number">{stats.qualified}</div>
          <div className="label">Qualificados</div>
        </StatCard>
        <StatCard variant="success">
          <div className="number">{stats.converted}</div>
          <div className="label">Convertidos</div>
        </StatCard>
        <StatCard variant="danger">
          <div className="number">{stats.lost}</div>
          <div className="label">Perdidos</div>
        </StatCard>
      </StatsGrid>

      <Filters>
        <FilterButton 
          active={filter === 'all'} 
          onClick={() => setFilter('all')}
        >
          Todos
        </FilterButton>
        <FilterButton 
          active={filter === 'unread'} 
          onClick={() => setFilter('unread')}
        >
          Não Lidos
        </FilterButton>
        <FilterButton 
          active={filter === 'new'} 
          onClick={() => setFilter('new')}
        >
          Novos
        </FilterButton>
        <FilterButton 
          active={filter === 'contacted'} 
          onClick={() => setFilter('contacted')}
        >
          Contactados
        </FilterButton>
        <FilterButton 
          active={filter === 'qualified'} 
          onClick={() => setFilter('qualified')}
        >
          Qualificados
        </FilterButton>
        <FilterButton 
          active={filter === 'converted'} 
          onClick={() => setFilter('converted')}
        >
          Convertidos
        </FilterButton>
        <FilterButton 
          active={filter === 'lost'} 
          onClick={() => setFilter('lost')}
        >
          Perdidos
        </FilterButton>
      </Filters>

      {filteredLeads.length === 0 ? (
        <EmptyState>
          <h3>Nenhum lead encontrado</h3>
          <p>Não há leads para exibir com os filtros selecionados.</p>
        </EmptyState>
      ) : (
        <LeadsGrid>
          {filteredLeads.map((lead) => (
            <LeadCard key={lead.id} isRead={lead.isRead}>
              <LeadHeader>
                <LeadInfo>
                  <LeadName isRead={lead.isRead}>
                    {lead.fullName}
                  </LeadName>
                  <LeadMeta>
                    <span>
                      <FaEnvelope style={{ marginRight: '5px' }} />
                      {lead.email}
                    </span>
                    {lead.phone && (
                      <span>
                        <FaPhone style={{ marginRight: '5px' }} />
                        {lead.phone}
                      </span>
                    )}
                    <span>
                      <FaClock style={{ marginRight: '5px' }} />
                      {formatDate(lead.createdAt)}
                    </span>
                  </LeadMeta>
                </LeadInfo>
                <LeadActions>
                  {!lead.isRead && (
                    <ActionButton 
                      variant="primary"
                      onClick={() => markAsRead(lead.id)}
                      title="Marcar como lido"
                    >
                      <FaEye />
                      Lido
                    </ActionButton>
                  )}
                  <ActionButton 
                    variant="danger"
                    onClick={() => deleteLead(lead.id)}
                    title="Excluir lead"
                  >
                    <FaTrash />
                  </ActionButton>
                </LeadActions>
              </LeadHeader>

              <LeadContent>
                <LeadSubject>
                  <FaTag style={{ marginRight: '8px', color: '#6b7280' }} />
                  {lead.subject}
                </LeadSubject>
                <LeadMessage>
                  <FaComment style={{ marginRight: '8px', color: '#6b7280' }} />
                  {lead.message}
                </LeadMessage>
              </LeadContent>

              <LeadFooter>
                <StatusBadge status={lead.status}>
                  {lead.status === 'new' && 'Novo'}
                  {lead.status === 'contacted' && 'Contactado'}
                  {lead.status === 'qualified' && 'Qualificado'}
                  {lead.status === 'converted' && 'Convertido'}
                  {lead.status === 'lost' && 'Perdido'}
                </StatusBadge>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead.id, e.target.value)}
                    style={{
                      padding: '4px 8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      fontSize: '0.8rem'
                    }}
                  >
                    <option value="new">Novo</option>
                    <option value="contacted">Contactado</option>
                    <option value="qualified">Qualificado</option>
                    <option value="converted">Convertido</option>
                    <option value="lost">Perdido</option>
                  </select>
                </div>
              </LeadFooter>
            </LeadCard>
          ))}
        </LeadsGrid>
      )}
    </Container>
  );
};

export default Leads;
