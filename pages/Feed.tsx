import React, { useState, useRef, useEffect } from 'react';
import { MOCK_POSTS } from '../services/mockDatabase';
import { Post } from '../types';
import { Heart, MessageCircle, Share2, MoreHorizontal, Image as ImageIcon, Send, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = "https://vetforumindia.com/api/vetforumindia/v1/posts";

export const Feed: React.FC = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auth helper
  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  };

  // Fetch posts from API
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(API_URL, {
          headers: getAuthHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch posts');
        
        const data = await response.json();
        const postData = Array.isArray(data) ? data : data.data || [];
        setPosts(postData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
        // Fallback to mock data if API fails
        setPosts(MOCK_POSTS.filter(p => p.type === 'post'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || (!newPostContent.trim() && !selectedImage)) return;
    
    setIsPosting(true);
    const postData = {
      content: newPostContent,
      image: selectedImage
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(postData),
      });

      if (response.ok) {
        const result = await response.json();
        const newPost = result.data || result;
        setPosts([newPost, ...posts]);
        setNewPostContent('');
        handleRemoveImage();
      } else {
        const error = await response.json();
        alert(error.error || "Failed to create post");
      }
    } catch (err) {
      alert("Failed to create post. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  const handleLike = async (postId: string) => {
    const isLiked = likedPosts.has(postId);
    
    try {
      const response = await fetch(`${API_URL}/${postId}/like`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const result = await response.json();
        
        // Update liked posts state
        setLikedPosts(prev => {
          const newSet = new Set(prev);
          if (isLiked) {
            newSet.delete(postId);
          } else {
            newSet.add(postId);
          }
          return newSet;
        });
        
        // Update post likes count
        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { ...post, likes: result.likes || (isLiked ? post.likes - 1 : post.likes + 1) }
            : post
        ));
      }
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold text-slate-900">Social Feed</h1>
            <p className="text-slate-500">Connect with fellow veterinarians and pet owners.</p>
        </div>
      </div>

      {/* Create Post Widget */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex gap-4">
            <img src={user?.avatar || "https://i.pravatar.cc/150"} alt="User" className="w-10 h-10 rounded-full object-cover" />
            <div className="flex-1">
                <form onSubmit={handleCreatePost}>
                    <textarea 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-none resize-none transition-all"
                        placeholder="What's on your mind? Share a case or ask a question..."
                        rows={3}
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                    />
                    
                    {selectedImage && (
                      <div className="relative mt-3 mb-2">
                        <img src={selectedImage} alt="Preview" className="w-full max-h-60 object-cover rounded-lg border border-slate-200" />
                        <button 
                          type="button"
                          onClick={handleRemoveImage} 
                          className="absolute top-2 right-2 bg-slate-900/70 hover:bg-slate-900 text-white p-1.5 rounded-full transition-colors"
                        >
                          <X size={16}/>
                        </button>
                      </div>
                    )}

                    <div className="flex justify-between items-center mt-3">
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          hidden 
                          accept="image/*" 
                          onChange={handleImageSelect} 
                        />
                        <button 
                          type="button" 
                          onClick={() => fileInputRef.current?.click()}
                          className="text-slate-400 hover:text-teal-600 transition-colors flex items-center gap-2 text-sm"
                        >
                            <ImageIcon size={18} />
                            <span>Add Photo</span>
                        </button>
                        <button 
                            type="submit" 
                            disabled={(!newPostContent.trim() && !selectedImage) || isPosting}
                            className="bg-teal-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-teal-700 transition-all shadow-md shadow-teal-600/20 disabled:opacity-50 disabled:shadow-none flex items-center gap-2"
                        >
                            {isPosting ? (
                              <>
                                <Loader2 size={16} className="animate-spin" />
                                Posting...
                              </>
                            ) : (
                              'Post'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin mb-2" size={32} />
          <p>Loading posts...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center">
          {error}
        </div>
      )}

      {/* Posts Feed */}
      {!isLoading && (
        <div className="space-y-6">
          {posts.map(post => (
              <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 transition-all hover:shadow-md">
                  <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 border border-slate-200 overflow-hidden">
                            {post.author?.profilePhoto ? (
                              <img src={post.author.profilePhoto} className="w-full h-full object-cover" />
                            ) : (
                              (post.author?.firstName?.charAt(0) || post.authorName?.charAt(0) || 'U')
                            )}
                          </div>
                          <div>
                              <h4 className="font-bold text-slate-900">
                                {post.author ? `${post.author.firstName} ${post.author.lastName}` : post.authorName}
                              </h4>
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                  <span className={`capitalize font-medium ${
                                    (post.author?.isVeterinarian || post.authorRole === 'veterinarian') 
                                      ? 'text-blue-600' 
                                      : 'text-slate-500'
                                  }`}>
                                      {post.author?.isVeterinarian ? 'Veterinarian' : (post.authorRole || 'User')}
                                  </span> 
                                  <span>•</span> 
                                  {new Date(post.createdAt).toLocaleDateString()}
                              </p>
                          </div>
                      </div>
                      <button className="text-slate-400 hover:text-slate-600">
                          <MoreHorizontal size={20} />
                      </button>
                  </div>
                  
                  {post.content && (
                     <p className="text-slate-800 whitespace-pre-wrap leading-relaxed mb-4">{post.content}</p>
                  )}

                  {(post.imageUrl || post.image) && (
                      <div className="rounded-xl overflow-hidden mb-4 bg-slate-100">
                          <img 
                            src={post.imageUrl || post.image} 
                            alt="Post content" 
                            className="w-full h-auto object-cover max-h-[500px]"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                      </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-slate-500">
                      <div className="flex space-x-6">
                          <button 
                            onClick={() => handleLike(post.id)}
                            className={`flex items-center space-x-2 transition-colors group ${
                              likedPosts.has(post.id) 
                                ? 'text-red-500 hover:text-red-600' 
                                : 'text-slate-500 hover:text-red-500'
                            }`}
                          >
                              <Heart 
                                size={20} 
                                className="group-hover:scale-110 transition-transform" 
                                fill={likedPosts.has(post.id) ? 'currentColor' : 'none'}
                              />
                              <span className="text-sm font-medium">{post.likes || 0}</span>
                          </button>
                          <button className="flex items-center space-x-2 hover:text-blue-500 transition-colors group">
                              <MessageCircle size={20} className="group-hover:scale-110 transition-transform" />
                              <span className="text-sm font-medium">Comment</span>
                          </button>
                      </div>
                      <button className="flex items-center space-x-2 hover:text-teal-500 transition-colors">
                          <Share2 size={20} />
                          <span className="text-sm font-medium">Share</span>
                      </button>
                  </div>
              </div>
          ))}
          {posts.length === 0 && !error && (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                  <p className="text-slate-400">No posts yet. Be the first to share!</p>
              </div>
          )}
        </div>
      )}
    </div>
  );
};