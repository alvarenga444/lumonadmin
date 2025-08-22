import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaEye, FaTimes, FaBuilding, FaHome, FaIndustry } from 'react-icons/fa';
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
  font-size: ${({ theme }) => theme.typography.fontSizes['3xl']};
  color: ${({ theme }) => theme.colors.textPrimary};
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
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
  }
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const ProjectCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadowMd};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const ProjectHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ProjectTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSizes.xl};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const ProjectDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.6;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ProjectMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`;

const CategoryBadge = styled.span<{ $category: string }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  background: ${({ theme, $category }) => {
    switch ($category) {
      case 'residential': return theme.colors.success + '20';
      case 'commercial': return theme.colors.primary + '20';
      case 'industrial': return theme.colors.warning + '20';
      default: return theme.colors.secondary + '20';
    }
  }};
  color: ${({ theme, $category }) => {
    switch ($category) {
      case 'residential': return theme.colors.success;
      case 'commercial': return theme.colors.primary;
      case 'industrial': return theme.colors.warning;
      default: return theme.colors.secondary;
    }
  }};
`;

const ProjectStatus = styled.span<{ $isActive: boolean }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  background: ${({ theme, $isActive }) => $isActive ? theme.colors.success + '20' : theme.colors.error + '20'};
  color: ${({ theme, $isActive }) => $isActive ? theme.colors.success : theme.colors.error};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ActionButton = styled.button<{ $variant: 'edit' | 'delete' | 'view' }>`
  background: none;
  border: none;
  color: ${({ theme, $variant }) => {
    switch ($variant) {
      case 'edit': return theme.colors.warning;
      case 'delete': return theme.colors.error;
      case 'view': return theme.colors.info;
      default: return theme.colors.textSecondary;
    }
  }};
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.xs};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme, $variant }) => {
      switch ($variant) {
        case 'edit': return theme.colors.warning + '10';
        case 'delete': return theme.colors.error + '10';
        case 'view': return theme.colors.info + '10';
        default: theme.colors.bgSecondary;
      }
    }};
  }
`;

// Modal Styles
const Modal = styled(motion.div)`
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
  padding: ${({ theme }) => theme.spacing.lg};
`;

const ModalContent = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.xl};
  width: 100%;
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
  font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`;

const CloseButton = styled.button`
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

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
`;

const Input = styled.input`
  padding: ${({ theme }) => theme.spacing.md};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primary}20;
  }
`;

const Textarea = styled.textarea`
  padding: ${({ theme }) => theme.spacing.md};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  min-height: 100px;
  resize: vertical;
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primary}20;
  }
`;

const Select = styled.select`
  padding: ${({ theme }) => theme.spacing.md};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  transition: ${({ theme }) => theme.transitions.fast};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primary}20;
  }
`;

const FormActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing.lg};
`;

