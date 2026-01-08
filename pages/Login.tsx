
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { User, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import vetLogo from '../images/vetLogo.svg';
import shieldCheck from '../images/shieldCheck.svg';
import loginImage from '../images/login.svg';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Added for UI completeness
  const [role, setRole] = useState<UserRole>(UserRole.USER);
    const { login, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, role, password);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0065bd] overflow-hidden">
      {/* Left Side - Form */}
      <div className="w-full flex flex-col justify-center px-8 md:px-20 lg:px-20 py-12 relative z-10 bg-[#0065bd]">
        <img src={shieldCheck} className='absolute top-0 right-0 w-64 max-sm:w-32'/>
        <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center p-2">
                    {/* <ShieldCheck className="text-[#0065bd]" size={32} /> */}
                    <img src={vetLogo} />
                </div>
                <div>
                     <h1 className="text-3xl font-bold text-white tracking-tight">VET<br/>FORUM<br/>INDIA</h1>
                </div>
            </div>
        </div>

        <div className="space-y-6 max-w-md">
            <h2 className="text-2xl font-semibold text-white mb-8">Sign In</h2>
            
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="relative group">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors" size={20} />
                    <input 
                        type="text" 
                        required 
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); if (clearAuthError) clearAuthError(); }}
                        className="w-full bg-white/10 border border-white/20 rounded-xl py-4 pl-12 pr-4 text-white placeholder-white/50 focus:outline-none focus:bg-white/20 focus:border-white/40 transition-all"
                        placeholder="Enter your username or email"
                    />
                </div>

                <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors" size={20} />
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); if (clearAuthError) clearAuthError(); }}
                        className="w-full bg-white/10 border border-white/20 rounded-xl py-4 pl-12 pr-4 text-white placeholder-white/50 focus:outline-none focus:bg-white/20 focus:border-white/40 transition-all"
                        placeholder="Enter your password"
                    />
                </div>

                {/* Role Toggle for Demo purposes */}
                {/* <div className="flex bg-white/10 p-1 rounded-lg">
                    {[UserRole.USER, UserRole.VET].map((r) => (
                        <button
                            key={r}
                            type="button"
                            onClick={() => { setRole(r); if (clearAuthError) clearAuthError(); }}
                            className={`flex-1 py-1 text-xs font-medium rounded capitalize transition-all ${
                                role === r 
                                ? 'bg-white text-[#0065bd] shadow-sm' 
                                : 'text-white/70 hover:text-white'
                            }`}
                        >
                            {r}
                        </button>
                    ))}
                </div> */}

                {authError && (
                    <div className="mt-2 p-3 bg-red-600 text-white rounded-md text-sm">
                        {authError}
                    </div>
                )}

                <button 
                    type="submit" 
                    className="w-full py-4 bg-[#7ab84f] hover:bg-[#6ca545] text-white font-bold rounded-xl transition-all shadow-lg shadow-green-900/10 flex items-center justify-center gap-2 mt-4"
                >
                    Login / Register <ArrowRight size={20} />
                </button>
            </form>

            <div className="mt-8">
                <Link to="/register" className="text-white/80 text-sm hover:text-white underline hover:no-underline transition-all">
                    Don't have an account? Register here
                </Link>
            </div>
            
             {/* <div className="mt-8 p-4 bg-white/5 rounded-xl text-xs text-white/40 border border-white/10">
                <p className="font-bold mb-1 text-white/60">Demo Credentials:</p>
                <p>Admin: admin@vetconnect.com</p>
                <p>Vet: sarah@vetconnect.com</p>
                <p>User: Any valid email</p>
            </div> */}
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex w-full bg-[#0065bd] relative items-center justify-end overflow-hidden">
          {/* Background Circles */}
          {/* <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border-[40px] border-white/5 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border-[40px] border-white/5 rounded-full"></div> */}
          
          {/* Icons Pattern */}
          {/* <div className="relative z-10 grid grid-cols-3 gap-12 opacity-80 p-12">
              <div className="bg-white p-6 rounded-3xl shadow-xl rotate-12 transform hover:scale-110 transition-transform"><img src="https://cdn-icons-png.flaticon.com/512/3047/3047928.png" className="w-16 h-16 opacity-80" alt="med kit"/></div>
              <div className="bg-white p-6 rounded-3xl shadow-xl -rotate-6 transform hover:scale-110 transition-transform mt-12"><img src="https://cdn-icons-png.flaticon.com/512/616/616408.png" className="w-16 h-16 opacity-80" alt="cat"/></div>
              <div className="bg-white p-6 rounded-3xl shadow-xl rotate-6 transform hover:scale-110 transition-transform"><img src="https://cdn-icons-png.flaticon.com/512/2991/2991148.png" className="w-16 h-16 opacity-80" alt="thermometer"/></div>
              <div className="bg-white p-6 rounded-3xl shadow-xl -rotate-12 transform hover:scale-110 transition-transform"><img src="https://cdn-icons-png.flaticon.com/512/194/194279.png" className="w-16 h-16 opacity-80" alt="bone"/></div>
              <div className="bg-white p-6 rounded-3xl shadow-xl rotate-3 transform hover:scale-110 transition-transform mt-8"><img src="https://cdn-icons-png.flaticon.com/512/2313/2313936.png" className="w-16 h-16 opacity-80" alt="stethoscope"/></div>
              <div className="bg-white p-6 rounded-3xl shadow-xl -rotate-3 transform hover:scale-110 transition-transform"><img src="https://cdn-icons-png.flaticon.com/512/3028/3028578.png" className="w-16 h-16 opacity-80" alt="microscope"/></div>
          </div> */}
          <img src={loginImage}/>
      </div>
    </div>
  );
};
