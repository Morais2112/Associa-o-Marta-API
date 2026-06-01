import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('admin');
    return saved ? JSON.parse(saved) : null;
  });

  async function login(email, senha) {
    const { data } = await api.post('/login', { email, senha });
    localStorage.setItem('token', data.token);
    localStorage.setItem('admin', JSON.stringify({ nome: data.nome, email: data.email }));
    setAdmin({ nome: data.nome, email: data.email });
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    setAdmin(null);
  }

  return (
    <AuthContext.Provider value={{ admin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