const Button = styled.button<{ $variant: 'primary' | 'secondary' | 'danger' }>`
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  cursor: pointer;
  transition: ${({ theme }) => theme.transitions.fast};

  background: ${({ theme, $variant }) => {
    switch ($variant) {
      case 'primary': return theme.colors.primary;
      case 'secondary': return theme.colors.secondary;
      case 'danger': return theme.colors.error;
      default: return theme.colors.border;
    }
  }};

  color: ${({ theme, $variant }) => {
    switch ($variant) {
      case 'primary': return theme.colors.textInverse;
      case 'secondary': return theme.colors.textInverse;
      case 'danger': return theme.colors.textInverse;
      default: return theme.colors.textPrimary;
    }
  }};

  &:hover {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xxl};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'residential': return <FaHome />;
    case 'commercial': return <FaBuilding />;
    case 'industrial': return <FaIndustry />;
    default: return <FaBuilding />;
  }
};

interface Project {
  id: string;
  title: string;
  description?: string;
  client?: string;
  location?: string;
  category?: string;
  imageUrls: string[];
  completedAt?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectFormData {
  title: string;
  description: string;
  client: string;
  location: string;
  category: string;
  completedAt: string;
  order: number;
  isActive: boolean;
}

const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>({
    title: '',
    description: '',
    client: '',
    location: '',
    category: 'commercial',
    completedAt: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await contentService.getProjects();
      setProjects(response.data || []);
    } catch (error) {
      console.error('Erro ao buscar projetos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingProject) {
        await contentService.updateProject(editingProject.id, formData);
      } else {
        await contentService.createProject(formData);
      }
      
      setShowModal(false);
      setEditingProject(null);
      resetForm();
      fetchProjects();
    } catch (error) {
      console.error('Erro ao salvar projeto:', error);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description || '',
      client: project.client || '',
      location: project.location || '',
      category: project.category || 'commercial',
      completedAt: project.completedAt || '',
      order: project.order,
      isActive: project.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este projeto?')) {
      try {
        await contentService.deleteProject(id);
        fetchProjects();
      } catch (error) {
        console.error('Erro ao excluir projeto:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      client: '',
      location: '',
      category: 'commercial',
      completedAt: '',
      order: 0,
      isActive: true,
    });
  };

  const openCreateModal = () => {
    setEditingProject(null);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProject(null);
    resetForm();
  };

  if (loading) {
    return (
      <ProjectsContainer>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Carregando projetos...
        </div>
      </ProjectsContainer>
    );
  }

  return (
    <ProjectsContainer>
      <Header>
        <Title>Gestão de Projetos</Title>
        <AddButton onClick={openCreateModal}>
          <FaPlus />
          Novo Projeto
        </AddButton>
      </Header>

      {projects.length === 0 ? (
        <EmptyState>
          <h3>Nenhum projeto cadastrado</h3>
          <p>Clique em "Novo Projeto" para começar</p>
        </EmptyState>
      ) : (
        <ProjectsGrid>
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ProjectHeader>
                <div>
                  <ProjectTitle>{project.title}</ProjectTitle>
                  {project.client && (
                    <p style={{ color: '#64748b', fontSize: '14px' }}>
                      Cliente: {project.client}
                    </p>
                  )}
                </div>
                <ActionButtons>
                  <ActionButton $variant="view" title="Visualizar">
                    <FaEye />
                  </ActionButton>
                  <ActionButton $variant="edit" title="Editar" onClick={() => handleEdit(project)}>
                    <FaEdit />
                  </ActionButton>
                  <ActionButton $variant="delete" title="Excluir" onClick={() => handleDelete(project.id)}>
                    <FaTrash />
                  </ActionButton>
                </ActionButtons>
              </ProjectHeader>

              {project.description && (
                <ProjectDescription>{project.description}</ProjectDescription>
              )}

              <ProjectMeta>
                <MetaItem>
                  <span>📍</span>
                  {project.location || 'Local não informado'}
                </MetaItem>
                
                <MetaItem>
                  <span>🏗️</span>
                  <CategoryBadge $category={project.category || 'commercial'}>
                    {getCategoryIcon(project.category || 'commercial')}
                    {' '}
                    {project.category === 'residential' ? 'Residencial' :
                     project.category === 'commercial' ? 'Comercial' :
                     project.category === 'industrial' ? 'Industrial' : 'Comercial'}
                  </CategoryBadge>
                </MetaItem>

                {project.completedAt && (
                  <MetaItem>
                    <span>📅</span>
                    Concluído em: {project.completedAt}
                  </MetaItem>
                )}
              </ProjectMeta>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                paddingTop: '16px',
                borderTop: '1px solid #f1f5f9'
              }}>
                <ProjectStatus $isActive={project.isActive}>
                  {project.isActive ? 'Ativo' : 'Inativo'}
                </ProjectStatus>
                <span style={{ color: '#64748b', fontSize: '14px' }}>
                  Ordem: {project.order}
                </span>
              </div>
            </ProjectCard>
          ))}
        </ProjectsGrid>
      )}

      <AnimatePresence>
        {showModal && (
          <Modal
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <ModalContent onClick={(e) => e.stopPropagation()}>
              <ModalHeader>
                <ModalTitle>
                  {editingProject ? 'Editar Projeto' : 'Novo Projeto'}
                </ModalTitle>
                <CloseButton onClick={closeModal}>
                  <FaTimes />
                </CloseButton>
              </ModalHeader>

              <Form onSubmit={handleSubmit}>
                <FormGroup>
                  <Label>Título *</Label>
                  <Input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Cliente</Label>
                  <Input
                    type="text"
                    value={formData.client}
                    onChange={(e) => setFormData(prev => ({ ...prev, client: e.target.value }))}
                    placeholder="Nome do cliente"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Localização</Label>
                  <Input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Cidade, Estado"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Categoria</Label>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="residential">Residencial</option>
                    <option value="commercial">Comercial</option>
                    <option value="industrial">Industrial</option>
                  </Select>
                </FormGroup>

                <FormGroup>
                  <Label>Descrição</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Descrição detalhada do projeto"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Data de Conclusão</Label>
                  <Input
                    type="date"
                    value={formData.completedAt}
                    onChange={(e) => setFormData(prev => ({ ...prev, completedAt: e.target.value }))}
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Ordem</Label>
                  <Input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    min="0"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    />
                    {' '}Projeto Ativo
                  </Label>
                </FormGroup>

                <FormActions>
                  <Button type="button" $variant="secondary" onClick={closeModal}>
                    Cancelar
                  </Button>
                  <Button type="submit" $variant="primary">
                    {editingProject ? 'Atualizar' : 'Criar'} Projeto
                  </Button>
                </FormActions>
              </Form>
            </ModalContent>
          </Modal>
        )}
      </AnimatePresence>
    </ProjectsContainer>
  );
};

export default Projects;
