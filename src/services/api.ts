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
    console.log('Interceptor de erro acionado:', error.response?.status, error.config?.url);
    
    if (error.response?.status === 401) {
      console.log('Erro 401 detectado, removendo token...');
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Serviços de autenticação
export const authService = {
  login: async (email: string, password: string) => {
    console.log('Tentando fazer login...');
    const response = await api.post('/auth/login', { email, password });
    const data = response.data;
    
    console.log('Resposta da API:', data);
    console.log('access_token presente:', !!data.access_token);
    console.log('access_token valor:', data.access_token ? data.access_token.substring(0, 20) + '...' : 'undefined');
    console.log('user presente:', !!data.user);
    
    // Salvar token e usuário no localStorage
    if (data.access_token) {
      console.log('Salvando token no localStorage...');
      localStorage.setItem('admin_token', data.access_token);
      localStorage.setItem('admin_user', JSON.stringify(data.user));
      console.log('Token salvo com sucesso no localStorage');
    } else {
      console.error('access_token não encontrado na resposta!');
      throw new Error('Token de acesso não recebido da API');
    }
    
    return data;
  },
  
  logout: () => {
    console.log('Logout: removendo token e usuário...');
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
  getServices: () => api.get('/content/admin/services'),
  createService: (data: any) => api.post('/content/admin/services', data),
  updateService: (id: string, data: any) => api.patch(`/content/admin/services/${id}`, data),
  deleteService: (id: string) => api.delete(`/content/admin/services/${id}`),
  
  // Projetos
  getProjects: () => api.get('/content/admin/projects'),
  createProject: (data: any) => api.post('/content/admin/projects', data),
  updateProject: (id: string, data: any) => api.patch(`/content/admin/projects/${id}`, data),
  deleteProject: (id: string) => api.delete(`/content/admin/projects/${id}`),
  
  // Informações de contato
  getContactInfo: () => api.get('/content/admin/contact'),
  createContactInfo: (data: any) => api.post('/content/admin/contact', { key: data.key, value: data.value, label: data.label }),
  updateContactInfo: (data: any) => api.patch('/content/admin/contact', data),
  deleteContactInfo: (id: string) => api.delete(`/content/admin/contact/${id}`),
  
  // Conteúdo geral
  getGeneralContent: () => api.get('/content/general'),
  updateGeneralContent: (data: any) => api.put('/content/general', data),
  
  // Configurações do site
  getSiteConfigs: () => api.get('/site-config/admin/all'),
  updateSiteConfig: (id: string, data: any) => api.patch(`/site-config/admin/${id}`, data),
  updateSiteConfigByKey: (key: string, value: string) => api.patch(`/site-config/admin/key/${key}`, { value }),
  
  // Upload de logo
  uploadLogo: (formData: FormData) => api.post('/uploads/logo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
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
