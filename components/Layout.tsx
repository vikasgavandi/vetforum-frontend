import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import {
  Menu, X, Home, Calendar, Video, FileText,
  Users, Settings, LogOut, Briefcase, PlusCircle,
  MessageSquare, Search, HelpCircle, Trophy, Bell,
  Newspaper, Megaphone, Activity
} from 'lucide-react';
import { AIChatWidget } from './AIChatWidget';
import vetLogo from '../images/Vet forum india logo final.svg';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
    const isActive = location.pathname === to;
    return (
      <Link
        to={to}
        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all mb-1 ${
          isActive 
            ? 'bg-green-50 text-green-700 font-semibold' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <Icon size={20} className={isActive ? "text-green-600" : "text-slate-400"} />
        <span>{label}</span>
      </Link>
    );
  };

  if (!user) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-100 h-full flex-shrink-0">
        <div className="p-6 flex items-center space-x-2">
            {/* <div className="p-2 rounded-lg">
                <img src={vetLogo} alt="Vet Forum India Logo" className="w-16 h-16" />
                </div>
                <div>
                <h1 className="text-xl font-bold text-slate-800 leading-tight">VET FORUM<br/><span className="text-blue-600">INDIA</span></h1>
                </div> */}
              <img src={vetLogo} alt="Vet Forum India Logo" />
        </div>

        <nav className="flex-1 px-4 py-2 overflow-y-auto custom-scrollbar">
          <p className="px-4 text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Main Menu</p>
          {(user.isVeterinarian || user.isAdmin) && <NavItem to="/dashboard" icon={Home} label="Dashboard" />}
          {(user.isVeterinarian || user.isAdmin) && <NavItem to="/feed" icon={Activity} label="Social Feed" />}
          {(user.isVeterinarian || user.isAdmin) && <NavItem to="/contests" icon={Trophy} label="Contests" />}
          <NavItem to="/consultations" icon={Calendar} label="Experts" />
          
          <p className="px-4 text-xs font-bold text-slate-400 uppercase mb-4 mt-8 tracking-wider">Resources</p>
          {(user.isVeterinarian || user.isAdmin) && <NavItem to="/blogs" icon={Newspaper} label="Blogs & Articles" />}
          {(user.isVeterinarian || user.isAdmin) && <NavItem to="/announcements" icon={Megaphone} label="Announcements" />}
          {(user.isVeterinarian || user.isAdmin) && <NavItem to="/jobs" icon={Briefcase} label="Jobs" />}
          
          <p className="px-4 text-xs font-bold text-slate-400 uppercase mb-4 mt-8 tracking-wider">Account</p>
          <NavItem to="/profile" icon={FileText} label="Profile" />
        </nav>

        {/* Promo Box */}
        <div className="p-4 mt-auto">
            <div className="bg-gradient-to-tr from-sky-50 via-sky-50 to-sky-200 rounded-2xl p-5 relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-slate-800">22K</h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                        Users are already started using comment feature with personal AI coach...
                    </p>
                </div>
                <FileText className="absolute top-[20px] right-[20px] text-slate-300" size={32} />
            </div>
        </div>

        <div className="p-4">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-white relative">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 flex-shrink-0 z-10">
            {/* Search */}
            <div className="flex-1 max-w-xl">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search for vets, articles, or jobs..." 
                        className="w-full pl-12 pr-4 py-3 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white transition-shadow focus:shadow-sm"
                    />
                </div>
            </div>

            {/* Right Icons */}
            <div className="flex items-center space-x-6">
                <button className="relative text-slate-500 hover:text-slate-800 transition-colors" onClick={() => navigate('/')}>
                    <Home size={22} />
                </button>
                <button className="relative text-slate-500 hover:text-slate-800 transition-colors">
                    <Bell size={22} />
                    <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">3</span>
                </button>
                <button className="text-slate-500 hover:text-slate-800 relative transition-colors">
                    <Settings size={22} />
                </button>
                <button className="text-slate-500 hover:text-slate-800 transition-colors">
                    <HelpCircle size={22} />
                </button>
                <div className="h-8 w-[1px] bg-slate-200"></div>
                <Link to="/profile" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-700">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                    </div>
                    <img src={user.profilePhoto || user.avatar || "https://i.pravatar.cc/150"} alt="Profile" className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover" />
                </Link>
            </div>
        </header>

        {/* Mobile Header (Only visible on small screens) */}
        <div className="md:hidden h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-20">
          <span className="font-bold text-lg text-green-700">VetConnect</span>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 w-full h-[calc(100vh-64px)] bg-white z-50 p-4 space-y-2 overflow-y-auto shadow-xl">
             {(user.isVeterinarian || user.isAdmin) && <NavItem to="/dashboard" icon={Home} label="Dashboard" />}
             {(user.isVeterinarian || user.isAdmin) && <NavItem to="/feed" icon={Activity} label="Feed" />}
             {(user.isVeterinarian || user.isAdmin) && <NavItem to="/contests" icon={Trophy} label="Contests" />}
             <NavItem to="/consultations" icon={Calendar} label="Experts" />
             {(user.isVeterinarian || user.isAdmin) && <NavItem to="/blogs" icon={Newspaper} label="Blogs" />}
             {(user.isVeterinarian || user.isAdmin) && <NavItem to="/announcements" icon={Megaphone} label="Announcements" />}
             {(user.isVeterinarian || user.isAdmin) && <NavItem to="/jobs" icon={Briefcase} label="Jobs" />}
             <NavItem to="/profile" icon={FileText} label="Profile" />
             <button onClick={handleLogout} className="flex items-center space-x-3 px-4 py-3 text-red-600 w-full hover:bg-red-50 rounded-xl transition-colors">
                <LogOut size={20} />
                <span>Sign Out</span>
             </button>
          </div>
        )}

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
            <div className="max-w-7xl mx-auto">
                {children}
            </div>
        </main>

        <AIChatWidget />
      </div>
    </div>
  );
};