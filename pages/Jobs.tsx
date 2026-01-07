
import React, { useState, useEffect } from 'react';
import { MOCK_JOBS } from '../services/mockDatabase';
import { Job } from '../types';
import { Briefcase, MapPin, Building, Clock, Plus, CheckCircle, ArrowUpRight, X, DollarSign, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const API_URL = "https://vetforumindia.com/api/vetforumindia/v1/jobs";

export const Jobs: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  
  // Check if user is admin
  const isAdmin = user?.role === UserRole.ADMIN || user?.isAdmin;

  // Auth helper
  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  };

  // Fetch jobs from API
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(API_URL);
        
        if (response.status === 500) {
          console.warn('Jobs API server error, using mock data');
          setJobs(MOCK_JOBS);
          setError(null);
          return;
        }
        
        if (!response.ok) {
          throw new Error(`Failed to fetch jobs: ${response.status}`);
        }
        
        const data = await response.json();
        if (data.success && data.data) {
          setJobs(data.data);
        } else {
          setJobs([]);
        }
        setError(null);
      } catch (err) {
        console.error('Jobs fetch error:', err);
        setError('API not available, showing sample jobs');
        setJobs(MOCK_JOBS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, []);
  
  const [newJob, setNewJob] = useState<Partial<Job>>({
      title: '',
      organization: '',
      location: 'Hybrid',
      qualification: '',
      description: '',
      salary: '',
      experience: '0-2 years',
      type: 'Full-time'
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !isAdmin) {
        alert('Only admins can create job posts');
        return;
      }

      setIsPosting(true);
      const jobData = {
          title: newJob.title || 'Untitled Position',
          designation: newJob.title || 'Not Specified',
          organization: newJob.organization || 'Vet Forum India',
          location: newJob.location || 'Remote',
          jobDescription: newJob.description || 'No description provided.',
          salary: newJob.salary || 'Not Disclosed',
          experience: newJob.experience || 'Freshers',
          qualification: newJob.qualification || 'Not Specified',
          type: newJob.type || 'Full-time'
      };

      try {
        const response = await fetch(`https://vetforumindia.com/api/vetforumindia/v1/admin/jobs`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(jobData),
        });

        if (response.status === 401) {
          alert('Session expired. Please login again.');
          localStorage.removeItem('auth_token');
          return;
        }

        if (response.ok) {
          const result = await response.json();
          const newJobPost = result.data || result;
          setJobs([newJobPost, ...jobs]);
        } else {
          // Fallback to mock behavior if API fails
          const job: Job = {
              id: `j-${Date.now()}`,
              title: jobData.title,
              organization: jobData.organization,
              location: jobData.location,
              qualification: jobData.qualification,
              description: jobData.description,
              salary: jobData.salary,
              experience: jobData.experience,
              type: jobData.type as 'Full-time' | 'Part-time' | 'Contract',
              postedAt: new Date().toISOString()
          };
          setJobs([job, ...jobs]);
        }
        
        setIsCreating(false);
        // Reset form
        setNewJob({
            title: '',
            organization: '',
            location: 'Hybrid',
            qualification: '',
            description: '',
            salary: '',
            experience: '0-2 years',
            type: 'Full-time'
        });
      } catch (err) {
        console.error('Job creation error:', err);
        alert('Failed to create job. Please try again.');
      } finally {
        setIsPosting(false);
      }
  };

  if (isCreating) {
      return (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4">
             <div className="flex justify-between items-center mb-8">
                 <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        Post a Vacancy <span className="text-blue-500"><CheckCircle size={20} className="inline"/></span>
                    </h1>
                    <p className="text-slate-500 mt-1">Find the best talent for your clinic or organization.</p>
                 </div>
                 <button onClick={() => setIsCreating(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                     <X size={24} className="text-slate-400" />
                 </button>
             </div>

             <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                 <form onSubmit={handleCreateSubmit} className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Job Title / Designation</label>
                             <input 
                                type="text" 
                                required
                                placeholder="e.g. Senior Veterinary Surgeon" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                                value={newJob.title}
                                onChange={e => setNewJob({...newJob, title: e.target.value})}
                             />
                         </div>
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Organization Name</label>
                             <input 
                                type="text" 
                                required
                                placeholder="e.g. Apollo Vet Clinic" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                                value={newJob.organization}
                                onChange={e => setNewJob({...newJob, organization: e.target.value})}
                             />
                         </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Experience Required</label>
                             <input 
                                type="text" 
                                placeholder="e.g. 3-5 years" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                                value={newJob.experience}
                                onChange={e => setNewJob({...newJob, experience: e.target.value})}
                             />
                         </div>
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Salary Range</label>
                             <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input 
                                    type="text" 
                                    placeholder="e.g. ₹12L - ₹15L PA" 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-green-500"
                                    value={newJob.salary}
                                    onChange={e => setNewJob({...newJob, salary: e.target.value})}
                                />
                             </div>
                         </div>
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Job Type</label>
                             <select 
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                                value={newJob.type}
                                onChange={e => setNewJob({...newJob, type: e.target.value as any})}
                             >
                                 <option value="Full-time">Full-time</option>
                                 <option value="Part-time">Part-time</option>
                                 <option value="Contract">Contract</option>
                             </select>
                         </div>
                     </div>

                     <div className="space-y-2">
                         <label className="text-sm font-semibold text-slate-700">Qualification</label>
                         <input 
                            type="text" 
                            placeholder="e.g. MVSc or BVSc" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                            value={newJob.qualification}
                            onChange={e => setNewJob({...newJob, qualification: e.target.value})}
                         />
                     </div>

                     <div className="space-y-2">
                         <label className="text-sm font-semibold text-slate-700">Location</label>
                         <input 
                            type="text" 
                            placeholder="e.g. Mumbai (Hybrid)" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                            value={newJob.location}
                            onChange={e => setNewJob({...newJob, location: e.target.value})}
                         />
                     </div>

                     <div className="space-y-2">
                         <label className="text-sm font-semibold text-slate-700">Job Description</label>
                         <textarea 
                            rows={5}
                            placeholder="Describe the role, responsibilities, and requirements..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500 resize-none"
                            value={newJob.description}
                            onChange={e => setNewJob({...newJob, description: e.target.value})}
                         />
                     </div>

                     <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsCreating(false)} className="px-6 py-3 text-slate-500 hover:bg-slate-50 rounded-lg font-medium transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={isPosting} className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20 disabled:opacity-50 flex items-center gap-2">
                            {isPosting ? (
                              <>
                                <Loader2 size={16} className="animate-spin" />
                                Posting...
                              </>
                            ) : (
                              'Post Job'
                            )}
                        </button>
                     </div>
                 </form>
             </div>
          </div>
      );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-800">Career Opportunities</h1>
           <p className="text-slate-500 mt-1">Explore openings or hire the best professionals.</p>
        </div>
        {isAdmin && (
            <button 
                onClick={() => setIsCreating(true)}
                className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-all flex items-center gap-2 shadow-lg shadow-green-600/20"
            >
                <Plus size={18} /> Post a Job
            </button>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin mb-2" size={32} />
          <p>Loading job opportunities...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center">
          {error}
        </div>
      )}

      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                <p className="text-slate-400">No job opportunities available.</p>
              </div>
            ) : (
              jobs.map((job: any) => (
                  <div key={job.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group flex flex-col h-full">
                      <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                              <h3 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-teal-600 transition-colors line-clamp-2">{job.title}</h3>
                              <p className="text-sm font-semibold text-slate-600 mt-1">{job.organization}</p>
                          </div>
                          <ArrowUpRight className="text-slate-300 group-hover:text-teal-600 transition-colors flex-shrink-0 ml-2" />
                      </div>

                      <div className="space-y-3 mb-6 flex-1">
                          <div className="flex items-center gap-3 text-sm text-slate-500">
                              <Briefcase size={16} className="text-slate-400" />
                              <span>{job.designation || 'Not Specified'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-slate-500">
                               <Building size={16} className="text-slate-400"/> 
                               <span>{job.salary || 'Not Disclosed'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-slate-500">
                              <MapPin size={16} className="text-slate-400" />
                              <span>{job.location}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-3 mt-2 pt-2 border-t border-slate-50">
                              {job.jobDescription}
                          </p>
                          {job.qualification && job.qualification !== 'Not Specified' && (
                            <div className="text-xs text-slate-600">
                              <strong>Qualification:</strong> {job.qualification}
                            </div>
                          )}
                      </div>

                      <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 uppercase tracking-wide mb-4">
                          <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100">
                            {job.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {job.expiryDate && (
                            <span className="bg-orange-50 text-orange-700 px-2 py-1 rounded border border-orange-100">
                              Expires: {new Date(job.expiryDate).toLocaleDateString()}
                            </span>
                          )}
                      </div>
                      
                      <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center text-xs text-slate-400">
                          <span>Posted {new Date(job.postDate || job.createdAt).toLocaleDateString()}</span>
                          {job.contactEmail ? (
                            <a href={`mailto:${job.contactEmail}`} className="text-teal-600 font-bold hover:underline">
                              Apply Now
                            </a>
                          ) : (
                            <button className="text-teal-600 font-bold hover:underline">Apply Now</button>
                          )}
                      </div>
                  </div>
              ))
            )}
        </div>
      )}
    </div>
  );
};
