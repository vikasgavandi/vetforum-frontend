import React from 'react';
import { useAuth } from '../context/AuthContext';
import { MOCK_CONTESTS, MOCK_CONSULTATIONS, MOCK_POSTS } from '../services/mockDatabase';
import { UserRole } from '../types';
import { Calendar, Clock, ChevronRight, CheckCircle, Award, Briefcase, Video, Newspaper, Megaphone, Users, ArrowUpRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) return null;

  const upcomingContest = MOCK_CONTESTS.find(c => c.status === 'upcoming');
  const recentAnnouncement = MOCK_POSTS.find(p => p.type === 'announcement');
  const recentArticles = MOCK_POSTS.filter(p => p.type === 'blog').slice(0, 2);

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-slate-100 via-neutral-50 to-amber-50 rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center shadow-sm border relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-200 rounded-full blur-3xl opacity-20 -mr-16 -mt-16 pointer-events-none"></div>
        
        <div className="space-y-4 relative z-10">
            <div>
                <h1 className="text-3xl font-bold text-slate-500">
                    Hello!<br/>
                    Good Morning, <span className="text-blue-600">{user.firstName=='Admin'? 'Preetam': user.firstName}!</span>
                </h1>
                <p className="text-slate-500 mt-2 text-sm">
                    Let's make today productive. Here is your overview.
                </p>
            </div>
            
            {user.role === UserRole.VET && (
                 <Link to="/consultations" className="inline-block bg-teal-600 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-teal-700 transition-colors shadow-lg shadow-teal-600/20">
                    Check Appointments
                 </Link>
            )}
        </div>
        
        <div className="hidden md:block relative z-10">
            <div className="bg-white/60 backdrop-blur-md p-4 rounded-xl border border-white/60 shadow-sm">
                <div className="flex items-center gap-3 text-slate-600">
                     <CheckCircle className="text-blue-500" />
                     <span className="font-medium">Profile Verified</span>
                </div>
            </div>
        </div>
      </div>

      {/* Users in number */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col shadow-sm border border-slate-100 rounded-b-xl">
            <div className="flex justify-between items-center bg-slate-100 p-8 rounded-t-xl">
                <div>
                    <p>Total User</p>
                    <h2 className="text-3xl">1200</h2>
                </div>
                <Users size={48}/>
            </div>
            <div className="flex justify-between items-center p-8">
                <div className="flex">
                    <ArrowUpRight color="green" />
                    <span>2.67% Last month</span>
                </div>
                <div className="flex">
                    <span>View details</span>
                    <ArrowRight />
                </div>
            </div>
        </div>
        <div className="flex flex-col shadow-sm border border-slate-100 rounded-b-xl">
            <div className="flex justify-between items-center bg-slate-100 p-8 rounded-t-xl">
                <div>
                    <p>Active User</p>
                    <h2 className="text-3xl">1200</h2>
                </div>
                <Users size={48}/>
            </div>
            <div className="flex justify-between items-center p-8 rounded-b-xl">
                <div className="flex">
                    <ArrowUpRight color="green" />
                    <span>2.67% Last month</span>
                </div>
                <div className="flex">
                    <span>View details</span>
                    <ArrowRight />
                </div>
            </div>
        </div>

      </div>

      {/* Latest Announcement Banner */}
      {recentAnnouncement && (
          <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-4">
                  <div className="bg-red-500 p-2 rounded-lg">
                      <Megaphone size={20} className="text-white" />
                  </div>
                  <div>
                      <h4 className="font-bold text-sm">Announcement: {recentAnnouncement.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{recentAnnouncement.content}</p>
                  </div>
              </div>
              <Link to="/announcements" className="text-xs font-bold text-red-400 hover:text-red-300 whitespace-nowrap px-4">Read More</Link>
          </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column */}
        <div className="space-y-8">
            
            {/* Recommended Learning / Contest */}
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        Featured Contest
                    </h2>
                    <Link to="/contests" className="text-teal-600 text-sm font-medium">View All</Link>
                </div>
                
                {upcomingContest ? (
                    <div className="bg-slate-50 p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-bold text-slate-800 w-2/3">{upcomingContest.title}</h3>
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
                                Upcoming
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm mb-6">{upcomingContest.category}</p>
                        
                        <div className="grid grid-cols-2 gap-y-4 gap-x-8 mb-6">
                            <div className="flex items-center gap-2 text-slate-600 text-sm">
                                <span className="bg-orange-100 p-1 rounded text-orange-600"><Award size={14}/></span>
                                <span>Intermediate</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 text-sm">
                                 <span className="bg-yellow-100 p-1 rounded text-yellow-600"><Award size={14}/></span>
                                <span>{upcomingContest.credits}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 text-sm">
                                <Calendar size={16} className="text-green-600" />
                                <span>{upcomingContest.date}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 text-sm">
                                <Clock size={16} className="text-green-600" />
                                <span>{upcomingContest.duration}</span>
                            </div>
                        </div>

                        <div className="bg-green-50 rounded-xl p-4 flex justify-between items-center border border-green-100">
                            <span className="text-2xl font-bold text-slate-700">₹{upcomingContest.price}</span>
                            <button className="bg-green-600 text-white px-8 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20">
                                Register
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white p-8 rounded-2xl text-center text-slate-400 border border-slate-100">
                        No active contests.
                    </div>
                )}
            </div>

            {/* Latest Articles Summary */}
            <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-800">Latest Articles</h2>
                    <Link to="/blogs" className="text-teal-600 text-sm font-medium">Read More</Link>
                </div>
                <div className="grid gap-4">
                    {recentArticles.map(article => (
                        <Link key={article.id} to="/blogs" className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex gap-4 hover:border-teal-200 transition-colors">
                            <div className="w-16 h-16 bg-slate-100 rounded-lg flex-shrink-0 overflow-hidden">
                                <img src={`https://images.unsplash.com/photo-1576201836106-db1758fd1c97?q=80&w=200&auto=format&fit=crop&random=${article.id}`} className="w-full h-full object-cover" alt="Blog" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{article.title}</h4>
                                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{article.content}</p>
                                <div className="mt-2 text-[10px] text-slate-400 font-bold uppercase">
                                    {article.authorName} • {new Date(article.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

        </div>

        {/* Right Column */}
        <div className="space-y-8">
            {/* Schedule */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Your Schedule</h2>
                 <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                    {MOCK_CONSULTATIONS.filter(c => c.status === 'scheduled').slice(0, 3).map((consult) => (
                        <div key={consult.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-teal-200 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className="bg-white p-3 rounded-full shadow-sm text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                                    <Video size={20} />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-800 text-sm">{user.role === UserRole.VET ? consult.userName : consult.vetName}</h4>
                                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                                       <Clock size={12}/> {new Date(consult.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                       <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                       {new Date(consult.date).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <Link to={`/consultation/${consult.id}/room`} className="text-teal-600 hover:bg-teal-50 p-2 rounded-full">
                                <ChevronRight size={18} />
                            </Link>
                        </div>
                    ))}
                    {MOCK_CONSULTATIONS.filter(c => c.status === 'scheduled').length === 0 && (
                         <div className="text-center py-8">
                             <Calendar className="mx-auto text-slate-300 mb-2" size={32} />
                             <p className="text-slate-400 text-sm">No upcoming appointments.</p>
                         </div>
                    )}
                    
                    <Link to="/consultations" className="block text-center text-xs font-bold uppercase text-teal-600 py-2 hover:underline tracking-wide">
                        View Full Calendar
                    </Link>
                 </div>
            </div>

             {/* Job Alerts Snippet */}
             <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-slate-800">Job Alerts</h3>
                        <p className="text-xs text-slate-500 mt-1">3 new positions matching your profile</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg text-blue-600">
                        <Briefcase size={20} />
                    </div>
                </div>
                <Link to="/jobs" className="bg-blue-600 text-white px-4 py-3 rounded-xl text-sm font-medium hover:bg-blue-700 transition-all text-center shadow-lg shadow-blue-600/20">
                    Explore Opportunities
                </Link>
             </div>
        </div>

      </div>
    </div>
  );
};