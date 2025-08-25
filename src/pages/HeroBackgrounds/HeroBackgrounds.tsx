import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaArrowsAlt, FaUpload } from 'react-icons/fa';
import ImageUpload from '../../components/ImageUpload';
import { api } from '../../services/api';

interface HeroBackground {
  id: string;
  filename: string;
  filepath: string;
  originalName: string;
  mimeType: string;
  order: number;
  isActive: boolean;
  altText: string;
  createdAt: string;
  updatedAt: string;
}

const Container = styled.div`
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 2rem;
  color: #1f2937;
  margin: 0;
`;

const UploadButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;

  &:hover {
    background: #2563eb;
    transform: translateY(-2px);
  }
`;

const UploadSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const ImagesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 24px;
`;

const ImageCard = styled(motion.div)<{ isActive: boolean }>`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 2px solid ${({ isActive }) => isActive ? '#10b981' : '#e5e7eb'};
  transition: all 0.3s ease;
  cursor: grab;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }

  &:active {
    cursor: grabbing;
  }
`;

const ImagePreview = styled.div`
  position: relative;
  width: 100%;
  height: 200px;
  background: #f1f5f9;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  ${ImageCard}:hover .overlay {
    opacity: 1;
  }
`;

const ImageActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
`;

const ActionButton = styled.button<{ variant?: 'danger' | 'primary' | 'secondary' }>`
  background: ${({ variant }) => 
    variant === 'danger' ? '#ef4444' : 
    variant === 'primary' ? '#3b82f6' : 
    variant === 'secondary' ? '#6b7280' :
    '#f3f4f6'
  };
  color: ${({ variant }) => 
    variant === 'danger' || variant === 'primary' || variant === 'secondary' ? 'white' : '#374151'
  };
  border: none;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

const ImageInfo = styled.div`
  padding: 16px;
`;

const ImageName = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ImageMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  color: #6b7280;
`;

const StatusBadge = styled.span<{ isActive: boolean }>`
  background: ${({ isActive }) => isActive ? '#10b981' : '#6b7280'};
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;

  h3 {
    font-size: 1.5rem;
    margin-bottom: 16px;
  }

  p {
    font-size: 1rem;
    margin-bottom: 24px;
  }
`;

const HeroBackgrounds: React.FC = () => {
  const [backgrounds, setBackgrounds] = useState<HeroBackground[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchBackgrounds();
  }, []);

  const fetchBackgrounds = async () => {
    try {
      setLoading(true);
      const response = await api.get('/hero-backgrounds');
      setBackgrounds(response.data);
    } catch (error) {
      console.error('Erro ao buscar imagens de fundo:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImagesChange = async (images: File[]) => {
    if (images.length === 0) return;

    try {
      setUploading(true);
      const formData = new FormData();
      
      images.forEach((image) => {
        formData.append('images', image);
      });

      await api.post('/hero-backgrounds/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Recarregar lista
      await fetchBackgrounds();
      setShowUpload(false);
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      alert('Erro ao fazer upload das imagens');
    } finally {
      setUploading(false);
    }
  };

  const toggleActive = async (id: string) => {
    try {
      await api.patch(`/hero-backgrounds/${id}/toggle`);
      await fetchBackgrounds();
    } catch (error) {
      console.error('Erro ao alterar status:', error);
    }
  };

  const deleteBackground = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta imagem?')) return;

    try {
      await api.delete(`/hero-backgrounds/${id}`);
      await fetchBackgrounds();
    } catch (error) {
      console.error('Erro ao excluir:', error);
    }
  };

  const reorderBackgrounds = async (newOrder: HeroBackground[]) => {
    try {
      const reorderData = newOrder.map((bg, index) => ({
        id: bg.id,
        order: index,
      }));

      await api.post('/hero-backgrounds/reorder', reorderData);
      setBackgrounds(newOrder);
    } catch (error) {
      console.error('Erro ao reordenar:', error);
    }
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
        <Title>Imagens de Fundo do Hero</Title>
        <UploadButton onClick={() => setShowUpload(!showUpload)}>
          <FaUpload />
          {showUpload ? 'Cancelar' : 'Adicionar Imagens'}
        </UploadButton>
      </Header>

      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <UploadSection>
              <h3>Upload de Imagens</h3>
              <p>Arraste e solte imagens ou clique para selecionar. Máximo 10 imagens, 5MB cada.</p>
              <ImageUpload
                onImagesChange={handleImagesChange}
                maxImages={10}
                maxSize={5}
                quality={0.8}
                acceptedTypes={['image/jpeg', 'image/jpg', 'image/png', 'image/webp']}
              />
            </UploadSection>
          </motion.div>
        )}
      </AnimatePresence>

      {backgrounds.length === 0 ? (
        <EmptyState>
          <h3>Nenhuma imagem de fundo encontrada</h3>
          <p>Comece fazendo upload de algumas imagens para criar um carrossel de fundo</p>
        </EmptyState>
      ) : (
        <ImagesGrid>
          {backgrounds.map((background, index) => (
            <ImageCard
              key={background.id}
              isActive={background.isActive}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <ImagePreview>
                <img 
                  src={background.filepath} 
                  alt={background.altText || background.originalName}
                />
                <div className="overlay">
                  <ImageActions>
                    <ActionButton
                      variant={background.isActive ? 'secondary' : 'primary'}
                      onClick={() => toggleActive(background.id)}
                    >
                      {background.isActive ? <FaEyeSlash /> : <FaEye />}
                      {background.isActive ? 'Ocultar' : 'Mostrar'}
                    </ActionButton>
                    <ActionButton
                      variant="danger"
                      onClick={() => deleteBackground(background.id)}
                    >
                      <FaTrash />
                      Excluir
                    </ActionButton>
                  </ImageActions>
                </div>
              </ImagePreview>
              <ImageInfo>
                <ImageName>{background.originalName}</ImageName>
                <ImageMeta>
                  <span>Ordem: {background.order + 1}</span>
                  <StatusBadge isActive={background.isActive}>
                    {background.isActive ? 'Ativo' : 'Inativo'}
                  </StatusBadge>
                </ImageMeta>
              </ImageInfo>
            </ImageCard>
          ))}
        </ImagesGrid>
      )}
    </Container>
  );
};

export default HeroBackgrounds;
