// src/AuthContext.tsx
import React, { createContext, useContext, useState, type ReactNode } from 'react';

// Token'ı localStorage'da saklamak için anahtar
const TOKEN_STORAGE_KEY = 'authToken';

// Context'in yapısı ve tipleri
interface AuthContextType {
  token: string | null;
  username: string | null;
  login: (token: string, username: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

// Varsayılan değerler
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider Component'i: State'i yönetir
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Başlangıçta localStorage'dan token'ı okur
  const [token, setToken] = useState<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY));
  const [username, setUsername] = useState<string | null>(null);

  const isAuthenticated = !!token; // Çift ünlem (!!) değeri boolean'a çevirir

  const login = (newToken: string, newUsername: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken); // Token'ı kalıcı sakla
    localStorage.setItem('username', newUsername);
    setToken(newToken);
    setUsername(newUsername);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY); // Token'ı sil
    setToken(null);
    setUsername(null);
  };

  // Uygulama yüklendiğinde kullanıcı adını token'dan okuyabiliriz (Basitlik için şimdilik atlıyoruz)
  React.useEffect(() => {
    if (token) {
        // Normalde burada API'ye 'Bana kim olduğumu söyle' isteği atılır, 
        // biz şimdilik localStorage'dan okuma yapalım veya Login anında gelen username'i kullanırız.
        // Login'de gelen username bilgisini kullanacağız.
    }
  }, [token]);


  return (
    <AuthContext.Provider value={{ token, username, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook: Component'lerin Context'e kolay erişimi için
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};