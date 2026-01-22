
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { MOCK_USERS } from '../services/mockDatabase';

interface AuthContextType {
  user: User | null;
  login: (email: string, role: UserRole, password:string) => Promise<boolean>;
  authError?: string | null;
  clearAuthError?: () => void;
  logout: () => void;
  register: (userData: any) => Promise<{ success: boolean; error?: string }>;
  updateUser: (updatedData: any) => Promise<{ success: boolean; error?: string }>;
  fetchProfile: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('vet_app_user');
    const token = localStorage.getItem('auth_token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      fetchProfile();
    }
    setIsLoading(false);
  }, []);

  // const login = async (email: string, role: UserRole): Promise<boolean> => {
  //   // Mock login logic
  //   const foundUser = MOCK_USERS.find(u => u.email === email && u.role === role);
  //   if (foundUser) {
  //     setUser(foundUser);
  //     localStorage.setItem('vet_app_user', JSON.stringify(foundUser));
  //     return true;
  //   }
  //   // Auto-create user for demo purposes if not found in mock list but matches email format
  //   if (email.includes('@')) {
  //       const newUser: User = {
  //           id: Date.now().toString(),
  //           firstName: 'Demo',
  //           lastName: role.charAt(0).toUpperCase() + role.slice(1),
  //           email,
  //           role,
  //           avatar: `https://picsum.photos/200?random=${Date.now()}`
  //       };
  //       setUser(newUser);
  //       localStorage.setItem('vet_app_user', JSON.stringify(newUser));
  //       return true;
  //   }
  //   return false;
  // };


  const login = async (email: string, role: UserRole, password: string): Promise<boolean> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const response = await fetch('https://vetforumindia.com/api/vetforumindia/v1/authentication/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: role}),
      });
      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data?.message || data?.error || `Login failed (${response.status})`;
        setAuthError(errorMessage);
        return false;
      }

      if (data.user && data.token) {
        setUser(data.user);
        localStorage.setItem('vet_app_user', JSON.stringify(data.user));
        localStorage.setItem('auth_token', data.token);
        setAuthError(null);
        return true;
      }

      const fallbackError = data?.error || 'Login failed';
      setAuthError(fallbackError);
      return false;
    } catch (error) {
      console.error("Login Error:", error);
      const message = error instanceof Error ? error.message : 'Network error occurred';
      setAuthError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };


  const logout = () => {
    setUser(null);
    localStorage.removeItem('vet_app_user');
    localStorage.removeItem('auth_token');
  };

  const register = async (userData: any): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      
      // Add all user data to FormData
      Object.keys(userData).forEach(key => {
        if (userData[key] !== undefined && userData[key] !== null) {
          if (key === 'document' && userData[key] instanceof File) {
            formData.append(key, userData[key]);
          } else {
            formData.append(key, userData[key].toString());
          }
        }
      });

      const response = await fetch('https://vetforumindia.com/api/vetforumindia/v1/authentication/register', {
        method: 'POST',
        body: formData,
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.message || responseData.error || `Registration failed (${response.status})`;
        return { success: false, error: errorMessage };
      }

      // Update local state and storage
      setUser(responseData.user || responseData);
      localStorage.setItem('vet_app_user', JSON.stringify(responseData.user || responseData));
      if (responseData.token) {
        localStorage.setItem('auth_token', responseData.token);
      }
      
      return { success: true };
    } catch (error) {
      console.error("Registration Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Network error occurred";
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    try {
      const response = await fetch('https://vetforumindia.com/api/vetforumindia/v1/authentication/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        localStorage.setItem('vet_app_user', JSON.stringify(data.user));
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
    }
  };

  const updateUser = async (updatedData: any): Promise<{ success: boolean; error?: string }> => {
    const token = localStorage.getItem('auth_token');
    if (!token) return { success: false, error: 'No authentication token' };

    try {
      const formData = new FormData();
      
      // Add all updated data to FormData
      Object.keys(updatedData).forEach(key => {
        if (updatedData[key] !== undefined && updatedData[key] !== null) {
          if (updatedData[key] instanceof File) {
            formData.append(key, updatedData[key]);
          } else {
            formData.append(key, updatedData[key].toString());
          }
        }
      });

      const response = await fetch('https://vetforumindia.com/api/vetforumindia/v1/authentication/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.message || responseData.error || 'Update failed';
        return { success: false, error: errorMessage };
      }

      setUser(responseData.user);
      localStorage.setItem('vet_app_user', JSON.stringify(responseData.user));
      return { success: true };
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, error: 'Network error occurred' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateUser, fetchProfile, isLoading, authError, clearAuthError: () => setAuthError(null) }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
