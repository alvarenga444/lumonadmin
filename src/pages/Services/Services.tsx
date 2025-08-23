import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye, FaCheck, FaTimes } from 'react-icons/fa';
import { contentService } from '../../services/api';
import { IconSelector } from '../../utils/iconSelector';

const ServicesContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.fontSizes['3xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
`;

const AddButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.textInverse};
  border: none;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  cursor: pointer;
  transition: ${({ theme }) => theme.transitions.fast};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  
  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

const ServicesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const ServiceCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadow};
`;

const ServiceHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ServiceTitle = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.fontSizes.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  margin: 0;
  flex: 1;
`;

const ServiceStatus = styled.span<{ $active: boolean }>`
  background: ${({ theme, $active }) => $active ? theme.colors.success + '20' : theme.colors.error + '20'};
  color: ${({ theme, $active }) => $active ? theme.colors.success : theme.colors.error};
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ServiceDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  line-height: 1.5;
`;

const ServiceFeatures = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const FeatureItem = styled.li`
  background: ${({ theme }) => theme.colors.light};
  color: ${({ theme }) => theme.colors.textSecondary};
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
`;

const ServiceActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  justify-content: flex-end;
`;

const ActionButton = styled.button<{ $variant: 'view' | 'edit' | 'delete' }>`
  background: none;
  border: none;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  cursor: pointer;
  transition: ${({ theme }) => theme.transitions.fast};
  color: ${({ theme, $variant }) => {
    switch ($variant) {
      case 'view': return theme.colors.info;
      case 'edit': return theme.colors.warning;
      case 'delete': return theme.colors.error;
      default: return theme.colors.textSecondary;
    }
  }};
  
  &:hover {
    background: ${({ theme, $variant }) => {
      switch ($variant) {
        case 'view': return theme.colors.info + '20';
        case 'edit': return theme.colors.warning + '20';
        case 'delete': return theme.colors.error + '20';
        default: return theme.colors.light;
      }
    }};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xxl};
  color: ${({ theme }) => theme.colors.textSecondary};
  grid-column: 1 / -1;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xxl};
  color: ${({ theme }) => theme.colors.textSecondary};
  grid-column: 1 / -1;
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.xl};
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.textSecondary};
  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: 500;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Input = styled.input`
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  background: ${({ theme }) => theme.colors.bgSecondary};
  color: ${({ theme }) => theme.colors.textPrimary};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const TextArea = styled.textarea`
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  background: ${({ theme }) => theme.colors.bgSecondary};
  color: ${({ theme }) => theme.colors.textPrimary};
  min-height: 100px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing.lg};
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.lg};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  ${({ variant, theme }) => {
    if (variant === 'primary') {
      return `
        background: ${theme.colors.primary};
        color: ${theme.colors.textInverse};
        &:hover { background: ${theme.colors.primaryDark}; }
      `;
    }
    return `
      background: ${theme.colors.bgSecondary};
      color: ${theme.colors.textPrimary};
      border: 1px solid ${theme.colors.border};
      &:hover { background: ${theme.colors.bgTertiary}; }
    `;
  }}
`;

interface Service {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  icon: string;
  order: number;
  isActive: boolean;
  features: string[];
  createdAt: string;
  updatedAt: string;
}

const Services: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isCreating = location.pathname.includes('/new');
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    icon: 'FaBolt',
    features: ['']
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (isCreating) {
      setShowCreateForm(true);
    }
  }, [isCreating]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await contentService.getServices();
      setServices(response.data || []);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar serviços');
      console.error('Erro ao buscar serviços:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este serviço?')) {
      try {
        await contentService.deleteService(id);
        await fetchServices();
      } catch (err: any) {
        alert('Erro ao excluir serviço: ' + err.message);
      }
    }
  };

  const handleToggleStatus = async (service: Service) => {
    try {
      await contentService.updateService(service.id, {
        isActive: !service.isActive
      });
      await fetchServices();
    } catch (err: any) {
      alert('Erro ao atualizar serviço: ' + err.message);
    }
  };

  const handleCloseModal = () => {
    setShowCreateForm(false);
    setFormData({
      title: '',
      description: '',
      shortDescription: '',
      icon: 'FaBolt',
      features: ['']
    });
    if (isCreating) {
      navigate('/admin/services');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;
    setFormData(prev => ({
      ...prev,
      features: newFeatures
    }));
  };

  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, '']
    }));
  };

  const removeFeature = (index: number) => {
    if (formData.features.length > 1) {
      const newFeatures = formData.features.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        features: newFeatures
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('Por favor, preencha os campos obrigatórios.');
      return;
    }

    setIsSubmitting(true);
    try {
      const submitData = {
        ...formData,
        features: formData.features.filter(f => f.trim() !== ''),
        order: services.length + 1,
        isActive: true
      };

      await contentService.createService(submitData);
      await fetchServices();
      handleCloseModal();
      alert('Serviço criado com sucesso!');
    } catch (err: any) {
      alert('Erro ao criar serviço: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ServicesContainer>
        <LoadingState>Carregando serviços...</LoadingState>
      </ServicesContainer>
    );
  }

  if (error) {
    return (
      <ServicesContainer>
        <div style={{ color: 'red', textAlign: 'center', padding: '50px' }}>
          Erro: {error}
        </div>
      </ServicesContainer>
    );
  }

  return (
    <ServicesContainer>
      <Header>
        <Title>Gerenciar Serviços</Title>
        <AddButton onClick={() => setShowCreateForm(true)}>
          ➕
          Novo Serviço
        </AddButton>
      </Header>

      <ServicesGrid>
        {services.length > 0 ? (
          services.map((service, index) => (
            <ServiceCard
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <ServiceHeader>
                <ServiceTitle>{service.title}</ServiceTitle>
                <ServiceStatus $active={service.isActive}>
                  {service.isActive ? '✅' : '❌'}
                  {service.isActive ? 'Ativo' : 'Inativo'}
                </ServiceStatus>
              </ServiceHeader>

              <ServiceDescription>
                {service.description}
              </ServiceDescription>

              {service.features && service.features.length > 0 && (
                <ServiceFeatures>
                  <FeatureList>
                    {service.features.slice(0, 3).map((feature, idx) => (
                      <FeatureItem key={idx}>{feature}</FeatureItem>
                    ))}
                    {service.features.length > 3 && (
                      <FeatureItem>+{service.features.length - 3} mais</FeatureItem>
                    )}
                  </FeatureList>
                </ServiceFeatures>
              )}

              <ServiceActions>
                <ActionButton
                  $variant="view"
                  title="Visualizar"
                  onClick={() => navigate(`/admin/services/${service.id}`)}
                >
                  👁️
                </ActionButton>
                <ActionButton
                  $variant="edit"
                  title="Editar"
                  onClick={() => navigate(`/admin/services/${service.id}/edit`)}
                >
                  ✏️
                </ActionButton>
                <ActionButton
                  $variant="delete"
                  title="Excluir"
                  onClick={() => handleDeleteService(service.id)}
                >
                  🗑️
                </ActionButton>
              </ServiceActions>
            </ServiceCard>
          ))
        ) : (
          <EmptyState>
            <h3>Nenhum serviço encontrado</h3>
            <p>Clique em "Novo Serviço" para começar a adicionar serviços.</p>
          </EmptyState>
        )}
      </ServicesGrid>

      {showCreateForm && (
        <Modal onClick={handleCloseModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Novo Serviço</ModalTitle>
              <CloseButton onClick={handleCloseModal}>×</CloseButton>
            </ModalHeader>

            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Digite o título do serviço"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="shortDescription">Descrição Resumida</Label>
                <Input
                  id="shortDescription"
                  name="shortDescription"
                  type="text"
                  value={formData.shortDescription}
                  onChange={handleInputChange}
                  placeholder="Breve descrição (opcional)"
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="description">Descrição Completa *</Label>
                <TextArea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Descrição detalhada do serviço"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="icon">Ícone</Label>
                <IconSelector
                  value={formData.icon}
                  onChange={(iconName) => setFormData(prev => ({ ...prev, icon: iconName }))}
                  placeholder="Buscar e selecionar ícone..."
                />
              </FormGroup>

              <FormGroup>
                <Label>Características do Serviço</Label>
                {formData.features.map((feature, index) => (
                  <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <Input
                      type="text"
                      value={feature}
                      onChange={(e) => handleFeatureChange(index, e.target.value)}
                      placeholder={`Característica ${index + 1}`}
                      style={{ flex: 1 }}
                    />
                    {formData.features.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeFeature(index)}
                        style={{ 
                          background: '#ef4444', 
                          color: 'white',
                          width: '40px',
                          padding: '8px'
                        }}
                      >
                        🗑️
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={addFeature}
                  variant="secondary"
                  style={{ alignSelf: 'flex-start', marginTop: '8px' }}
                >
                  ➕ Adicionar Característica
                </Button>
              </FormGroup>

              <ButtonGroup>
                <Button type="button" onClick={handleCloseModal} variant="secondary">
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Criando...' : 'Criar Serviço'}
                </Button>
              </ButtonGroup>
            </Form>
          </ModalContent>
        </Modal>
      )}
    </ServicesContainer>
  );
};

export default Services;
