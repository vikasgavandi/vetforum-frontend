
import React, { useState, useEffect } from 'react';
import { MOCK_CONTESTS } from '../services/mockDatabase';
import { Contest, QuizQuestion, QuizOption } from '../types';
import { Calendar, Clock, Trophy, Users, Award, Plus, CheckCircle, ArrowRight, Edit, X, Loader2, Trash2, CreditCard, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const ADMIN_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/admin/quiz-cards";
const USER_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/quiz/available";
const QUESTIONS_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/quiz/questions";
const REGISTER_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/quiz/register";
const PAYMENT_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/quiz/payment";
const JOIN_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/quiz/join";
const START_QUIZ_API_URL = "https://vetforumindia.com/api/vetforumindia/v1/quiz/start";

// Fallback to mock data for contests since API endpoint may not be fully implemented 
const USE_MOCK_DATA = false;

export const Contests: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'live' | 'completed'>('upcoming');
  const [contests, setContests] = useState<Contest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [userRegistrations, setUserRegistrations] = useState<{[key: string]: 'registered' | 'paid' | 'joined'}>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Contest | null>(null);
  
  // Editor State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createStep, setCreateStep] = useState(1);

  // Auth helper
  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  };

  // Check if user is admin
  const isAdmin = user?.role === UserRole.ADMIN || user?.isAdmin;

  // Fetch contests from API
  useEffect(() => {
    const fetchContests = async () => {
      try {
        setIsLoading(true);
        
        const token = localStorage.getItem('auth_token');
        if (!token) {
          setError('Please login to view contests');
          return;
        }

        // Choose API URL based on user role
        const apiUrl = isAdmin ? ADMIN_API_URL : USER_API_URL;
        
        const response = await fetch(apiUrl, {
          headers: getAuthHeaders()
        });
        
        if (response.status === 404) {
          console.warn('Quiz API endpoint not implemented');
          setContests([]);
          setError(null);
          return;
        }
        
        if (response.status === 401) {
          setError('Session expired. Please login again.');
          localStorage.removeItem('auth_token');
          return;
        }
        
        if (!response.ok) {
          throw new Error(`Failed to fetch contests: ${response.status}`);
        }
        
        const data = await response.json();
        const contestData = Array.isArray(data) ? data : data.data || [];
        setContests(contestData);
        setError(null);
      } catch (err) {
        console.error('Contest fetch error:', err);
        setError('Failed to load contests');
        setContests([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContests();
  }, [isAdmin]);

  // Form State
  const [formData, setFormData] = useState<Partial<Contest>>({
      title: '',
      category: 'Surgery',
      duration: '30 min',
      price: 0,
      credits: '1 CEU Credits',
      status: 'upcoming',
      questions: []
  });

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const filteredContests = contests.filter(c => c.status === activeTab);

  const handleOpenCreate = () => {
      setEditingId(null);
      setFormData({
        title: '',
        category: 'Surgery',
        duration: '30 min',
        price: 0,
        credits: '1 CEU Credits',
        status: 'upcoming',
        questions: []
      });
      setQuestions([]);
      setCurrentQuestionIndex(0);
      setCreateStep(1);
      setIsEditorOpen(true);
  };

  const handleDelete = async (contestId: string) => {
    if (!isAdmin) {
      alert('Only admins can delete contests');
      return;
    }

    if (!confirm('Are you sure you want to delete this contest?')) {
      return;
    }

    try {
      const response = await fetch(`${ADMIN_API_URL}/${contestId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        setContests(prev => prev.filter(c => c.id !== contestId));
      } else {
        alert('Failed to delete contest');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete contest');
    }
  };
  const handleOpenEdit = (contest: Contest) => {
      setEditingId(contest.id);
      setFormData({
          title: contest.title,
          category: contest.category,
          duration: contest.duration,
          price: contest.price,
          credits: contest.credits,
          status: contest.status
      });
      setQuestions(contest.questions || []);
      setCurrentQuestionIndex(0);
      setCreateStep(1);
      setIsEditorOpen(true);
  };

  const addNewQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: `q-${Date.now()}`,
      text: '',
      options: [
        { id: `opt-${Date.now()}-1`, text: '', isCorrect: false },
        { id: `opt-${Date.now()}-2`, text: '', isCorrect: false }
      ]
    };
    setQuestions(prev => [...prev, newQuestion]);
    setCurrentQuestionIndex(questions.length);
  };

  const removeQuestion = (questionId: string) => {
    const questionIndex = questions.findIndex(q => q.id === questionId);
    setQuestions(prev => prev.filter(q => q.id !== questionId));
    if (currentQuestionIndex >= questions.length - 1) {
      setCurrentQuestionIndex(Math.max(0, questions.length - 2));
    }
  };

  const updateQuestion = (questionId: string, text: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, text } : q
    ));
  };

  const addOption = (questionId: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? {
        ...q,
        options: [...q.options, { id: `opt-${Date.now()}`, text: '', isCorrect: false }]
      } : q
    ));
  };

  const removeOption = (questionId: string, optionId: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? {
        ...q,
        options: q.options.filter(opt => opt.id !== optionId)
      } : q
    ));
  };

  const updateOption = (questionId: string, optionId: string, text: string, isCorrect?: boolean) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? {
        ...q,
        options: q.options.map(opt => 
          opt.id === optionId ? { 
            ...opt, 
            text: text !== undefined ? text : opt.text,
            isCorrect: isCorrect !== undefined ? isCorrect : opt.isCorrect
          } : opt
        )
      } : q
    ));
  };

  const handleSubmit = async () => {
    if (!isAdmin) {
      alert('Only admins can create/edit contests');
      return;
    }

    // Use mock data if API is not ready
    if (USE_MOCK_DATA) {
      // Simulate API behavior with mock data
      if (editingId) {
        setContests(prev => prev.map(c => c.id === editingId ? {
          ...c,
          title: formData.title || c.title,
          category: formData.category || c.category,
          duration: formData.duration || c.duration,
          price: formData.price !== undefined ? formData.price : c.price,
          credits: formData.credits || c.credits,
          status: formData.status || c.status,
          questions: questions
        } : c));
      } else {
        const newContest = {
          id: `q-${Date.now()}`,
          title: formData.title || 'Untitled',
          category: formData.category || 'General',
          duration: formData.duration || '60 mins',
          status: (formData.status || 'upcoming'),
          date: new Date().toISOString().split('T')[0],
          participants: 0,
          prize: 'TBD',
          price: formData.price || 0,
          credits: formData.credits || '1 CEU',
          questions: questions
        };
        setContests(prev => [...prev, newContest]);
      }
      
      setIsEditorOpen(false);
      setEditingId(null);
      setCreateStep(1);
      return;
    }

    const token = localStorage.getItem('auth_token');
    if (!token) {
      alert('Please login to continue');
      return;
    }

    setIsCreating(true);
    const contestData = {
      title: formData.title,
      description: `Test your knowledge of ${formData.category}`,
      category: formData.category,
      difficulty: 'Medium',
      duration: parseInt(formData.duration?.replace(' min', '') || '30'),
      numberOfQuestions: questions.length,
      price: parseFloat(formData.price?.toString() || '0'),
      passingScore: 50,
      status: formData.status,
      startDate: '2023-12-01T00:00:00Z',
      endDate: '2023-12-31T23:59:59Z',
      instructions: 'Answer all questions within the time limit',
      questions: questions
    };

    try {
      if (editingId) {
        // Update existing contest
        const response = await fetch(`${ADMIN_API_URL}/${editingId}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(contestData),
        });

        if (response.status === 401) {
          alert('Session expired. Please login again.');
          localStorage.removeItem('auth_token');
          return;
        }

        if (response.ok) {
          const result = await response.json();
          const updatedContest = result.data || result;
          setContests(prev => prev.map(c => c.id === editingId ? updatedContest : c));
        } else {
          const error = await response.json();
          alert(error.error || `Failed to update contest: ${response.status}`);
          return;
        }
      } else {
        // Create new contest
        const response = await fetch(ADMIN_API_URL, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(contestData),
        });

        if (response.status === 401) {
          alert('Session expired. Please login again.');
          localStorage.removeItem('auth_token');
          return;
        }

        if (response.ok) {
          const result = await response.json();
          const newContest = result.data || result;
          setContests(prev => [...prev, newContest]);
        } else {
          const error = await response.json();
          alert(error.error || `Failed to create contest: ${response.status}`);
          return;
        }
      }
      
      setIsEditorOpen(false);
      setEditingId(null);
      setCreateStep(1);
    } catch (err) {
      console.error('Contest submit error:', err);
      alert("Failed to save contest. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRegisterForContest = async (contestId: string, price: number) => {
    if (!user) {
      alert('Please login to register for contests');
      return;
    }

    setIsProcessing(true);
    try {
      if (price > 0) {
        // Handle payment with Razorpay
        const paymentResponse = await fetch(PAYMENT_API_URL, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ contestId, amount: price })
        });

        if (paymentResponse.ok) {
          const paymentData = await paymentResponse.json();
          
          // Initialize Razorpay
          const options = {
            key: paymentData.razorpayKeyId,
            amount: paymentData.amount,
            currency: 'INR',
            name: 'Vet Forum India',
            description: 'Contest Registration',
            order_id: paymentData.orderId,
            handler: async (response: any) => {
              // Verify payment and register user
              const verifyResponse = await fetch(`${PAYMENT_API_URL}/verify`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                  contestId,
                  paymentId: response.razorpay_payment_id,
                  orderId: response.razorpay_order_id,
                  signature: response.razorpay_signature
                })
              });

              if (verifyResponse.ok) {
                setUserRegistrations(prev => ({ ...prev, [contestId]: 'paid' }));
                alert('Payment successful! You are now registered for the contest.');
              } else {
                alert('Payment verification failed. Please contact support.');
              }
            },
            prefill: {
              name: `${user.firstName} ${user.lastName}`,
              email: user.email
            }
          };

          const razorpay = new (window as any).Razorpay(options);
          razorpay.open();
        } else {
          alert('Failed to initiate payment. Please try again.');
        }
      } else {
        // Free registration
        const response = await fetch(REGISTER_API_URL, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ contestId })
        });

        if (response.ok) {
          setUserRegistrations(prev => ({ ...prev, [contestId]: 'registered' }));
          alert('Successfully registered for the contest!');
        } else {
          alert('Registration failed. Please try again.');
        }
      }
    } catch (err) {
      console.error('Registration error:', err);
      alert('Registration failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleJoinContest = async (contestId: string) => {
    if (!user) {
      alert('Please login to join contests');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch(JOIN_API_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ contestId })
      });

      if (response.ok) {
        setUserRegistrations(prev => ({ ...prev, [contestId]: 'joined' }));
        alert('Successfully joined the contest! You can now start the quiz.');
      } else {
        alert('Failed to join contest. Please try again.');
      }
    } catch (err) {
      console.error('Join error:', err);
      alert('Failed to join contest. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartQuiz = async (contest: Contest) => {
    if (!user) {
      alert('Please login to start the quiz');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch(START_QUIZ_API_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ contestId: contest.id })
      });

      if (response.ok) {
        const quizData = await response.json();
        setCurrentQuiz({ ...contest, questions: quizData.questions });
        setShowQuiz(true);
      } else {
        alert('Failed to start quiz. Please try again.');
      }
    } catch (err) {
      console.error('Start quiz error:', err);
      alert('Failed to start quiz. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getButtonText = (contest: Contest) => {
    const registration = userRegistrations[contest.id];
    
    if (contest.status === 'completed') return 'Closed';
    if (contest.status === 'live') {
      if (registration === 'joined') return 'Start Quiz';
      if (registration === 'paid' || registration === 'registered') return 'Join Live';
      return contest.price > 0 ? 'Pay & Register' : 'Register';
    }
    if (contest.status === 'upcoming') {
      if (registration === 'paid' || registration === 'registered') return 'Registered';
      return contest.price > 0 ? 'Pay & Register' : 'Register';
    }
    return 'Register';
  };

  const handleButtonClick = (contest: Contest) => {
    const registration = userRegistrations[contest.id];
    
    if (contest.status === 'completed') return;
    
    if (contest.status === 'live') {
      if (registration === 'joined') {
        handleStartQuiz(contest);
      } else if (registration === 'paid' || registration === 'registered') {
        handleJoinContest(contest.id);
      } else {
        handleRegisterForContest(contest.id, contest.price);
      }
    } else if (contest.status === 'upcoming') {
      if (registration === 'paid' || registration === 'registered') {
        return; // Already registered
      } else {
        handleRegisterForContest(contest.id, contest.price);
      }
    }
  };

  if (isEditorOpen) {
      return (
          <div className="max-w-4xl mx-auto">
             <div className="mb-8 flex justify-between items-center">
                 <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        {editingId ? 'Edit Contest' : 'Create Contest'} <span className="text-blue-500"><CheckCircle size={20} className="inline"/></span>
                    </h1>
                    <p className="text-slate-500 mt-1">
                        {editingId ? 'Update details for this quiz card.' : 'Ready to test your knowledge and engage the community?'}
                    </p>
                 </div>
                 <button onClick={() => setIsEditorOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                     <X size={24} className="text-slate-400" />
                 </button>
             </div>

             {/* Step Wizard Header */}
             <div className="flex justify-between items-center mb-8 px-12">
                 <div className={`flex flex-col items-center ${createStep >= 1 ? 'text-green-600' : 'text-slate-300'}`}>
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-2 ${createStep >= 1 ? 'bg-green-600 text-white' : 'bg-slate-200'}`}>1</div>
                     <span className="text-xs font-bold uppercase">Details</span>
                 </div>
                 <div className="flex-1 h-[2px] bg-slate-200 mx-4 relative">
                     <div className="absolute left-0 top-0 h-full bg-green-600 transition-all duration-300" style={{width: createStep >= 2 ? '100%' : '0%'}}></div>
                 </div>
                 <div className={`flex flex-col items-center ${createStep >= 2 ? 'text-green-600' : 'text-slate-300'}`}>
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-2 ${createStep >= 2 ? 'bg-green-600 text-white' : 'bg-slate-200'}`}>2</div>
                     <span className="text-xs font-bold uppercase">Questions</span>
                 </div>
             </div>

             <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                 {createStep === 1 && (
                     <div className="space-y-6 animate-in fade-in">
                         <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Topic Category</label>
                                <select 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
                                    value={formData.category}
                                    onChange={e => setFormData({...formData, category: e.target.value})}
                                >
                                    <option>Emergency & Critical Care</option>
                                    <option>Small Animal Surgery</option>
                                    <option>Pharmacology</option>
                                    <option>Medicine</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Duration</label>
                                <select 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
                                    value={formData.duration}
                                    onChange={e => setFormData({...formData, duration: e.target.value})}
                                >
                                    <option>30 min</option>
                                    <option>60 min</option>
                                    <option>90 min</option>
                                </select>
                            </div>
                         </div>
                         
                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Contest Title</label>
                             <input 
                                type="text" 
                                placeholder="e.g. Fastest Finger First"
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
                                value={formData.title}
                                onChange={e => setFormData({...formData, title: e.target.value})}
                             />
                         </div>

                         <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Credits Awarded</label>
                                <input 
                                    type="text" 
                                    value={formData.credits}
                                    onChange={e => setFormData({...formData, credits: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Registration Fee (₹)</label>
                                <input 
                                    type="number" 
                                    value={formData.price}
                                    onChange={e => setFormData({...formData, price: parseInt(e.target.value)})}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                         </div>

                         <div className="space-y-2">
                             <label className="text-sm font-semibold text-slate-700">Contest Status</label>
                             <select 
                                 className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
                                 value={formData.status}
                                 onChange={e => setFormData({...formData, status: e.target.value as 'upcoming' | 'live' | 'completed'})}
                             >
                                 <option value="upcoming">Upcoming</option>
                                 <option value="live">Live</option>
                                 <option value="completed">Completed</option>
                             </select>
                         </div>
                         
                         <div className="pt-4 flex justify-between">
                            <button onClick={() => setIsEditorOpen(false)} className="text-slate-500 hover:text-slate-800 font-medium">Cancel</button>
                            <button onClick={() => setCreateStep(2)} className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 transition-colors flex items-center">
                                Next <ArrowRight size={18} className="ml-2"/>
                            </button>
                         </div>
                     </div>
                 )}

                 {createStep === 2 && (
                     <div className="space-y-6 animate-in fade-in slide-in-from-right-8">
                         <div className="flex justify-between items-center">
                             <h3 className="text-lg font-semibold text-slate-800">
                                 Quiz Questions {questions.length > 0 && `(${currentQuestionIndex + 1} of ${questions.length})`}
                             </h3>
                             <button 
                                 onClick={addNewQuestion}
                                 className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
                             >
                                 <Plus size={16} /> Add New Question
                             </button>
                         </div>

                         {questions.length === 0 ? (
                             <div className="text-center py-8 text-slate-500">
                                 <p>No questions added yet. Click "Add New Question" to get started.</p>
                             </div>
                         ) : (
                             <div className="space-y-6">
                                 {/* Current Question */}
                                 <div className="border border-slate-200 rounded-lg p-4 space-y-4">
                                     <div className="flex justify-between items-start">
                                         <div className="flex-1 space-y-2">
                                             <label className="text-sm font-semibold text-slate-700">Question {currentQuestionIndex + 1}</label>
                                             <input 
                                                 type="text" 
                                                 placeholder="Type your question here..."
                                                 value={questions[currentQuestionIndex]?.text || ''}
                                                 onChange={e => updateQuestion(questions[currentQuestionIndex].id, e.target.value)}
                                                 className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                                             />
                                         </div>
                                         <button 
                                             onClick={() => removeQuestion(questions[currentQuestionIndex].id)}
                                             className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                             title="Remove Question"
                                         >
                                             <Trash2 size={16} />
                                         </button>
                                     </div>
                                     
                                     <div className="space-y-3">
                                         <div className="flex justify-between items-center">
                                             <label className="text-sm font-semibold text-slate-700">Options</label>
                                             <button 
                                                 onClick={() => addOption(questions[currentQuestionIndex].id)}
                                                 className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center gap-1"
                                             >
                                                 <Plus size={14} /> Add Option
                                             </button>
                                         </div>
                                         
                                         <div className="space-y-2">
                                             {questions[currentQuestionIndex]?.options.map((option, oIndex) => (
                                                 <div key={option.id} className="flex items-center gap-3">
                                                     <input 
                                                         type="radio" 
                                                         name={`correct-${questions[currentQuestionIndex].id}`}
                                                         checked={option.isCorrect}
                                                         onChange={() => {
                                                             questions[currentQuestionIndex].options.forEach(opt => {
                                                                 updateOption(questions[currentQuestionIndex].id, opt.id, opt.text, opt.id === option.id);
                                                             });
                                                         }}
                                                         className="text-green-600"
                                                     />
                                                     <input 
                                                         type="text" 
                                                         placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                                         value={option.text}
                                                         onChange={e => updateOption(questions[currentQuestionIndex].id, option.id, e.target.value)}
                                                         className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-green-500"
                                                     />
                                                     {questions[currentQuestionIndex].options.length > 2 && (
                                                         <button 
                                                             onClick={() => removeOption(questions[currentQuestionIndex].id, option.id)}
                                                             className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                                                             title="Remove Option"
                                                         >
                                                             <Trash2 size={14} />
                                                         </button>
                                                     )}
                                                 </div>
                                             ))}
                                         </div>
                                     </div>
                                 </div>

                                 {/* Question Pagination */}
                                 <div className="flex gap-2 justify-center py-4">
                                     {questions.map((_, index) => (
                                         <button 
                                             key={index} 
                                             onClick={() => setCurrentQuestionIndex(index)}
                                             className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                                 index === currentQuestionIndex 
                                                     ? 'bg-green-600 text-white' 
                                                     : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                             }`}
                                         >
                                             {index + 1}
                                         </button>
                                     ))}
                                 </div>
                             </div>
                         )}

                         <div className="pt-4 flex justify-between">
                            <button onClick={() => setCreateStep(1)} className="text-slate-500 hover:text-slate-800 font-medium">Back</button>
                            <button 
                              onClick={handleSubmit} 
                              disabled={isCreating || questions.length === 0}
                              className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                              {isCreating ? (
                                <>
                                  <Loader2 size={16} className="animate-spin" />
                                  {editingId ? 'Updating...' : 'Creating...'}
                                </>
                              ) : (
                                editingId ? 'Update Contest' : 'Publish Contest'
                              )}
                            </button>
                         </div>
                     </div>
                 )}
             </div>
          </div>
      );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            Evolve <span className="text-blue-500"><CheckCircle size={20} className="inline"/></span>
           </h1>
           <p className="text-slate-500 mt-1">Expand Your Horizons.</p>
        </div>
        {isAdmin && (
            <button 
                onClick={handleOpenCreate}
                className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-all flex items-center gap-2 shadow-lg shadow-green-600/20"
            >
                <Plus size={18} /> Create Contest
            </button>
        )}
      </div>
      
      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin mb-2" size={32} />
          <p>Loading contests...</p>
        </div>
      )}

      {/* Debug Info - Remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          <p><strong>Debug Info:</strong></p>
          <p>User: {user ? `${user.firstName} ${user.lastName}` : 'Not logged in'}</p>
          <p>Role: {user?.role || 'N/A'}</p>
          <p>Is Admin: {isAdmin ? 'Yes' : 'No'}</p>
          <p>Auth Token: {localStorage.getItem('auth_token') ? 'Present' : 'Missing'}</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center">
          {error}
        </div>
      )}

      {!isLoading && (
        <>
          {/* Filter Tabs */}
          <div className="flex gap-4 border-b border-slate-200">
              {['upcoming', 'live', 'completed'].map((tab) => (
                  <button 
                    key={tab} 
                    onClick={() => setActiveTab(tab as any)}
                    className={`pb-3 px-2 text-sm font-bold uppercase transition-colors border-b-2 ${activeTab === tab ? 'border-green-600 text-green-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                  >
                      {tab}
                  </button>
              ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredContests.length === 0 ? (
                  <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                      <p className="text-slate-400">No {activeTab} contests found.</p>
                  </div>
              ) : (
                filteredContests.map((contest) => (
                    <div key={contest.id} className="bg-slate-50 p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-full hover:shadow-md transition-shadow relative group">
                        
                        {/* Admin Edit & Delete Buttons */}
                        {isAdmin && (
                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 z-10">
                                <button 
                                    onClick={() => handleOpenEdit(contest)}
                                    className="p-2 bg-slate-100 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-full transition-colors"
                                    title="Edit Contest"
                                >
                                    <Edit size={16} />
                                </button>
                                <button 
                                    onClick={() => handleDelete(contest.id)}
                                    className="p-2 bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-full transition-colors"
                                    title="Delete Contest"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}

                    <div>
                        <div className="flex justify-between items-start mb-4 pr-10">
                            <h3 className="text-lg font-bold text-slate-800 w-full leading-tight">{contest.title}</h3>
                            <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase flex items-center gap-1 absolute top-6 right-6 group-hover:opacity-0 transition-opacity
                                ${contest.status === 'live' ? 'bg-red-100 text-red-600 animate-pulse' : 
                                contest.status === 'upcoming' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                {contest.status === 'live' && <span className="w-2 h-2 rounded-full bg-red-600"></span>}
                                {contest.status}
                            </span>
                        </div>
                        
                        <p className="text-sm text-slate-500 mb-6 font-medium">{contest.category}</p>
                        <p className="text-sm text-slate-600 mb-6 line-clamp-2">Comprehensive assessment covering surgical procedures, anesthesia protocols, and post-operative care.</p>

                        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                                <span className="bg-orange-100 text-orange-600 p-1 rounded"><Award size={14}/></span>
                                Intermediate
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="bg-yellow-100 text-yellow-600 p-1 rounded"><Award size={14}/></span>
                                {contest.credits}
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar size={16} className="text-green-600"/>
                                {contest.date}
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={16} className="text-green-600"/>
                                {contest.duration}
                            </div>
                            <div className="flex items-center gap-2">
                                <Users size={16} className="text-blue-500"/>
                                {contest.participants} vets
                            </div>
                            <div className="flex items-center gap-2">
                                <Trophy size={16} className="text-yellow-500"/>
                                {contest.prize}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 flex justify-between items-center mt-auto border border-slate-100">
                        <span className="text-xl font-bold text-slate-700">₹{contest.price}</span>
                        <button 
                            onClick={() => handleButtonClick(contest)}
                            disabled={isProcessing || (contest.status === 'completed') || (contest.status === 'upcoming' && userRegistrations[contest.id] === 'registered')}
                            className={`px-6 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center gap-2
                                ${contest.status === 'completed' || (contest.status === 'upcoming' && userRegistrations[contest.id] === 'registered')
                                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed' 
                                    : userRegistrations[contest.id] === 'joined' && contest.status === 'live'
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                                    : 'bg-green-600 text-white hover:bg-green-700 shadow-md'}`}
                        >
                            {isProcessing ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <>
                                    {userRegistrations[contest.id] === 'joined' && contest.status === 'live' && <Play size={16} />}
                                    {contest.price > 0 && !userRegistrations[contest.id] && <CreditCard size={16} />}
                                    {getButtonText(contest)}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            ))
          )}
          </div>
        </>
      )}

      {/* Quiz Modal */}
      {showQuiz && currentQuiz && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">{currentQuiz.title}</h2>
                <button 
                  onClick={() => {
                    setShowQuiz(false);
                    setCurrentQuiz(null);
                  }}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-xl mb-6">
                <h3 className="font-bold text-blue-900 mb-2">Quiz Instructions</h3>
                <ul className="text-blue-800 text-sm space-y-1">
                  <li>• Answer all questions within the time limit</li>
                  <li>• Each question has only one correct answer</li>
                  <li>• You cannot go back to previous questions</li>
                  <li>• Your progress will be saved automatically</li>
                </ul>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div className="bg-slate-50 p-3 rounded-lg">
                  <span className="font-semibold text-slate-700">Duration:</span>
                  <span className="ml-2 text-slate-600">{currentQuiz.duration}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg">
                  <span className="font-semibold text-slate-700">Questions:</span>
                  <span className="ml-2 text-slate-600">{currentQuiz.questions?.length || 0}</span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <button 
                  onClick={() => {
                    alert('Quiz started! This would navigate to the quiz interface.');
                    setShowQuiz(false);
                    setCurrentQuiz(null);
                  }}
                  className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center gap-2 shadow-lg"
                >
                  <Play size={20} />
                  Start Quiz Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
