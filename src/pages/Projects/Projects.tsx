import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { contentService } from '../../services/api';

const ProjectsContainer = styled.div`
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

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const ProjectCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadow};
`;

const ProjectImageContainer = styled.div`
  width: 100%;
  height: 200px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  overflow: hidden;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.bgSecondary};
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const ProjectImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ImagePlaceholder = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textTertiary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  text-align: center;
  padding: ${({ theme }) => theme.spacing.md};
`;

const ImageUploadButton = styled.button`
  position: absolute;
  bottom: ${({ theme }) => theme.spacing.sm};
  right: ${({ theme }) => theme.spacing.sm};
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
  
  ${ProjectImageContainer}:hover & {
    opacity: 1;
  }
`;

const ProjectHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ProjectTitle = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${({ theme }) => theme.typography.fontSizes.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  margin: 0;
  flex: 1;
`;

const ProjectStatus = styled.span<{ $active: boolean }>`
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

const ProjectDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  line-height: 1.5;
`;

const ProjectMeta = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const MetaItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const MetaLabel = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MetaValue = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`;

const CategoryBadge = styled.span<{ $category: string }>`
  background: ${({ theme, $category }) => {
    switch ($category) {
      case 'residential': return theme.colors.primary + '20';
      case 'commercial': return theme.colors.warning + '20';
      case 'industrial': return theme.colors.info + '20';
      default: return theme.colors.bgSecondary;
    }
  }};
  color: ${({ theme, $category }) => {
    switch ($category) {
      case 'residential': return theme.colors.primary;
      case 'commercial': return theme.colors.warning;
      case 'industrial': return theme.colors.info;
      default: return theme.colors.textSecondary;
    }
  }};
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ProjectFeatures = styled.div`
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
  background: ${({ theme }) => theme.colors.bgSecondary};
  color: ${({ theme }) => theme.colors.textSecondary};
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
`;

const ProjectActions = styled.div`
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
        default: return theme.colors.bgSecondary;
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

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'residential': return '🏠';
    case 'commercial': return '🏢';
    case 'industrial': return '🏭';
    default: return '🏢';
  }
};

const getCategoryLabel = (category: string) => {
  switch (category) {
    case 'residential': return 'Residencial';
    case 'commercial': return 'Comercial';
    case 'industrial': return 'Industrial';
    default: return 'Outro';
  }
};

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

