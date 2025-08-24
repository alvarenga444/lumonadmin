import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaEdit, FaTrash, FaPlus, FaUpload, FaSave, FaTimes } from 'react-icons/fa';

interface CompanyContent {
  id: string;
  type: 'history' | 'values' | 'timeline' | 'historical_image';
  title: string;
  description?: string;
  imageUrl?: string;
  year?: number;
  order: number;
  isActive: boolean;
}

interface CompanyData {
  history: CompanyContent | null;
  values: CompanyContent[];
  timeline: CompanyContent[];
  historicalImage: CompanyContent | null;
}

const CompanyPage: React.FC = () => {
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<CompanyContent | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'values' as CompanyContent['type'],
    title: '',
    description: '',
    year: undefined as number | undefined,
    order: 0
  });

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/company-content/public`);
      const data = await response.json();
      setCompanyData(data);
    } catch (error) {
      console.error('Erro ao buscar dados da empresa:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingItem) {
        // Atualizar item existente
        await fetch(`${process.env.REACT_APP_API_URL}/company-content/${editingItem.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify(formData)
        });
      } else {
        // Criar novo item
        await fetch(`${process.env.REACT_APP_API_URL}/company-content`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify(formData)
        });
      }
      
      setShowForm(false);
      setEditingItem(null);
      setFormData({ type: 'values', title: '', description: '', year: undefined, order: 0 });
      fetchCompanyData();
    } catch (error) {
      console.error('Erro ao salvar:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este item?')) {
      try {
        await fetch(`${process.env.REACT_APP_API_URL}/company-content/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          }
        });
        fetchCompanyData();
      } catch (error) {
        console.error('Erro ao excluir:', error);
      }
    }
  };

  const handleEdit = (item: CompanyContent) => {
    setEditingItem(item);
    setFormData({
      type: item.type,
      title: item.title,
      description: item.description || '',
      year: item.year,
      order: item.order
    });
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      await fetch(`${process.env.REACT_APP_API_URL}/company-content/upload-historical-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        },
        body: formData
      });
      fetchCompanyData();
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
    }
  };

  if (loading) {
    return <LoadingContainer>Carregando...</LoadingContainer>;
  }

  return (
    <Container>
      <Header>
        <Title>Gerenciar Conteúdo da Empresa</Title>
        <AddButton onClick={() => setShowForm(true)}>
          <FaPlus /> Adicionar Item
        </AddButton>
      </Header>

      {/* Formulário */}
      {showForm && (
        <Modal>
          <FormContainer>
            <FormTitle>Adicionar Item</FormTitle>
            <form onSubmit={handleSubmit}>
              <FormGroup>
                <FormLabel>Tipo</FormLabel>
                <FormSelect
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  required
                >
                  <option value="history">História</option>
                  <option value="values">Valores</option>
                  <option value="timeline">Trajetória</option>
                </FormSelect>
              </FormGroup>

              <FormGroup>
                <FormLabel>Título</FormLabel>
                <FormInput
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Digite o título"
                  required
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>Descrição</FormLabel>
                <FormTextarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Digite a descrição"
                  required
                />
              </FormGroup>

              {formData.type === 'timeline' && (
                <FormGroup>
                  <FormLabel>Ano</FormLabel>
                  <FormInput
                    type="number"
                    value={formData.year || ''}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    placeholder="Digite o ano"
                    required
                  />
                </FormGroup>
              )}

              <FormGroup>
                <FormLabel>Ordem</FormLabel>
                <FormInput
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                  placeholder="Digite a ordem"
                  required
                />
              </FormGroup>

              <FormActions>
                <SaveButton type="submit">
                  <FaSave /> Salvar
                </SaveButton>
                <CancelButton type="button" onClick={() => setShowForm(false)}>
                  Cancelar
                </CancelButton>
              </FormActions>
            </form>
          </FormContainer>
        </Modal>
      )}

      {/* Seção História */}
      <Section>
        <SectionTitle>Nossa História</SectionTitle>
        {companyData?.history ? (
          <HistoryCard>
            <HistoryContent>
              <h4>{companyData.history.title}</h4>
              <p>{companyData.history.description}</p>
            </HistoryContent>
            <ActionButtons>
              <EditButton onClick={() => handleEdit(companyData.history!)}>
                <FaEdit />
              </EditButton>
            </ActionButtons>
          </HistoryCard>
        ) : (
          <EmptyState>
            <p>Nenhuma história configurada</p>
            <AddButton onClick={() => {
              setFormData({ type: 'history', title: 'Nossa História', description: '', year: undefined, order: 0 });
              setShowForm(true);
            }}>
              <FaPlus /> Adicionar História
            </AddButton>
          </EmptyState>
        )}
      </Section>

      {/* Seção Imagem Histórica */}
      <Section>
        <SectionTitle>Imagem Histórica</SectionTitle>
        {companyData?.historicalImage ? (
          <ImageCard>
            <img src={companyData.historicalImage.imageUrl} alt="Imagem Histórica" />
            <ActionButtons>
              <EditButton onClick={() => handleEdit(companyData.historicalImage!)}>
                <FaEdit />
              </EditButton>
            </ActionButtons>
          </ImageCard>
        ) : (
          <EmptyState>
            <p>Nenhuma imagem histórica configurada</p>
            <UploadButton>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
                id="historical-image-upload"
              />
              <label htmlFor="historical-image-upload">
                <FaUpload /> Fazer Upload
              </label>
            </UploadButton>
          </EmptyState>
        )}
      </Section>

      {/* Seção Valores */}
      <Section>
        <SectionTitle>Nossos Valores</SectionTitle>
        <ValuesGrid>
          {companyData?.values && companyData.values.length > 0 ? (
            companyData.values.map((value) => (
              <ValueCard key={value.id}>
                <ValueContent>
                  <h4>{value.title}</h4>
                  <p>{value.description}</p>
                </ValueContent>
                <ActionButtons>
                  <EditButton onClick={() => handleEdit(value)}>
                    <FaEdit />
                  </EditButton>
                  <DeleteButton onClick={() => handleDelete(value.id)}>
                    <FaTrash />
                  </DeleteButton>
                </ActionButtons>
              </ValueCard>
            ))
          ) : (
            <EmptyState>
              <p>Nenhum valor configurado</p>
              <AddButton onClick={() => {
                setFormData({ type: 'values', title: '', description: '', year: undefined, order: 0 });
                setShowForm(true);
              }}>
                <FaPlus /> Adicionar Valor
              </AddButton>
            </EmptyState>
          )}
        </ValuesGrid>
      </Section>

      {/* Seção Trajetória */}
      <Section>
        <SectionTitle>Nossa Trajetória</SectionTitle>
        <TimelineContainer>
          {companyData?.timeline && companyData.timeline.length > 0 ? (
            companyData.timeline.map((item) => (
              <TimelineItem key={item.id}>
                <TimelineContent>
                  <Year>{item.year}</Year>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </TimelineContent>
                <ActionButtons>
                  <EditButton onClick={() => handleEdit(item)}>
                    <FaEdit />
                  </EditButton>
                  <DeleteButton onClick={() => handleDelete(item.id)}>
                    <FaTrash />
                  </DeleteButton>
                </ActionButtons>
              </TimelineItem>
            ))
          ) : (
            <EmptyState>
              <p>Nenhum evento na trajetória configurado</p>
              <AddButton onClick={() => {
                setFormData({ type: 'timeline', title: '', description: '', year: new Date().getFullYear(), order: 0 });
                setShowForm(true);
              }}>
                <FaPlus /> Adicionar Evento
              </AddButton>
            </EmptyState>
          )}
        </TimelineContainer>
      </Section>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  
  @media (max-width: 768px) {
    padding: 1rem;
  }
  
  @media (max-width: 480px) {
    padding: 0.5rem;
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
`;

const Title = styled.h1`
  font-size: 2rem;
  color: #333;
  
  @media (max-width: 768px) {
    font-size: 1.5rem;
    text-align: center;
  }
`;

const AddButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  white-space: nowrap;
  
  &:hover {
    background: #0056b3;
  }
  
  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
  }
`;

const Section = styled.div`
  margin-bottom: 3rem;
  padding: 2rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  
  @media (max-width: 768px) {
    padding: 1rem;
    margin-bottom: 2rem;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #007bff;
  padding-bottom: 0.5rem;
`;

const HistoryCard = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
`;

const HistoryContent = styled.div`
  flex: 1;
  
  h4 {
    margin: 0 0 0.5rem 0;
    color: #333;
  }
  
  p {
    margin: 0;
    color: #666;
    line-height: 1.6;
  }
`;

const ImageCard = styled.div`
  position: relative;
  
  img {
    max-width: 100%;
    height: auto;
    border-radius: 0.5rem;
  }
`;

const ValuesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const ValueCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  position: relative;
  
  @media (max-width: 768px) {
    padding: 1rem;
  }
`;

const ValueContent = styled.div`
  h4 {
    font-size: 1.2rem;
    margin-bottom: 0.8rem;
    color: #333;
    
    @media (max-width: 768px) {
      font-size: 1.1rem;
      margin-bottom: 0.6rem;
    }
  }
  
  p {
    color: #666;
    line-height: 1.5;
    
    @media (max-width: 768px) {
      font-size: 0.9rem;
    }
  }
`;

const TimelineContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    gap: 1rem;
  }
`;

const TimelineItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
`;

const TimelineContent = styled.div`
  flex: 1;
  
  .year {
    font-weight: bold;
    color: #007bff;
    margin-bottom: 0.5rem;
  }
  
  h4 {
    margin: 0 0 0.5rem 0;
    color: #333;
  }
  
  p {
    margin: 0;
    color: #666;
    line-height: 1.6;
  }
`;

const Year = styled.div`
  font-weight: bold;
  color: #007bff;
  margin-bottom: 0.5rem;
`;

const ActionButtons = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: flex;
  gap: 0.5rem;
  
  @media (max-width: 768px) {
    top: 0.8rem;
    right: 0.8rem;
  }
`;

const EditButton = styled.button`
  background: #28a745;
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 0.25rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #218838;
  }
  
  @media (max-width: 768px) {
    width: 28px;
    height: 28px;
  }
