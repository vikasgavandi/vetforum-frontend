import React, { useState } from 'react';
import { MOCK_POSTS } from '../services/mockDatabase';
import { Post, UserRole } from '../types';
import { Megaphone, Bell, Calendar, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Announcements: React.FC = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Post[]>(MOCK_POSTS.filter(p => p.type === 'announcement'));
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const newAnnounce: Post = {
        id: `a-${Date.now()}`,
        authorId: user.id,
        authorName: 'Admin System',
        authorRole: UserRole.ADMIN,
        title: title,
        content: content,
        likes: 0,
        createdAt: new Date().toISOString(),
        type: 'announcement'
    };
    setAnnouncements([newAnnounce, ...announcements]);
    setIsCreating(false);
    setTitle('');
    setContent('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                Official Announcements <Megaphone className="text-red-500" size={24}/>
            </h1>
            <p className="text-slate-500 mt-1">Stay updated with the latest news, events, and system updates.</p>
        </div>
        {user?.role === UserRole.ADMIN && (
            <button 
                onClick={() => setIsCreating(!isCreating)}
                className="mt-4 md:mt-0 px-6 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium shadow-lg transition-all flex items-center gap-2"
            >
                <Plus size={18} /> New Announcement
            </button>
        )}
      </div>

      {isCreating && (
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-red-100 animate-in fade-in slide-in-from-top-4 border-l-4 border-l-red-500">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Post New Announcement</h3>
              <form onSubmit={handleCreate} className="space-y-4">
                  <input 
                      type="text" 
                      placeholder="Title"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none font-bold"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                  />
                  <textarea 
                      placeholder="Details..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none h-32 resize-none"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      required
                  />
                  <div className="flex justify-end gap-3">
                      <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-500 hover:text-slate-800">Cancel</button>
                      <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium">Post Now</button>
                  </div>
              </form>
          </div>
      )}

      <div className="relative border-l-2 border-slate-200 ml-4 md:ml-8 space-y-12 py-4">
          {announcements.map((item, index) => (
              <div key={item.id} className="relative pl-8 md:pl-12 group">
                  {/* Timeline Dot */}
                  <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-slate-300 group-hover:border-red-500 transition-colors z-10"></div>
                  
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group-hover:border-red-100">
                      <div className="flex justify-between items-start mb-3">
                          <h3 className="text-lg font-bold text-slate-800 group-hover:text-red-600 transition-colors">
                              {item.title}
                          </h3>
                          <span className="flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">
                              <Calendar size={12}/>
                              {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed text-sm">
                          {item.content}
                      </p>
                      
                      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 font-medium">
                          <Bell size={12} className="text-red-500" />
                          <span>Posted by Admin</span>
                      </div>
                  </div>
              </div>
          ))}
      </div>
      
      {announcements.length === 0 && (
         <div className="text-center py-12">
            <p className="text-slate-400">No announcements at this time.</p>
         </div>
      )}
    </div>
  );
};