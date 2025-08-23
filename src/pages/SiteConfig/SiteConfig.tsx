import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaHome } from 'react-icons/fa';
import { contentService } from '../../services/api';
import { authService } from '../../services/api';

const SiteConfigContainer = styled.div`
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

const SaveButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.textInverse};
  border: none;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-radius: ${({ theme }) => theme.borderRadius.md};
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

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ConfigSections = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: ${({ theme }) => theme.spacing.xl};
`;

const ConfigSection = styled(motion.div)`
  background: ${({ theme }) => theme.colors.bgPrimary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.xl};
  box-shadow: ${({ theme }) => theme.shadowMd};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  padding-bottom: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderLight};
`;

const SectionIcon = styled.div`
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xl};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSizes.xl};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`;

const FormGroup = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const Label = styled.label`
  display: block;
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Input = styled.input`
  width: 100%;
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
  width: 100%;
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

const ColorInput = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const ColorPreview = styled.div<{ $color: string }>`
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ $color }) => $color};
  border: 2px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
`;

const LogoUpload = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xl};
  border: 2px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  cursor: pointer;
  transition: ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.bgSecondary};
  }
`;

const LogoPreview = styled.img`
  max-width: 200px;
  max-height: 100px;
  object-fit: contain;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const UploadIcon = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSizes['4xl']};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const UploadText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const FileInput = styled.input`
  display: none;
`;

const Message = styled.div<{ $type: 'success' | 'error' }>`
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme, $type }) => 
    $type === 'success' ? theme.colors.success : theme.colors.error
  }20;
  color: ${({ theme, $type }) => 
    $type === 'success' ? theme.colors.success : theme.colors.error
  };
  border: 1px solid ${({ theme, $type }) => 
    $type === 'success' ? theme.colors.success : theme.colors.error
  };
`;

const DebugInfo = styled.div`
  background: #f0f0f0;
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  font-family: monospace;
  font-size: 12px;
`;

interface SiteConfig {
  id: string;
  key: string;
  value: string;
  label: string;
  type: 'text' | 'image' | 'color' | 'number' | 'boolean';
  order: number;
  isActive: boolean;
  category: string;
  createdAt: string;
  updatedAt: string;
}