const Select = styled.select`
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

interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  client: string;
  location: string;
  completedAt: string;
  isActive: boolean;
  order: number;
  imageUrls: string[];
  features: string[];
  createdAt: string;
  updatedAt: string;
}

const Projects: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isCreating = location.pathname.includes('/new');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'commercial',
    client: '',
    location: '',
    completedAt: '',
    features: ['']
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (isCreating) {
      setShowCreateForm(true);
    }
  }, [isCreating]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await contentService.getProjects();
      setProjects(response.data || []);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar projetos');
      console.error('Erro ao buscar projetos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este projeto?')) {
      try {
        await contentService.deleteProject(id);
        await fetchProjects();
      } catch (err: any) {
        alert('Erro ao excluir projeto: ' + err.message);
      }
    }
  };

  const handleToggleStatus = async (project: Project) => {
    try {
      await contentService.updateProject(project.id, {
        isActive: !project.isActive
      });
      await fetchProjects();
    } catch (err: any) {
      alert('Erro ao atualizar projeto: ' + err.message);
    }
  };

  const handleCloseModal = () => {
    setShowCreateForm(false);
    setFormData({
      title: '',
      description: '',
      category: 'commercial',
      client: '',
      location: '',
      completedAt: '',
      features: ['']
    });
    if (isCreating) {
      navigate('/admin/projects');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.client.trim()) {
      alert('Por favor, preencha os campos obrigatórios.');
      return;
    }

    setIsSubmitting(true);
    try {
      const submitData = {
        ...formData,
        features: formData.features.filter(f => f.trim() !== ''),
        order: projects.length + 1,
        isActive: true
      };

      await contentService.createProject(submitData);
      await fetchProjects();
      handleCloseModal();
      alert('Projeto criado com sucesso!');
    } catch (err: any) {
      alert('Erro ao criar projeto: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = async (projectId: string, files: FileList) => {
    try {
      const formData = new FormData();
      formData.append('projectId', projectId);
      
      Array.from(files).forEach((file, index) => {
        formData.append('images', file);
      });

      const response = await fetch(`${process.env.REACT_APP_API_URL}/uploads/project-images`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        
        // Atualizar as URLs das imagens no projeto
        const imageUrls = result.images.map((img: any) => img.url);
        await contentService.updateProject(projectId, { imageUrls });
        
        // Recarregar os projetos
        await fetchProjects();
        alert('Imagens enviadas com sucesso!');
      } else {
        throw new Error('Erro ao fazer upload das imagens');
      }
    } catch (err: any) {
      alert('Erro ao fazer upload das imagens: ' + err.message);
    }
  };

  const renderProjectImage = (project: Project) => {
    if (project.imageUrls && project.imageUrls.length > 0) {
      return (
        <ProjectImage src={project.imageUrls[0]} alt={project.title} />
      );
    }
    
    return (
      <ImagePlaceholder>
        <div>📷</div>
        <div>Imagem do Projeto</div>
        <div>{project.title}</div>
      </ImagePlaceholder>
    );
  };

  if (loading) {
    return (
      <ProjectsContainer>
        <LoadingState>Carregando projetos...</LoadingState>
      </ProjectsContainer>
    );
  }

  if (error) {
    return (
      <ProjectsContainer>
        <div style={{ color: 'red', textAlign: 'center', padding: '50px' }}>
          Erro: {error}
        </div>
      </ProjectsContainer>
    );
  }

  return (
    <ProjectsContainer>
      <Header>
        <Title>Gerenciar Projetos</Title>
        <AddButton onClick={() => setShowCreateForm(true)}>
          ➕
          Novo Projeto
        </AddButton>
      </Header>

      <ProjectsGrid>
        {projects.length > 0 ? (
          projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <ProjectImageContainer>
                {renderProjectImage(project)}
                <ImageUploadButton
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.multiple = true;
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const files = (e.target as HTMLInputElement).files;
                      if (files) {
                        handleImageUpload(project.id, files);
                      }
                    };
                    input.click();
                  }}
                >
                  📷
                </ImageUploadButton>
              </ProjectImageContainer>

              <ProjectHeader>
                <ProjectTitle>{project.title}</ProjectTitle>
                <ProjectStatus $active={project.isActive}>
                  {project.isActive ? '✅' : '❌'}
                  {project.isActive ? 'Ativo' : 'Inativo'}
                </ProjectStatus>
              </ProjectHeader>

              <ProjectDescription>
                {project.description}
              </ProjectDescription>

              <ProjectMeta>
                <MetaItem>
                  <MetaLabel>Cliente</MetaLabel>
                  <MetaValue>{project.client}</MetaValue>
                </MetaItem>
                <MetaItem>
                  <MetaLabel>Localização</MetaLabel>
                  <MetaValue>{project.location}</MetaValue>
                </MetaItem>
                <MetaItem>
                  <MetaLabel>Categoria</MetaLabel>
                  <CategoryBadge $category={project.category}>
                    {getCategoryIcon(project.category)}
                    {getCategoryLabel(project.category)}
                  </CategoryBadge>
                </MetaItem>
                <MetaItem>
                  <MetaLabel>Concluído em</MetaLabel>
                  <MetaValue>
                    {new Date(project.completedAt).toLocaleDateString('pt-BR')}
                  </MetaValue>
                </MetaItem>
              </ProjectMeta>

              {project.features && project.features.length > 0 && (
                <ProjectFeatures>
                  <FeatureList>
                    {project.features.slice(0, 3).map((feature, idx) => (
                      <FeatureItem key={idx}>{feature}</FeatureItem>
                    ))}
                    {project.features.length > 3 && (
                      <FeatureItem>+{project.features.length - 3} mais</FeatureItem>
                    )}
                  </FeatureList>
                </ProjectFeatures>
              )}

              <ProjectActions>
                <ActionButton
                  $variant="view"
                  title="Visualizar"
                  onClick={() => navigate(`/admin/projects/${project.id}`)}
                >
                  👁️
                </ActionButton>
                <ActionButton
                  $variant="edit"
                  title="Editar"
                  onClick={() => navigate(`/admin/projects/${project.id}/edit`)}
                >
                  ✏️
                </ActionButton>
                <ActionButton
                  $variant="delete"
                  title="Excluir"
                  onClick={() => handleDeleteProject(project.id)}
                >
                  🗑️
                </ActionButton>
              </ProjectActions>
            </ProjectCard>
          ))
        ) : (
          <EmptyState>
            <h3>Nenhum projeto encontrado</h3>
            <p>Clique em "Novo Projeto" para começar a adicionar projetos.</p>
          </EmptyState>
        )}
      </ProjectsGrid>

      {showCreateForm && (
        <Modal onClick={handleCloseModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Novo Projeto</ModalTitle>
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
                  placeholder="Digite o título do projeto"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="client">Cliente *</Label>
                <Input
                  id="client"
                  name="client"
                  type="text"
                  value={formData.client}
                  onChange={handleInputChange}
                  placeholder="Nome do cliente"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="location">Localização</Label>
                <Input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Local do projeto"
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="category">Categoria</Label>
                <Select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  <option value="residential">Residencial</option>
                  <option value="commercial">Comercial</option>
                  <option value="industrial">Industrial</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="completedAt">Data de Conclusão</Label>
                <Input
                  id="completedAt"
                  name="completedAt"
                  type="date"
                  value={formData.completedAt}
                  onChange={handleInputChange}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="description">Descrição *</Label>
                <TextArea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Descrição detalhada do projeto"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Características do Projeto</Label>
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
                  {isSubmitting ? 'Criando...' : 'Criar Projeto'}
                </Button>
              </ButtonGroup>
            </Form>
          </ModalContent>
        </Modal>
      )}
    </ProjectsContainer>
  );
};

export default Projects;
