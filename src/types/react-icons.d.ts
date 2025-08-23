import React from 'react';

declare module 'react-icons/fa' {
  // Declaração genérica para todos os ícones Fa
  export const FaFacebook: React.ComponentType<any>;
  export const FaInstagram: React.ComponentType<any>;
  export const FaLinkedin: React.ComponentType<any>;
  export const FaMapMarkerAlt: React.ComponentType<any>;
  export const FaPhone: React.ComponentType<any>;
  export const FaWhatsapp: React.ComponentType<any>;
  export const FaEnvelope: React.ComponentType<any>;
  export const FaTimes: React.ComponentType<any>;
  export const FaBars: React.ComponentType<any>;
  export const FaArrowRight: React.ComponentType<any>;
  export const FaHistory: React.ComponentType<any>;
  export const FaBullseye: React.ComponentType<any>;
  export const FaEye: React.ComponentType<any>;
  export const FaAward: React.ComponentType<any>;
  export const FaCertificate: React.ComponentType<any>;
  export const FaHandshake: React.ComponentType<any>;
  export const FaClock: React.ComponentType<any>;
  export const FaUser: React.ComponentType<any>;
  export const FaTag: React.ComponentType<any>;
  export const FaComment: React.ComponentType<any>;
  export const FaBolt: React.ComponentType<any>;
  export const FaWater: React.ComponentType<any>;
  export const FaFire: React.ComponentType<any>;
  export const FaCheckCircle: React.ComponentType<any>;
  export const FaUsers: React.ComponentType<any>;
  export const FaLightbulb: React.ComponentType<any>;
  export const FaBuilding: React.ComponentType<any>;
  export const FaHome: React.ComponentType<any>;
  export const FaIndustry: React.ComponentType<any>;
  export const FaCalendar: React.ComponentType<any>;
  export const FaEyeSlash: React.ComponentType<any>;
  export const FaLock: React.ComponentType<any>;
  export const FaFileAlt: React.ComponentType<any>;
  export const FaImages: React.ComponentType<any>;
  export const FaEdit: React.ComponentType<any>;
  export const FaTrash: React.ComponentType<any>;
  export const FaSignOutAlt: React.ComponentType<any>;
  export const FaCog: React.ComponentType<any>;
  export const FaSave: React.ComponentType<any>;
  export const FaImage: React.ComponentType<any>;
  export const FaUpload: React.ComponentType<any>;
  export const FaPalette: React.ComponentType<any>;
}

// Sobrescrever o tipo IconType para ser mais específico
declare module 'react-icons' {
  export interface IconType extends React.ComponentType<any> {}
}
