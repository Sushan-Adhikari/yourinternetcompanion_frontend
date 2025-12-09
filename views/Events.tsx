
import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Users, Filter, CheckCircle, Info, Plus, ShieldAlert, Map as MapIcon, List } from 'lucide-react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Event } from '../types';
import { Input } from '../components/Input';
import { FileUploader } from '../components/FileUploader';
import { storageService } from '../services/storage';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { api } from '../services/api';
import { Skeleton } from '../components/Skeleton';

export const Events: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [joinedEvents, setJoinedEvents] = useState<Set<string>>(new Set());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showVerificationAlert, setShowVerificationAlert] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  
  // Create Event State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<Event>>({ category: 'General' });

  const currentUser = storageService.getUser();

  useEffect(() => {
      const fetchEvents = async () => {
          try {
              const data = await api.events.getAll();
              setEvents(data);
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };
      fetchEvents();
  }, []);

  const filteredEvents = selectedCategory === 'All' 
    ? events 
    : events.filter(e => e.category === selectedCategory);

  const handleJoin = async (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    
    // Optimistic UI update
    const newJoined = new Set(joinedEvents);
    if (newJoined.has(eventId)) {
        newJoined.delete(eventId);
    } else {
        newJoined.add(eventId);
    }
    setJoinedEvents(newJoined);

    await api.events.join(eventId);
  };

  const isJoined = (eventId: string) => joinedEvents.has(eventId);

  const onHostClick = () => {
    if (!currentUser.isVerified) {
        setShowVerificationAlert(true);
        return;
    }
    setShowCreateModal(true);
  };

  const handleCreateEvent = async () => {
      if (!newEvent.title || !newEvent.date || !newEvent.location) return;

      try {
        const createdEvent = await api.events.create({
            title: newEvent.title!,
            date: newEvent.date!,
            location: newEvent.location!,
            category: newEvent.category || 'General',
            description: newEvent.description || 'No description provided.',
            image: newEvent.image || 'https://picsum.photos/seed/new/400/200',
            hostId: currentUser.id
        });

        setEvents([createdEvent, ...events]);
        setJoinedEvents(new Set(joinedEvents).add(createdEvent.id));
        setShowCreateModal(false);
        setNewEvent({ category: 'General' });
      } catch (e) {
          alert("Failed to create event");
      }
  };

  if (loading) {
      return (
          <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
              <Skeleton width={200} height={40} className="mb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                      <div key={i} className="rounded-3xl overflow-hidden border border-slate-100 bg-white">
                          <Skeleton variant="rectangular" height={200} width="100%" />
                          <div className="p-6 space-y-3">
                              <Skeleton width="60%" height={24} />
                              <Skeleton width="100%" height={16} />
                              <Skeleton width="40%" height={16} />
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div className="p-4 md:p-8 xl:p-10 space-y-6 md:space-y-8 max-w-7xl mx-auto w-full">
        
        {/* Verification Required Modal */}
        <Modal isOpen={showVerificationAlert} onClose={() => setShowVerificationAlert(false)} title="Identity Verification Required">
            <div className="text-center p-4">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShieldAlert size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Safety First</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                    To keep our community safe and trusted, only verified users can host events. 
                    Please verify your identity in Settings to unlock this feature.
                </p>
                <div className="flex justify-center gap-3">
                    <Button variant="ghost" onClick={() => setShowVerificationAlert(false)}>Cancel</Button>
                    <Button onClick={() => setShowVerificationAlert(false)}>Go to Settings</Button>
                </div>
            </div>
        </Modal>

        {/* Create Event Modal */}
        <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Host an Event" size="lg">
             <div className="space-y-4">
                 <div className="flex items-center gap-2 mb-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-700 dark:text-blue-300 text-sm">
                    <VerifiedBadge />
                    <span>You are hosting as a Verified Creator</span>
                 </div>
                 <Input 
                    label="Event Title" 
                    placeholder="e.g. Sunday Coding Session" 
                    value={newEvent.title || ''}
                    onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                 />
                 <div className="grid grid-cols-2 gap-4">
                    <Input 
                        label="Date & Time" 
                        placeholder="Oct 30, 2:00 PM" 
                        value={newEvent.date || ''}
                        onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                    />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
                        <select 
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 px-4 outline-none"
                            value={newEvent.category}
                            onChange={e => setNewEvent({...newEvent, category: e.target.value})}
                        >
                            {['General', 'Art', 'Tech', 'Music', 'Outdoors', 'Science', 'Food'].map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                 </div>
                 <Input 
                    label="Location" 
                    placeholder="e.g. Central Park" 
                    icon={<MapPin size={16}/>}
                    value={newEvent.location || ''}
                    onChange={e => setNewEvent({...newEvent, location: e.target.value})}
                 />
                 
                 <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                    <textarea 
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 h-24 resize-none outline-none"
                        placeholder="What will you be doing?"
                        value={newEvent.description || ''}
                        onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                    />
                 </div>

                 <div>
                     <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cover Image</label>
                     <FileUploader onFileSelect={(file) => setNewEvent({...newEvent, image: file || undefined})} />
                 </div>

                 <div className="flex justify-end pt-4">
                     <Button onClick={handleCreateEvent} disabled={!newEvent.title || !newEvent.date}>Create Event</Button>
                 </div>
             </div>
        </Modal>

        {/* Event Details Modal */}
        <Modal 
            isOpen={!!selectedEvent} 
            onClose={() => setSelectedEvent(null)} 
            title={selectedEvent?.title || 'Event Details'}
            size="lg"
        >
            {selectedEvent && (
                <div className="space-y-6">
                    <img src={selectedEvent.image} alt={selectedEvent.title} className="w-full h-48 md:h-64 object-cover rounded-2xl" />
                    
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1 space-y-4">
                            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wide text-xs">
                                <span className="bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-md">{selectedEvent.category}</span>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedEvent.title}</h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {selectedEvent.description || "Join us for an amazing experience where we connect, share ideas, and have fun together. This is a great opportunity to meet like-minded people in your community."}
                            </p>
                            
                            <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 space-y-3">
                                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                    <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center shrink-0 text-indigo-500">
                                        <Calendar size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Date & Time</p>
                                        <p className="font-medium">{selectedEvent.date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                    <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center shrink-0 text-indigo-500">
                                        <MapPin size={18} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                                        <p className="font-medium">{selectedEvent.location}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="w-full md:w-64 shrink-0 space-y-4">
                            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl h-40 flex items-center justify-center text-slate-400 overflow-hidden relative">
                                {/* Simulated Map */}
                                <div className="absolute inset-0 bg-slate-200 dark:bg-slate-700 opacity-50"></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-red-500">
                                     <MapPin size={32} fill="currentColor" />
                                </div>
                            </div>
                            
                            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4">
                                <p className="text-sm font-medium text-slate-900 dark:text-white mb-3">Host</p>
                                <div className="flex items-center gap-3">
                                    <img src={`https://picsum.photos/seed/${selectedEvent.id}/50`} className="w-10 h-10 rounded-full" alt="Host" />
                                    <div>
                                        <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                            Community Team
                                            <VerifiedBadge size={14} />
                                        </p>
                                        <p className="text-xs text-slate-500">Verified Organizer</p>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                className={`w-full ${isJoined(selectedEvent.id) ? 'bg-green-600 hover:bg-green-700' : ''}`}
                                onClick={(e) => handleJoin(e, selectedEvent.id)}
                            >
                                {isJoined(selectedEvent.id) ? <><CheckCircle size={18} className="mr-2"/> Joined</> : 'Join Event'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </Modal>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Events & Meetups</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Discover what's happening in your circles.</p>
            </div>
            <div className="flex gap-2">
                 <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex gap-1">
                     <button 
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-400'}`}
                     >
                         <List size={18} />
                     </button>
                     <button 
                        onClick={() => setViewMode('map')}
                        className={`p-2 rounded-lg transition-colors ${viewMode === 'map' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-400'}`}
                     >
                         <MapIcon size={18} />
                     </button>
                 </div>
                 <Button variant="outline" className="hidden md:flex gap-2">
                    <Filter size={18} /> Filters
                </Button>
                <Button onClick={onHostClick} icon={<Plus size={18}/>}>Host Event</Button>
            </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
            {['All', 'Art', 'Tech', 'Music', 'Outdoors', 'Science', 'Food'].map((cat, i) => (
                <button 
                    key={cat} 
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                        selectedCategory === cat
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none' 
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-white'
                    }`}
                >
                    {cat}
                </button>
            ))}
        </div>

        {viewMode === 'list' ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                {filteredEvents.map(event => (
                    <div 
                        key={event.id} 
                        onClick={() => setSelectedEvent(event)}
                        className={`group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border ${event.isSponsored ? 'border-amber-200 dark:border-amber-900/50 shadow-amber-100 dark:shadow-none' : 'border-slate-100 dark:border-slate-800'} hover:shadow-lg transition-all duration-300 flex flex-col h-full cursor-pointer`}
                    >
                        <div className="relative h-48 sm:h-52 overflow-hidden shrink-0">
                            <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className={`absolute top-4 left-4 backdrop-blur px-3 py-1 rounded-full text-xs font-bold ${event.isSponsored ? 'bg-amber-400 text-white' : 'bg-white/90 dark:bg-slate-900/90 text-indigo-600 dark:text-indigo-400'}`}>
                                {event.isSponsored ? 'Sponsored' : event.category}
                            </div>
                            {isJoined(event.id) && (
                                <div className="absolute top-4 right-4 bg-green-500 text-white p-1.5 rounded-full shadow-lg">
                                    <CheckCircle size={16} />
                                </div>
                            )}
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-3">
                                <Calendar size={14} /> {event.date}
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 leading-tight">{event.title}</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{event.description}</p>
                            
                            <div className="flex items-center justify-between mt-auto">
                                <div className="flex flex-col gap-1">
                                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                        <MapPin size={12} /> {event.location}
                                    </span>
                                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                        <Users size={12} /> {event.attendees + (isJoined(event.id) ? 1 : 0)} attending
                                    </span>
                                </div>
                                <Button 
                                    size="sm" 
                                    variant={isJoined(event.id) ? 'outline' : 'primary'}
                                    className={isJoined(event.id) ? 'text-green-600 border-green-200 hover:bg-green-50' : ''}
                                    onClick={(e) => handleJoin(e, event.id)}
                                >
                                    {isJoined(event.id) ? 'Joined' : 'Join'}
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="bg-slate-200 dark:bg-slate-800 rounded-3xl h-[600px] w-full relative overflow-hidden flex items-center justify-center">
                <div className="text-center p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-xl max-w-sm">
                    <MapPin size={48} className="mx-auto text-indigo-500 mb-4" />
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Interactive Map Mode</h3>
                    <p className="text-slate-500 mb-6">See events happening near you on an interactive map. (Simulation)</p>
                    <div className="grid grid-cols-2 gap-4">
                         {events.slice(0, 4).map(e => (
                             <div key={e.id} className="text-xs font-medium text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-2 rounded-lg">
                                 {e.title}
                             </div>
                         ))}
                    </div>
                </div>
                {/* Simulated Pins */}
                <div className="absolute top-1/4 left-1/4 animate-bounce duration-1000"><MapPin size={32} className="text-red-500 drop-shadow-lg" /></div>
                <div className="absolute top-1/3 right-1/4 animate-bounce duration-1000 delay-150"><MapPin size={32} className="text-indigo-500 drop-shadow-lg" /></div>
                <div className="absolute bottom-1/3 left-1/3 animate-bounce duration-1000 delay-300"><MapPin size={32} className="text-green-500 drop-shadow-lg" /></div>
            </div>
        )}
        
        {filteredEvents.length === 0 && (
            <div className="text-center py-20 text-slate-400 dark:text-slate-500">
                <Info size={48} className="mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-slate-900 dark:text-white">No events found</h3>
                <p>Try selecting a different category.</p>
            </div>
        )}
    </div>
  );
};
