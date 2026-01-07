
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { MOCK_USERS } from '../services/mockDatabase';

interface AuthContextType {
  user: User | null;
  login: (email: string, role: UserRole, password:string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Partial<User>) => Promise<boolean>;
  updateUser: (updatedData: Partial<User>) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate session check
    const storedUser = localStorage.getItem('vet_app_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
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
    try {
      const response = await fetch('https://vetforumindia.com/api/vetforumindia/v1/authentication/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      
      setUser(data.user);
      localStorage.setItem('vet_app_user', JSON.stringify(data.user));
      localStorage.setItem('auth_token', data.token);

      return true;
    } catch (error) {
      console.error("Login Error:", error);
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

  const register = async (userData: Partial<User>): Promise<boolean> => {
  setIsLoading(true);
  try {
    const response = await fetch('https://vetforumindia.com/api/vetforumindia/v1/authentication/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      // Handle specific errors (e.g., email already exists)
      const errorData = await response.json();
      throw new Error(errorData.message || 'Registration failed');
    }

    const savedUser = await response.json();

    // Update local state and storage
    setUser(savedUser);
    localStorage.setItem('vet_app_user', JSON.stringify(savedUser));
    
    return true;
  } catch (error) {
    console.error("Registration Error:", error);
    alert(error instanceof Error ? error.message : "An error occurred");
    return false;
  } finally {
    setIsLoading(false);
  }
};

  const updateUser = async (updatedData: Partial<User>) => {
    if (!user) return;
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('vet_app_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
