import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaEye, FaTimes, FaPhone, FaWhatsapp, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import { contentService } from '../../services/api';

const ContactsContainer = styled.div`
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

const ContactsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
`;

const ContactCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadowMd};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const ContactHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ContactKey = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSizes.xl};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
  text-transform: capitalize;
`;

const ContactValue = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  word-break: break-word;
`;

const ContactMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: ${({ theme }) => theme.spacing.md};
  padding-top: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const ContactStatus = styled.span<{ $isActive: boolean }>`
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
        default: return theme.colors.bgSecondary;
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
  max-width: 500px;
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

const getContactIcon = (key: string) => {
  switch (key) {
    case 'phone1':
    case 'phone2':
      return <FaPhone />;
    case 'whatsapp':
      return <FaWhatsapp />;
    case 'email':
      return <FaEnvelope />;
    case 'address':
      return <FaMapMarkerAlt />;
    default:
      return <FaPhone />;
  }
};

const getContactLabel = (key: string) => {
  switch (key) {
    case 'phone1': return 'Telefone Principal';
    case 'phone2': return 'WhatsApp';
    case 'whatsapp': return 'WhatsApp';
    case 'email': return 'Email';
    case 'address': return 'Endereço';
    case 'workingHours': return 'Horário de Funcionamento';
    default: return key.charAt(0).toUpperCase() + key.slice(1);
  }
};

interface ContactInfo {
  id: string;
  key: string;
  value: string;
  label?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ContactFormData {
  key: string;
  value: string;
  label: string;
  order: number;
  isActive: boolean;
}

const Contacts: React.FC = () => {
  const [contacts, setContacts] = useState<ContactInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactInfo | null>(null);
  const [formData, setFormData] = useState<ContactFormData>({
    key: '',
    value: '',
    label: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await contentService.getContactInfo();
      setContacts(response.data || []);
    } catch (error) {
      console.error('Erro ao buscar contatos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingContact) {
        await contentService.updateContactInfo(editingContact.id, formData);
      } else {
        await contentService.createContactInfo(formData);
      }
      
      setShowModal(false);
      setEditingContact(null);
      resetForm();
      fetchContacts();
    } catch (error) {
      console.error('Erro ao salvar contato:', error);
    }
  };

  const handleEdit = (contact: ContactInfo) => {
    setEditingContact(contact);
    setFormData({
      key: contact.key,
      value: contact.value,
      label: contact.label || getContactLabel(contact.key),
      order: contact.order,
      isActive: contact.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este contato?')) {
      try {
        await contentService.deleteContactInfo(id);
        fetchContacts();
      } catch (error) {
        console.error('Erro ao excluir contato:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      key: '',
      value: '',
      label: '',
      order: 0,
      isActive: true,
    });
  };

  const openCreateModal = () => {
    setEditingContact(null);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingContact(null);
    resetForm();
  };

  if (loading) {
    return (
      <ContactsContainer>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Carregando contatos...
        </div>
      </ContactsContainer>
    );
  }

  return (
    <ContactsContainer>
      <Header>
        <Title>Gestão de Contatos</Title>
        <AddButton onClick={openCreateModal}>
          <FaPlus />
          Novo Contato
        </AddButton>
      </Header>

      {contacts.length === 0 ? (
        <EmptyState>
          <h3>Nenhum contato cadastrado</h3>
          <p>Clique em "Novo Contato" para começar</p>
        </EmptyState>
      ) : (
        <ContactsGrid>
          {contacts.map((contact) => (
            <ContactCard
              key={contact.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ContactHeader>
                <div>
                  <ContactKey>
                    {getContactIcon(contact.key)}
                    {' '}
                    {contact.label || getContactLabel(contact.key)}
                  </ContactKey>
                </div>
                <ActionButtons>
                  <ActionButton $variant="view" title="Visualizar">
                    <FaEye />
                  </ActionButton>
                  <ActionButton $variant="edit" title="Editar" onClick={() => handleEdit(contact)}>
                    <FaEdit />
                  </ActionButton>
                  <ActionButton $variant="delete" title="Excluir" onClick={() => handleDelete(contact.id)}>
                    <FaTrash />
                  </ActionButton>
                </ActionButtons>
              </ContactHeader>

              <ContactValue>{contact.value}</ContactValue>

              <ContactMeta>
                <ContactStatus $isActive={contact.isActive}>
                  {contact.isActive ? 'Ativo' : 'Inativo'}
                </ContactStatus>
                <span style={{ color: '#64748b', fontSize: '14px' }}>
                  Ordem: {contact.order}
                </span>
              </ContactMeta>
            </ContactCard>
          ))}
        </ContactsGrid>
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
                  {editingContact ? 'Editar Contato' : 'Novo Contato'}
                </ModalTitle>
                <CloseButton onClick={closeModal}>
                  <FaTimes />
                </CloseButton>
              </ModalHeader>

              <Form onSubmit={handleSubmit}>
                <FormGroup>
                  <Label>Chave *</Label>
                  <Select
                    value={formData.key}
                    onChange={(e) => setFormData(prev => ({ ...prev, key: e.target.value }))}
                    required
                  >
                    <option value="">Selecione uma chave</option>
                    <option value="phone1">Telefone Principal</option>
                    <option value="phone2">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="address">Endereço</option>
                    <option value="workingHours">Horário de Funcionamento</option>
                    <option value="custom">Personalizado</option>
                  </Select>
                </FormGroup>

                <FormGroup>
                  <Label>Rótulo</Label>
                  <Input
                    type="text"
                    value={formData.label}
                    onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                    placeholder="Rótulo para exibição"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Valor *</Label>
                  <Input
                    type="text"
                    value={formData.value}
                    onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                    required
                    placeholder="Valor do contato"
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
                    {' '}Contato Ativo
                  </Label>
                </FormGroup>

                <FormActions>
                  <Button type="button" $variant="secondary" onClick={closeModal}>
                    Cancelar
                  </Button>
                  <Button type="submit" $variant="primary">
                    {editingContact ? 'Atualizar' : 'Criar'} Contato
                  </Button>
                </FormActions>
              </Form>
            </ModalContent>
          </Modal>
        )}
      </AnimatePresence>
    </ContactsContainer>
  );
};

export default Contacts;
