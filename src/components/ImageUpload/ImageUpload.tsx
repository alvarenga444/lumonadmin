import React, { useState, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCloudUploadAlt, FaImage, FaTrash, FaSpinner } from 'react-icons/fa';
import imageCompression from 'browser-image-compression';

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  compressed?: File;
  uploading: boolean;
  progress: number;
  error?: string;
}

interface ImageUploadProps {
  onImagesChange: (images: File[]) => void;
  maxImages?: number;
  maxSize?: number; // em MB
  quality?: number; // 0-1
  acceptedTypes?: string[];
  className?: string;
}

const UploadContainer = styled.div`
  width: 100%;
  min-height: 200px;
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: #3b82f6;
    background: #f1f5f9;
  }

  &.drag-over {
    border-color: #3b82f6;
    background: #eff6ff;
    transform: scale(1.02);
  }

  &.has-images {
    border-style: solid;
    border-color: #10b981;
    background: #f0fdf4;
  }
`;

const UploadContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  min-height: 200px;
`;

const UploadIcon = styled.div`
  font-size: 3rem;
  color: #64748b;
  margin-bottom: 16px;
  transition: color 0.3s ease;

  .drag-over & {
    color: #3b82f6;
  }

  .has-images & {
    color: #10b981;
  }
`;

const UploadText = styled.div`
  color: #64748b;
  margin-bottom: 8px;

  .drag-over & {
    color: #3b82f6;
  }

  .has-images & {
    color: #10b981;
  }

  h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 8px;
  }

  p {
    font-size: 0.875rem;
    opacity: 0.8;
  }
`;

const ImagesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
  padding: 20px;
  width: 100%;
`;

const ImageItem = styled(motion.div)`
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  background: white;
`;

const ImagePreview = styled.div`
  position: relative;
  width: 100%;
  height: 150px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .placeholder {
    color: #94a3b8;
    font-size: 2rem;
  }
`;

const ImageOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;

  ${ImageItem}:hover & {
    opacity: 1;
  }
`;

const ImageActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button<{ variant?: 'danger' | 'primary' }>`
  background: ${({ variant }) => 
    variant === 'danger' ? '#ef4444' : 
    variant === 'primary' ? '#3b82f6' : 
    'rgba(255, 255, 255, 0.9)'
  };
  color: ${({ variant }) => 
    variant === 'danger' || variant === 'primary' ? 'white' : '#374151'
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

const ProgressBar = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #e2e8f0;
  overflow: hidden;
`;

const ProgressFill = styled.div<{ progress: number }>`
  height: 100%;
  background: linear-gradient(90deg, #10b981, #3b82f6);
  width: ${({ progress }) => progress}%;
  transition: width 0.3s ease;
`;

const ErrorMessage = styled.div`
  color: #ef4444;
  font-size: 0.75rem;
  text-align: center;
  margin-top: 4px;
  padding: 0 8px;
`;

const HiddenInput = styled.input`
  display: none;
`;

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImagesChange,
  maxImages = 5,
  maxSize = 5, // 5MB
  quality = 0.8,
  acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  className
}) => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = async (file: File): Promise<File> => {
    try {
      const options = {
        maxSizeMB: maxSize,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        quality: quality
      };

      const compressedFile = await imageCompression(file, options);
      
      // Preservar o nome original e tipo MIME
      const preservedFile = new File([compressedFile], file.name, {
        type: file.type,
        lastModified: file.lastModified,
      });
      
      return preservedFile;
    } catch (error) {
      console.error('Erro ao comprimir imagem:', error);
      return file; // Retorna arquivo original se falhar
    }
  };

  const validateFile = (file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return 'Tipo de arquivo não suportado';
    }

    if (file.size > maxSize * 1024 * 1024) {
      return `Arquivo muito grande. Máximo: ${maxSize}MB`;
    }

    return null;
  };

  const addImages = async (files: FileList) => {
    const newImages: ImageFile[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const error = validateFile(file);
      
      if (error) {
        continue;
      }

      if (images.length + newImages.length >= maxImages) {
        break;
      }

      const id = Math.random().toString(36).substr(2, 9);
      const preview = URL.createObjectURL(file);
      
      newImages.push({
        id,
        file,
        preview,
        uploading: false,
        progress: 0
      });
    }

    if (newImages.length > 0) {
      const updatedImages = [...images, ...newImages];
      setImages(updatedImages);
      
      // Comprimir imagens em background
      const compressedImages = await Promise.all(
        newImages.map(async (img) => {
          try {
            const compressed = await compressImage(img.file);
            return { ...img, compressed };
          } catch (error) {
            console.error('Erro ao comprimir:', error);
            return img;
          }
        })
      );

      // Atualizar estado com imagens comprimidas
      setImages(prev => 
        prev.map(img => {
          const compressed = compressedImages.find(c => c.id === img.id);
          return compressed ? { ...img, compressed: compressed.compressed } : img;
        })
      );

      // Notificar componente pai
      const filesToSend = compressedImages.map(img => img.compressed || img.file);
      onImagesChange(filesToSend);
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const updated = prev.filter(img => img.id !== id);
      const filesToSend = updated.map(img => img.compressed || img.file);
      onImagesChange(filesToSend);
      return updated;
    });
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files) {
      addImages(e.dataTransfer.files);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addImages(e.target.files);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const containerClass = `${className || ''} ${isDragOver ? 'drag-over' : ''} ${images.length > 0 ? 'has-images' : ''}`.trim();

  return (
    <UploadContainer
      className={containerClass}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <HiddenInput
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptedTypes.join(',')}
        onChange={handleFileSelect}
      />

      {images.length === 0 ? (
        <UploadContent>
          <UploadIcon>
            <FaCloudUploadAlt />
          </UploadIcon>
          <UploadText>
            <h3>Arraste e solte imagens aqui</h3>
            <p>ou clique para selecionar arquivos</p>
            <p>Formatos: JPEG, PNG, WebP • Máximo: {maxSize}MB</p>
          </UploadText>
        </UploadContent>
      ) : (
        <ImagesGrid>
          {images.map((image) => (
            <ImageItem
              key={image.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3 }}
            >
              <ImagePreview>
                {image.preview ? (
                  <img src={image.preview} alt="Preview" />
                ) : (
                  <div className="placeholder">
                    <FaImage />
                  </div>
                )}
                
                <ImageOverlay>
                  <ImageActions>
                    <ActionButton
                      variant="danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage(image.id);
                      }}
                    >
                      <FaTrash />
                      Remover
                    </ActionButton>
                  </ImageActions>
                </ImageOverlay>

                <ProgressBar>
                  <ProgressFill progress={image.progress} />
                </ProgressBar>
              </ImagePreview>

              {image.error && (
                <ErrorMessage>{image.error}</ErrorMessage>
              )}
            </ImageItem>
          ))}
        </ImagesGrid>
      )}
    </UploadContainer>
  );
};

export default ImageUpload;
