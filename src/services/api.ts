import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Serviços de autenticação
export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
  },
  
  getCurrentUser: () => {
    const user = localStorage.getItem('admin_user');
    return user ? JSON.parse(user) : null;
  },
};

// Serviços de conteúdo
export const contentService = {
  // Serviços
  getServices: () => api.get('/content/services'),
  createService: (data: any) => api.post('/content/services', data),
  updateService: (id: string, data: any) => api.put(`/content/services/${id}`, data),
  deleteService: (id: string) => api.delete(`/content/services/${id}`),
  
  // Projetos
  getProjects: () => api.get('/content/projects'),
  createProject: (data: any) => api.post('/content/projects', data),
  updateProject: (id: string, data: any) => api.put(`/content/projects/${id}`, data),
  deleteProject: (id: string) => api.delete(`/content/projects/${id}`),
  
  // Informações de contato
  getContactInfo: () => api.get('/content/contact-info'),
  updateContactInfo: (data: any) => api.put('/content/contact-info', data),
  
  // Conteúdo geral
  getGeneralContent: () => api.get('/content/general'),
  updateGeneralContent: (data: any) => api.put('/content/general', data),
};

// Serviços de upload
export const uploadService = {
  uploadImage: async (file: File, category: string) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('category', category);
    
    const response = await api.post('/uploads/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
  
  deleteImage: (filename: string) => api.delete(`/uploads/image/${filename}`),
  
  getImages: (category?: string) => {
    const params = category ? { category } : {};
    return api.get('/uploads/images', { params });
  },
};

// Serviços de usuários
export const userService = {
  getUsers: () => api.get('/users'),
  createUser: (data: any) => api.post('/users', data),
  updateUser: (id: string, data: any) => api.put(`/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/users/${id}`),
  changePassword: (id: string, data: any) => api.put(`/users/${id}/password`, data),
};

export default api;
