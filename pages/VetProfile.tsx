
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_USERS } from '../services/mockDatabase';
import { UserRole, Availability } from '../types';
import { 
  MapPin, Clock, Award, BookOpen, Star, 
  CheckCircle, ArrowLeft, ShieldCheck, Mail, Edit2, Save, X, Plus, Trash2,
  Briefcase, Stethoscope, Banknote
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const VetProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser, updateUser } = useAuth();
  
  // Find the vet (either from Mock DB or if it's the current user, use latest context data)
  const isOwnProfile = currentUser?.id === id;
  const vetFromDb = MOCK_USERS.find(u => u.id === id && u.role === UserRole.VET);
  
  // If viewing own profile, prioritize currentUser data to show live updates
  const vet = isOwnProfile ? currentUser : vetFromDb;
  
  // Booking State
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookingReason, setBookingReason] = useState('');
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);

  // Availability Editing State
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [editableAvailability, setEditableAvailability] = useState<Availability[]>([]);

  // Initialize editable availability when entering edit mode or when vet data loads
  useEffect(() => {
    if (vet?.availability) {
        // Deep copy to avoid reference issues
        setEditableAvailability(JSON.parse(JSON.stringify(vet.availability)));
    }
  }, [vet]);

  if (!vet || vet.role !== UserRole.VET) {
      return (
          <div className="p-12 text-center">
              <h2 className="text-xl font-bold text-slate-800">Veterinarian not found</h2>
              <button onClick={() => navigate(-1)} className="mt-4 text-teal-600 hover:underline">Go Back</button>
          </div>
      );
  }

  const handleBookConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
        navigate('/login');
        return;
    }
    
    setIsBookingSuccess(true);
    setTimeout(() => {
        navigate('/consultations');
    }, 2000);
  };

  // Availability Handlers
  const toggleDayAvailability = (index: number, isAvailable: boolean) => {
    const newAvail = [...editableAvailability];
    newAvail[index] = { 
        ...newAvail[index], 
        isAvailable,
        // If turning on and no slots, add default slot
        slots: isAvailable && newAvail[index].slots.length === 0 
            ? [{ start: '09:00', end: '17:00' }] 
            : newAvail[index].slots 
    };
    setEditableAvailability(newAvail);
  };

  const handleSlotChange = (dayIndex: number, slotIndex: number, field: 'start' | 'end', value: string) => {
    const newAvail = [...editableAvailability];
    newAvail[dayIndex].slots[slotIndex] = {
        ...newAvail[dayIndex].slots[slotIndex],
        [field]: value
    };
    setEditableAvailability(newAvail);
  };

  const addSlot = (dayIndex: number) => {
      const newAvail = [...editableAvailability];
      newAvail[dayIndex].slots.push({ start: '09:00', end: '17:00' });
      setEditableAvailability(newAvail);
  };

  const removeSlot = (dayIndex: number, slotIndex: number) => {
      const newAvail = [...editableAvailability];
      newAvail[dayIndex].slots.splice(slotIndex, 1);
      // If no slots left, maybe mark day as unavailable? Or keep it available but empty.
      if (newAvail[dayIndex].slots.length === 0) {
          newAvail[dayIndex].isAvailable = false;
      }
      setEditableAvailability(newAvail);
  };

  const saveSchedule = async () => {
      if (isOwnProfile) {
          await updateUser({ availability: editableAvailability });
          setIsEditingSchedule(false);
      }
  };

  const cancelEdit = () => {
      if (vet.availability) {
          setEditableAvailability(JSON.parse(JSON.stringify(vet.availability)));
      }
      setIsEditingSchedule(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in pb-12">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft size={18} className="mr-2" /> Back
      </button>

      {/* Header Profile Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden relative">
        <div className="h-32 bg-gradient-to-r from-teal-600 to-green-600"></div>
        <div className="px-8 pb-8">
            <div className="flex flex-col md:flex-row items-start gap-6 -mt-12 relative">
                <img 
                    src={vet.avatar || "https://i.pravatar.cc/150"} 
                    alt={vet.lastName} 
                    className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-white object-cover" 
                />
                <div className="flex-1 pt-14 md:pt-14">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                                Dr. {vet.firstName} {vet.lastName}
                                {vet.isApproved && <ShieldCheck className="text-blue-500" size={24} />}
                            </h1>
                            <p className="text-teal-700 font-medium text-lg mt-1">{vet.specialization}</p>
                            <p className="text-slate-500 text-sm">{vet.designation} • {vet.qualification}</p>
                        </div>
                        <div className="mt-4 md:mt-0 flex gap-3">
                             <div className="text-center px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                                 <p className="text-xs text-slate-400 uppercase font-bold">Experience</p>
                                 <p className="font-bold text-slate-800">{vet.experience}</p>
                             </div>
                             <div className="text-center px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                                 <p className="text-xs text-slate-400 uppercase font-bold">Consult Fee</p>
                                 <p className="font-bold text-green-600">₹{vet.fee}</p>
                             </div>
                             {isOwnProfile && (
                                 <button 
                                    onClick={() => navigate('/profile')}
                                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl text-sm font-medium hover:bg-slate-700 transition-colors"
                                 >
                                     <Edit2 size={16} /> Edit Profile
                                 </button>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details */}
          <div className="lg:col-span-2 space-y-8">
              
              {/* Professional Details Section (New) */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Briefcase className="text-indigo-500" size={20}/> Professional Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                          <div className="flex items-center gap-2 mb-1">
                              <Stethoscope size={16} className="text-indigo-600" />
                              <span className="text-xs font-bold text-indigo-400 uppercase">Specialization</span>
                          </div>
                          <p className="font-bold text-slate-800">{vet.specialization}</p>
                      </div>
                      <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                          <div className="flex items-center gap-2 mb-1">
                              <Clock size={16} className="text-orange-600" />
                              <span className="text-xs font-bold text-orange-400 uppercase">Experience</span>
                          </div>
                          <p className="font-bold text-slate-800">{vet.experience}</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                          <div className="flex items-center gap-2 mb-1">
                              <Banknote size={16} className="text-green-600" />
                              <span className="text-xs font-bold text-green-400 uppercase">Consult Fee</span>
                          </div>
                          <p className="font-bold text-slate-800">₹{vet.fee}</p>
                      </div>
                  </div>
              </div>

              {/* About */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Star className="text-yellow-500 fill-current" size={20}/> About Me
                  </h2>
                  <p className="text-slate-600 leading-relaxed">
                      {vet.bio || "No biography provided."}
                  </p>
                  
                  <div className="mt-6 flex flex-wrap gap-4">
                      <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-3 py-2 rounded-lg text-sm">
                          <MapPin size={16} className="text-teal-600"/>
                          {vet.location}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-3 py-2 rounded-lg text-sm">
                          <Mail size={16} className="text-teal-600"/>
                          {vet.email}
                      </div>
                  </div>
              </div>

              {/* Publications & Awards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Publications */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                      <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                          <BookOpen className="text-purple-500" size={20}/> Publications
                      </h3>
                      {vet.publications && vet.publications.length > 0 ? (
                          <ul className="space-y-3">
                              {vet.publications.map((pub, idx) => (
                                  <li key={idx} className="flex gap-2 text-sm text-slate-600">
                                      <span className="text-teal-500 font-bold">•</span>
                                      {pub}
                                  </li>
                              ))}
                          </ul>
                      ) : (
                          <p className="text-slate-400 text-sm">No publications listed.</p>
                      )}
                  </div>

                  {/* Awards */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                      <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                          <Award className="text-orange-500" size={20}/> Awards
                      </h3>
                      {vet.awards && vet.awards.length > 0 ? (
                          <ul className="space-y-3">
                              {vet.awards.map((award, idx) => (
                                  <li key={idx} className="flex gap-2 text-sm text-slate-600">
                                      <span className="text-teal-500 font-bold">•</span>
                                      {award}
                                  </li>
                              ))}
                          </ul>
                      ) : (
                          <p className="text-slate-400 text-sm">No awards listed.</p>
                      )}
                  </div>
              </div>

              {/* Availability Schedule Display */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 relative">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <Clock className="text-blue-500" size={20}/> Availability Schedule
                      </h3>
                      
                      {isOwnProfile && !isEditingSchedule && (
                          <button 
                            onClick={() => setIsEditingSchedule(true)}
                            className="text-sm font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1"
                          >
                              <Edit2 size={16} /> Edit Schedule
                          </button>
                      )}

                      {isOwnProfile && isEditingSchedule && (
                          <div className="flex gap-2">
                              <button 
                                onClick={cancelEdit}
                                className="text-sm font-medium text-slate-500 hover:text-slate-700 flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-lg"
                              >
                                  <X size={16} /> Cancel
                              </button>
                              <button 
                                onClick={saveSchedule}
                                className="text-sm font-medium text-white hover:bg-teal-700 flex items-center gap-1 bg-teal-600 px-3 py-1 rounded-lg shadow-sm"
                              >
                                  <Save size={16} /> Save Changes
                              </button>
                          </div>
                      )}
                  </div>
                  
                  {isEditingSchedule ? (
                       // EDIT MODE
                       <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4 text-xs font-bold text-slate-400 uppercase mb-2 px-4">
                                <div className="col-span-1">Day</div>
                                <div className="col-span-3">Time Slots</div>
                            </div>
                           {editableAvailability.map((dayData, dayIndex) => (
                               <div key={dayData.day} className={`p-4 rounded-xl border transition-all ${dayData.isAvailable ? 'bg-white border-slate-200' : 'bg-slate-50 border-transparent opacity-80'}`}>
                                   <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-4">
                                            <div className="font-bold text-slate-700 w-12">{dayData.day}</div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={dayData.isAvailable} 
                                                    onChange={(e) => toggleDayAvailability(dayIndex, e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-600"></div>
                                                <span className="ml-2 text-xs font-medium text-slate-500">{dayData.isAvailable ? 'Available' : 'Unavailable'}</span>
                                            </label>
                                        </div>
                                        
                                        {dayData.isAvailable && (
                                            <button 
                                                onClick={() => addSlot(dayIndex)}
                                                className="text-xs flex items-center gap-1 text-teal-600 font-bold hover:text-teal-700"
                                            >
                                                <Plus size={14} /> Add Slot
                                            </button>
                                        )}
                                   </div>
                                   
                                   {dayData.isAvailable && (
                                       <div className="space-y-2 pl-4 border-l-2 border-slate-100 ml-4">
                                           {dayData.slots.map((slot, slotIndex) => (
                                               <div key={slotIndex} className="flex items-center gap-3 animate-in fade-in">
                                                   <input 
                                                        type="time" 
                                                        value={slot.start} 
                                                        onChange={(e) => handleSlotChange(dayIndex, slotIndex, 'start', e.target.value)}
                                                        className="bg-slate-50 border border-slate-200 rounded p-1.5 text-sm outline-none focus:border-teal-500"
                                                    />
                                                    <span className="text-slate-400 text-xs">to</span>
                                                    <input 
                                                        type="time" 
                                                        value={slot.end} 
                                                        onChange={(e) => handleSlotChange(dayIndex, slotIndex, 'end', e.target.value)}
                                                        className="bg-slate-50 border border-slate-200 rounded p-1.5 text-sm outline-none focus:border-teal-500"
                                                    />
                                                    <button 
                                                        onClick={() => removeSlot(dayIndex, slotIndex)}
                                                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                                        title="Remove Slot"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                               </div>
                                           ))}
                                           {dayData.slots.length === 0 && (
                                               <div className="text-xs text-orange-400 italic">No time slots added.</div>
                                           )}
                                       </div>
                                   )}
                               </div>
                           ))}
                       </div>
                  ) : (
                      // VIEW MODE
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {vet.availability?.map((dayData) => (
                              <div key={dayData.day} className={`p-4 rounded-xl border text-center transition-all ${
                                  dayData.isAvailable 
                                    ? 'bg-green-50 border-green-100 text-green-800' 
                                    : 'bg-slate-50 border-slate-100 text-slate-400'
                              }`}>
                                  <div className="font-bold mb-1">{dayData.day}</div>
                                  <div className="text-xs space-y-1">
                                      {dayData.isAvailable && dayData.slots.length > 0 ? (
                                          dayData.slots.map((slot, i) => (
                                              <div key={i}>{slot.start} - {slot.end}</div>
                                          ))
                                      ) : (
                                          <div>{dayData.isAvailable ? 'Available (No slots)' : 'Off'}</div>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          </div>

          {/* Right Column: Booking */}
          <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-teal-100 sticky top-8">
                  {isBookingSuccess ? (
                      <div className="text-center py-8">
                          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                              <CheckCircle size={32} />
                          </div>
                          <h3 className="text-xl font-bold text-slate-900">Booking Confirmed!</h3>
                          <p className="text-slate-500 text-sm mt-2">Redirecting to your consultations...</p>
                      </div>
                  ) : (
                      <>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Book Appointment</h3>
                        <p className="text-slate-500 text-sm mb-6">Select a time to speak with Dr. {vet.lastName}</p>
                        
                        <form onSubmit={handleBookConsultation} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                                <input 
                                    type="date" 
                                    required 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-teal-500"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time</label>
                                <input 
                                    type="time" 
                                    required 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-teal-500"
                                    value={selectedTime}
                                    onChange={(e) => setSelectedTime(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Reason</label>
                                <textarea 
                                    required
                                    rows={3}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                                    placeholder="Briefly describe the issue..."
                                    value={bookingReason}
                                    onChange={(e) => setBookingReason(e.target.value)}
                                ></textarea>
                            </div>
                            
                            <div className="pt-4 border-t border-slate-100 mt-4">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-slate-500">Total Fee</span>
                                    <span className="text-xl font-bold text-slate-900">₹{vet.fee}</span>
                                </div>
                                <button 
                                    type="submit" 
                                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-teal-600/20"
                                >
                                    Confirm Booking
                                </button>
                            </div>
                        </form>
                      </>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};