const SiteConfigPage: React.FC = () => {
  const [configs, setConfigs] = useState<SiteConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');

  // Verificar autenticação
  const checkAuth = () => {
    const token = localStorage.getItem('admin_token');
    const user = authService.getCurrentUser();
    
    const info = `Token: ${token ? 'Presente' : 'Ausente'}\nUser: ${user ? JSON.stringify(user) : 'Nenhum'}`;
    setDebugInfo(info);
    
    return { token, user };
  };

  // Buscar configurações da API
  const fetchConfigs = async () => {
    try {
      setLoading(true);
      setMessage(null);
      
      // Verificar autenticação primeiro
      const { token, user } = checkAuth();
      if (!token || !user) {
        setMessage({ type: 'error', text: 'Usuário não autenticado. Faça login novamente.' });
        setLoading(false);
        return;
      }

      console.log('Tentando buscar configurações...');
      console.log('Token:', token);
      console.log('User:', user);
      
      const response = await contentService.getSiteConfigs();
      const data = response.data;
      console.log('Configurações recebidas:', data);
      
      setConfigs(data);
      
      // Se há logo, mostrar preview
      const logoConfig = data.find(c => c.key === 'site_logo');
      if (logoConfig?.value) {
        setLogoPreview(`http://localhost:3001/uploads/${logoConfig.value}`);
      }
      
      setMessage({ type: 'success', text: 'Configurações carregadas com sucesso!' });
      
    } catch (error: any) {
      console.error('Erro ao buscar configurações:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Erro desconhecido';
      setMessage({ type: 'error', text: `Erro ao carregar configurações: ${errorMessage}` });
      
      // Se for erro 401, mostrar mensagem específica
      if (error.response?.status === 401) {
        setMessage({ type: 'error', text: 'Sessão expirada. Faça login novamente.' });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('SiteConfigPage montado');
    checkAuth();
    fetchConfigs();
  }, []);

  const handleConfigChange = (key: string, value: string) => {
    setConfigs(prev => 
      prev.map(config => 
        config.key === key ? { ...config, value } : config
      )
    );
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage(null);

      // Se há logo para upload, fazer upload primeiro
      if (logoFile) {
        const formData = new FormData();
        formData.append('logo', logoFile);
        
        const logoResponse = await contentService.uploadLogo(formData);
        const logoFilename = logoResponse.data.filename;
        
        // Atualizar o valor da logo nas configurações
        setConfigs(prev => 
          prev.map(config => 
            config.key === 'site_logo' ? { ...config, value: logoFilename } : config
          )
        );
      }

      // Salvar todas as configurações
      const updatePromises = configs.map(config => 
        contentService.updateSiteConfigByKey(config.key, config.value)
      );

      await Promise.all(updatePromises);
      
      setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
      
      // Recarregar configurações para garantir sincronização
      await fetchConfigs();
      
    } catch (error: any) {
      console.error('Erro ao salvar configurações:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Erro desconhecido';
      setMessage({ type: 'error', text: `Erro ao salvar configurações: ${errorMessage}` });
    } finally {
      setSaving(false);
    }
  };

  const getConfigValue = (key: string): string => {
    return configs.find(c => c.key === key)?.value || '';
  };

  if (loading) {
    return (
      <SiteConfigContainer>
        <div>Carregando configurações...</div>
        <DebugInfo>{debugInfo}</DebugInfo>
      </SiteConfigContainer>
    );
  }

  return (
    <SiteConfigContainer>
      <Header>
        <Title>Configurações do Site</Title>
        <SaveButton onClick={handleSave} disabled={saving}>
          💾
          {saving ? 'Salvando...' : 'Salvar Todas'}
        </SaveButton>
      </Header>

      <DebugInfo>{debugInfo}</DebugInfo>

      {message && (
        <Message $type={message.type}>
          {message.text}
        </Message>
      )}

      <ConfigSections>
        {/* Seção de Logo */}
        <ConfigSection
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <SectionHeader>
            <SectionIcon>
              🖼️
            </SectionIcon>
            <SectionTitle>Logo da Empresa</SectionTitle>
          </SectionHeader>

          <LogoUpload onClick={() => document.getElementById('logo-input')?.click()}>
            {logoPreview ? (
              <LogoPreview src={logoPreview} alt="Logo da empresa" />
            ) : (
              <UploadIcon>
                📤
              </UploadIcon>
            )}
            <UploadText>
              {logoPreview ? 'Clique para alterar a logo' : 'Clique para fazer upload da logo'}
            </UploadText>
            <FileInput
              id="logo-input"
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
            />
          </LogoUpload>
        </ConfigSection>

        {/* Seção de Cores */}
        <ConfigSection
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <SectionHeader>
            <SectionIcon>
              🎨
            </SectionIcon>
            <SectionTitle>Cores do Site</SectionTitle>
          </SectionHeader>

          <FormGroup>
            <Label>Cor Primária</Label>
            <ColorInput>
              <ColorPreview $color={getConfigValue('primary_color')} />
              <Input
                type="text"
                value={getConfigValue('primary_color')}
                onChange={(e) => handleConfigChange('primary_color', e.target.value)}
                placeholder="#1e40af"
              />
            </ColorInput>
          </FormGroup>

          <FormGroup>
            <Label>Cor Secundária</Label>
            <ColorInput>
              <ColorPreview $color={getConfigValue('secondary_color')} />
              <Input
                type="text"
                value={getConfigValue('secondary_color')}
                onChange={(e) => handleConfigChange('secondary_color', e.target.value)}
                placeholder="#f97316"
              />
            </ColorInput>
          </FormGroup>

          <FormGroup>
            <Label>Cor de Destaque</Label>
            <ColorInput>
              <ColorPreview $color={getConfigValue('accent_color')} />
              <Input
                type="text"
                value={getConfigValue('accent_color')}
                onChange={(e) => handleConfigChange('accent_color', e.target.value)}
                placeholder="#10b981"
              />
            </ColorInput>
          </FormGroup>

          <FormGroup>
            <Label>Cor do Botão Serviços</Label>
            <ColorInput>
              <ColorPreview $color={getConfigValue('services_button_color')} />
              <Input
                type="text"
                value={getConfigValue('services_button_color')}
                onChange={(e) => handleConfigChange('services_button_color', e.target.value)}
                placeholder="#f97316"
              />
            </ColorInput>
          </FormGroup>

          <FormGroup>
            <Label>Cor do Botão WhatsApp</Label>
            <ColorInput>
              <ColorPreview $color={getConfigValue('whatsapp_button_color')} />
              <Input
                type="text"
                value={getConfigValue('whatsapp_button_color')}
                onChange={(e) => handleConfigChange('whatsapp_button_color', e.target.value)}
                placeholder="#25D366"
              />
            </ColorInput>
          </FormGroup>

          <FormGroup>
            <Label>Cor do Texto do Botão WhatsApp</Label>
            <ColorInput>
              <ColorPreview $color={getConfigValue('whatsapp_button_text_color')} />
              <Input
                type="text"
                value={getConfigValue('whatsapp_button_text_color')}
                onChange={(e) => handleConfigChange('whatsapp_button_text_color', e.target.value)}
                placeholder="#ffffff"
              />
            </ColorInput>
          </FormGroup>
        </ConfigSection>

        {/* Seção de Contatos */}
        <ConfigSection
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <SectionHeader>
            <SectionIcon>
              📞
            </SectionIcon>
            <SectionTitle>Informações de Contato</SectionTitle>
          </SectionHeader>

          <FormGroup>
            <Label>Telefone Principal</Label>
            <Input
              type="text"
              value={getConfigValue('phone_primary')}
              onChange={(e) => handleConfigChange('phone_primary', e.target.value)}
              placeholder="11 3644-4563"
            />
          </FormGroup>

          <FormGroup>
            <Label>WhatsApp</Label>
            <Input
              type="text"
              value={getConfigValue('phone_secondary')}
              onChange={(e) => handleConfigChange('phone_secondary', e.target.value)}
              placeholder="11 91587-0072"
            />
          </FormGroup>

          <FormGroup>
            <Label>Email</Label>
            <Input
              type="email"
              value={getConfigValue('email')}
              onChange={(e) => handleConfigChange('email', e.target.value)}
              placeholder="contato@xavierinstalacoes.com.br"
            />
          </FormGroup>
        </ConfigSection>

        {/* Seção de Conteúdo da Home */}
        <ConfigSection
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <SectionHeader>
            <SectionIcon>
              🏠
            </SectionIcon>
            <SectionTitle>Conteúdo da Página Inicial</SectionTitle>
          </SectionHeader>

          <FormGroup>
            <Label>Título Principal</Label>
            <Input
              type="text"
              value={getConfigValue('hero_title')}
              onChange={(e) => handleConfigChange('hero_title', e.target.value)}
              placeholder="Soluções Completas em Instalações"
            />
          </FormGroup>

          <FormGroup>
            <Label>Subtítulo Principal</Label>
            <Textarea
              value={getConfigValue('hero_subtitle')}
              onChange={(e) => handleConfigChange('hero_subtitle', e.target.value)}
              placeholder="Especialistas em instalações elétricas, hidráulicas e combate a incêndio..."
            />
          </FormGroup>

          <FormGroup>
            <Label>Texto do Botão Serviços</Label>
            <Input
              type="text"
              value={getConfigValue('services_button_text')}
              onChange={(e) => handleConfigChange('services_button_text', e.target.value)}
              placeholder="NOSSOS SERVIÇOS"
            />
          </FormGroup>

          <FormGroup>
            <Label>Texto do Botão WhatsApp</Label>
            <Input
              type="text"
              value={getConfigValue('whatsapp_button_text')}
              onChange={(e) => handleConfigChange('whatsapp_button_text', e.target.value)}
              placeholder="Fale no WhatsApp"
            />
          </FormGroup>

          <FormGroup>
            <Label>Título da Seção Serviços</Label>
            <Input
              type="text"
              value={getConfigValue('services_section_title')}
              onChange={(e) => handleConfigChange('services_section_title', e.target.value)}
              placeholder="Nossos Serviços"
            />
          </FormGroup>

          <FormGroup>
            <Label>Subtítulo da Seção Serviços</Label>
            <Input
              type="text"
              value={getConfigValue('services_section_subtitle')}
              onChange={(e) => handleConfigChange('services_section_subtitle', e.target.value)}
              placeholder="Soluções completas para suas necessidades"
            />
          </FormGroup>
        </ConfigSection>
      </ConfigSections>
    </SiteConfigContainer>
  );
};

export default SiteConfigPage;