`;

const DeleteButton = styled.button`
  background: #dc3545;
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 0.25rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #c82333;
  }
  
  @media (max-width: 768px) {
    width: 28px;
    height: 28px;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
  
  p {
    margin-bottom: 1rem;
  }
`;

const UploadButton = styled.div`
  label {
    background: #007bff;
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    
    &:hover {
      background: #0056b3;
    }
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const FormContainer = styled.div`
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  max-width: 600px;
  width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  padding: 2rem;
  
  @media (max-width: 768px) {
    width: 95vw;
    max-height: 95vh;
    padding: 1.5rem;
  }
  
  @media (max-width: 480px) {
    padding: 1rem;
  }
`;

const FormTitle = styled.h3`
  margin: 0 0 1.5rem 0;
  color: #333;
  text-align: center;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const FormLabel = styled.label`
  font-weight: 500;
  color: #333;
  font-size: 0.9rem;
`;

const FormInput = styled.input`
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 0.25rem;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
  }
`;

const FormSelect = styled.select`
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 0.25rem;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
  }
`;

const FormTextarea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 0.25rem;
  font-size: 1rem;
  resize: vertical;
  min-height: 80px; /* Ensure minimum height for textarea */
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
  }
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  
  @media (max-width: 480px) {
    flex-direction: column;
    gap: 0.8rem;
    margin-top: 1.5rem;
  }
`;

const SaveButton = styled.button`
  background: #28a745;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  
  &:hover {
    background: #218838;
  }
  
  @media (max-width: 480px) {
    width: 100%;
    justify-content: center;
    padding: 0.8rem;
  }
`;

const CancelButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 1rem;
  
  &:hover {
    background: #5a6268;
  }
  
  @media (max-width: 480px) {
    width: 100%;
    padding: 0.8rem;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 1.2rem;
  color: #666;
`;

export default CompanyPage;
