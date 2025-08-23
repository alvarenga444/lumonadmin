import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import * as FaIcons from 'react-icons/fa';

const IconSelectorContainer = styled.div`
  position: relative;
  width: 100%;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 16px;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const IconGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 12px;
  background: #f8f9fa;
`;

const IconItem = styled.div<{ $selected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border: 2px solid ${({ $selected }) => $selected ? '#3b82f6' : '#ddd'};
  border-radius: 6px;
  background: ${({ $selected }) => $selected ? '#3b82f620' : 'white'};
  cursor: pointer;
  transition: all 0.2s;
  min-height: 60px;
  
  &:hover {
    border-color: #3b82f6;
    background: #3b82f610;
  }
`;

const IconPreview = styled.div`
  font-size: 24px;
  color: #333;
  margin-bottom: 4px;
`;

const IconName = styled.div`
  font-size: 10px;
  color: #666;
  text-align: center;
  word-break: break-all;
  line-height: 1.2;
`;

const SelectedIconDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  margin-bottom: 16px;
`;

const SelectedIconPreview = styled.div`
  font-size: 32px;
  color: #3b82f6;
`;

const SelectedIconInfo = styled.div`
  flex: 1;
`;

const SelectedIconName = styled.div`
  font-weight: 500;
  color: #333;
`;

const SelectedIconDescription = styled.div`
  font-size: 12px;
  color: #666;
`;

interface IconSelectorProps {
  value: string;
  onChange: (iconName: string) => void;
  placeholder?: string;
}

// Lista de ícones populares e organizados por categoria
const ICON_CATEGORIES = {
  'Elétricos': ['FaBolt', 'FaLightbulb', 'FaPlug', 'FaPowerOff', 'FaBatteryFull'],
  'Hidráulicos': ['FaWater', 'FaTint', 'FaShower', 'FaBath', 'FaFaucet'],
  'Segurança': ['FaShieldAlt', 'FaFire', 'FaExclamationTriangle', 'FaLock', 'FaEye'],
  'Ferramentas': ['FaTools', 'FaWrench', 'FaScrewdriver', 'FaHammer', 'FaCog'],
  'Construção': ['FaHome', 'FaBuilding', 'FaIndustry', 'FaWarehouse', 'FaHardHat'],
  'Tecnologia': ['FaCog', 'FaCogs', 'FaMicrochip', 'FaServer', 'FaNetworkWired'],
  'Geral': ['FaCheckCircle', 'FaStar', 'FaHeart', 'FaThumbsUp', 'FaAward']
};

export const IconSelector: React.FC<IconSelectorProps> = ({ 
  value, 
  onChange, 
  placeholder = "Buscar ícones..." 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Obter todos os ícones disponíveis
  const allIcons = useMemo(() => {
    return Object.keys(FaIcons).filter(key => key.startsWith('Fa'));
  }, []);

  // Filtrar ícones baseado na busca e categoria
  const filteredIcons = useMemo(() => {
    let icons = allIcons;
    
    if (selectedCategory !== 'all') {
      icons = ICON_CATEGORIES[selectedCategory as keyof typeof ICON_CATEGORIES] || [];
    }
    
    if (searchTerm) {
      icons = icons.filter(icon => 
        icon.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return icons.slice(0, 100); // Limitar a 100 resultados para performance
  }, [allIcons, searchTerm, selectedCategory]);

  const handleIconSelect = (iconName: string) => {
    onChange(iconName);
  };

  const getIconComponent = (iconName: string) => {
    const IconComponent = (FaIcons as any)[iconName];
    return IconComponent ? <IconComponent /> : '❓';
  };

  const getIconDescription = (iconName: string) => {
    const descriptions: { [key: string]: string } = {
      'FaBolt': 'Raio - Energia elétrica',
      'FaWater': 'Gota d\'água - Hidráulica',
      'FaFire': 'Fogo - Combate a incêndio',
      'FaTools': 'Ferramentas - Manutenção',
      'FaCog': 'Engrenagem - Mecânico',
      'FaLightbulb': 'Lâmpada - Iluminação',
      'FaShieldAlt': 'Escudo - Segurança',
      'FaHome': 'Casa - Residencial',
      'FaBuilding': 'Prédio - Comercial',
      'FaIndustry': 'Indústria - Industrial'
    };
    return descriptions[iconName] || 'Ícone disponível';
  };

  return (
    <IconSelectorContainer>
      {/* Ícone selecionado */}
      {value && (
        <SelectedIconDisplay>
          <SelectedIconPreview>
            {getIconComponent(value)}
          </SelectedIconPreview>
          <SelectedIconInfo>
            <SelectedIconName>{value}</SelectedIconName>
            <SelectedIconDescription>
              {getIconDescription(value)}
            </SelectedIconDescription>
          </SelectedIconInfo>
        </SelectedIconDisplay>
      )}

      {/* Campo de busca */}
      <SearchInput
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {/* Filtros de categoria */}
      <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setSelectedCategory('all')}
          style={{
            padding: '4px 12px',
            border: '1px solid #ddd',
            borderRadius: '16px',
            background: selectedCategory === 'all' ? '#3b82f6' : 'white',
            color: selectedCategory === 'all' ? 'white' : '#333',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          Todos
        </button>
        {Object.keys(ICON_CATEGORIES).map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            style={{
              padding: '4px 12px',
              border: '1px solid #ddd',
              borderRadius: '16px',
              background: selectedCategory === category ? '#3b82f6' : 'white',
              color: selectedCategory === category ? '#333' : '#333',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Grid de ícones */}
      <IconGrid>
        {filteredIcons.map((iconName) => {
          const IconComponent = (FaIcons as any)[iconName];
          return (
            <IconItem
              key={iconName}
              $selected={value === iconName}
              onClick={() => handleIconSelect(iconName)}
              title={`${iconName} - Clique para selecionar`}
            >
              <IconPreview>
                {IconComponent ? <IconComponent /> : '❓'}
              </IconPreview>
              <IconName>{iconName}</IconName>
            </IconItem>
          );
        })}
      </IconGrid>

      {filteredIcons.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '20px', 
          color: '#666',
          fontStyle: 'italic'
        }}>
          Nenhum ícone encontrado. Tente uma busca diferente.
        </div>
      )}
    </IconSelectorContainer>
  );
};
