
import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, Message } from '../types';
import { Search, Phone, Video, MoreVertical, Send, Mic, Sparkles, ArrowLeft, Trash2, Ban, User, Info, X, Image as ImageIcon, FileText } from 'lucide-react';
import { generateIcebreaker } from '../services/geminiService';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { api } from '../services/api';
import { storageService } from '../services/storage';

interface MessagesProps {
    initialUserId?: string | null;
}

export const Messages: React.FC<MessagesProps> = ({ initialUserId }) => {
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null);
  const [input, setInput] = useState('');
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [inCall, setInCall] = useState<'video' | 'audio' | null>(null);
  const [loadingIcebreaker, setLoadingIcebreaker] = useState(false);
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [attachments, setAttachments] = useState<{ media: string[], files: any[] } | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Add mounted ref to prevent state updates on unmounted component
  const isMounted = useRef(true);
  const currentUser = storageService.getUser();

  useEffect(() => {
      isMounted.current = true;
      return () => { isMounted.current = false; };
  }, []);

  // Fetch chats on mount
  useEffect(() => {
      const fetchChats = async () => {
          const loadedChats = await api.messages.getChats();
          if (isMounted.current) setChats(loadedChats);
      };
      fetchChats();
  }, []);

  // Handle Initial User Navigation
  useEffect(() => {
    const initChat = async () => {
        if (initialUserId && isMounted.current) {
            // Check if chat exists
            const existingChat = chats.find(c => c.user.id === initialUserId);
            if (existingChat) {
                setSelectedChat(existingChat);
            } else {
                // Fetch user data via API
                const user = await api.users.getById(initialUserId);
                if (user && isMounted.current) {
                    const newChat: ChatSession = {
                        id: `new-${Date.now()}`,
                        user: user,
                        lastMessage: '',
                        unread: 0,
                        messages: []
                    };
                    setChats(prev => [newChat, ...prev]);
                    setSelectedChat(newChat);
                }
            }
        }
    };
    initChat();
  }, [initialUserId, chats]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (selectedChat) {
        scrollToBottom();
        setShowChatMenu(false);
        if (window.innerWidth < 768) setShowDetails(false);
        
        api.messages.getAttachments(selectedChat.id).then(data => {
            if (isMounted.current) setAttachments(data);
        });
    }
  }, [selectedChat?.messages, selectedChat?.id]);

  const handleSend = async () => {
    if (!input.trim() || !selectedChat) return;
    
    // Optimistic UI Update
    const tempId = Date.now().toString();
    const tempMessage: Message = {
        id: tempId,
        senderId: 'me',
        text: input,
        timestamp: new Date()
    };
    
    // Update Local State immediately
    const updatedChats = chats.map(c => {
        if (c.id === selectedChat.id) {
            return {
                ...c,
                messages: [...c.messages, tempMessage],
                lastMessage: input
            };
        }
        return c;
    });

    setChats(updatedChats);
    setSelectedChat(prev => prev ? {...prev, messages: [...prev.messages, tempMessage]} : null);
    setInput('');

    // Call API
    try {
        await api.messages.sendMessage(selectedChat.id, tempMessage.text);
        
        // Simulate response with safety check
        setTimeout(() => {
            if (!isMounted.current) return;
            setIsTyping(true);
            
            setTimeout(() => {
                if (!isMounted.current) return;
                setIsTyping(false);
                const responseMessage: Message = {
                    id: Date.now().toString() + 'r',
                    senderId: selectedChat.user.id,
                    text: "That's awesome! I'd love to hear more about it.",
                    timestamp: new Date()
                };
                const chatsWithResponse = updatedChats.map(c => {
                    if (c.id === selectedChat.id) {
                        return { ...c, messages: [...c.messages, responseMessage], lastMessage: responseMessage.text };
                    }
                    return c;
                });
                setChats(chatsWithResponse);
                
                // Update selected chat if it is still active
                setSelectedChat(prev => {
                    if (prev && prev.id === selectedChat.id) {
                        return { ...prev, messages: [...prev.messages, responseMessage] };
                    }
                    return prev;
                });
            }, 2000);
        }, 1000);

    } catch (e) {
        console.error("Failed to send message", e);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          e.preventDefault();
          handleSend();
      }
  };

  const triggerIcebreaker = async () => {
      if (!selectedChat) return;
      setLoadingIcebreaker(true);
      const suggestion = await generateIcebreaker(currentUser, selectedChat.user);
      if (isMounted.current) {
          setInput(suggestion);
          setLoadingIcebreaker(false);
      }
  };

  const filteredChats = chats.filter(chat => 
    chat.user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-[calc(100dvh-60px)] md:h-[calc(100vh)] flex bg-white dark:bg-slate-900 md:bg-transparent">
      
      {/* Chat List */}
      <div className={`w-full md:w-80 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col ${selectedChat ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Messages</h1>
            <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search conversations..." 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none"
                />
            </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            {filteredChats.length === 0 ? (
                <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-sm">
                    No conversations found.
                </div>
            ) : (
                filteredChats.map(chat => (
                    <div 
                        key={chat.id} 
                        onClick={() => setSelectedChat(chat)}
                        className={`flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-l-4 transition-colors ${selectedChat?.id === chat.id ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20' : 'border-transparent'}`}
                    >
                        <Avatar src={chat.user.avatar} alt={chat.user.name} size="lg" isOnline={chat.user.isOnline} />
                        <div className="flex-1 overflow-hidden">
                            <div className="flex justify-between items-center mb-1">
                                <h3 className="font-semibold text-slate-900 dark:text-white truncate flex items-center gap-1">
                                    {chat.user.name}
                                    {chat.user.isVerified && <VerifiedBadge size={12}/>}
                                </h3>
                                <span className="text-xs text-slate-400 shrink-0">10:42 AM</span>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{chat.lastMessage || <span className="italic text-indigo-400">Drafting...</span>}</p>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={`flex-1 flex bg-white dark:bg-slate-900 md:bg-slate-50/50 md:dark:bg-slate-950/50 relative overflow-hidden ${selectedChat ? 'fixed inset-0 z-50 md:static' : 'hidden md:flex'}`}>
        
        {/* Main Chat Area */}
        <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${showDetails ? 'mr-0 lg:mr-80' : ''}`}>
             {selectedChat ? (
                <>
                    <div className="p-3 md:p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shadow-sm z-10 sticky top-0">
                        <div className="flex items-center gap-3">
                            <button onClick={() => setSelectedChat(null)} className="md:hidden p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                                <ArrowLeft size={20} />
                            </button>
                            <div className="cursor-pointer" onClick={() => setShowDetails(!showDetails)}>
                                <Avatar src={selectedChat.user.avatar} alt={selectedChat.user.name} size="md" isOnline={selectedChat.user.isOnline} />
                            </div>
                            <div className="cursor-pointer" onClick={() => setShowDetails(!showDetails)}>
                                <h2 className="font-bold text-slate-900 dark:text-white text-sm md:text-base flex items-center gap-1">
                                    {selectedChat.user.name}
                                    {selectedChat.user.isVerified && <VerifiedBadge size={14}/>}
                                </h2>
                                <p className="text-xs text-green-600 flex items-center gap-1">
                                    {selectedChat.user.isOnline && <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>}
                                    Online
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 md:gap-2 relative">
                            <button onClick={() => setInCall('audio')} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900 rounded-xl transition-colors hidden sm:block">
                                <Phone size={20} />
                            </button>
                            <button onClick={() => setInCall('video')} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900 rounded-xl transition-colors hidden sm:block">
                                <Video size={20} />
                            </button>
                            <button onClick={() => setShowDetails(!showDetails)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900 rounded-xl transition-colors">
                                <Info size={20} />
                            </button>
                            
                            <div className="relative">
                                <button 
                                    onClick={() => setShowChatMenu(!showChatMenu)}
                                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl"
                                >
                                    <MoreVertical size={20} />
                                </button>
                                {showChatMenu && (
                                    <>
                                        <div className="fixed inset-0 z-10" onClick={() => setShowChatMenu(false)}></div>
                                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-20 overflow-hidden animate-in fade-in zoom-in duration-100">
                                            <button className="w-full text-left px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                                                <User size={16} /> View Profile
                                            </button>
                                            <button className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
                                                <Trash2 size={16} /> Clear Chat
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950/30">
                        {selectedChat.messages.length === 0 && (
                            <div className="text-center py-10 opacity-50">
                                <p>This is the start of your conversation with {selectedChat.user.name}</p>
                            </div>
                        )}
                        {selectedChat.messages.map(msg => {
                            const isMe = msg.senderId === 'me';
                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                                        isMe 
                                            ? 'bg-indigo-600 text-white rounded-br-none' 
                                            : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-none shadow-sm'
                                    }`}>
                                        <p className="text-sm leading-relaxed">{msg.text}</p>
                                        <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                                            {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                        {isTyping && (
                             <div className="flex justify-start">
                                 <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm flex gap-1">
                                     <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                                     <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                                     <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                                 </div>
                             </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 md:p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 sticky bottom-0 pb-safe">
                        <div className="flex gap-2 items-center">
                            <button className="p-2 md:p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors hidden sm:flex">
                                <Mic size={20} />
                            </button>
                            <div className="flex-1 relative">
                                <input 
                                    type="text" 
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Type a message..." 
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full py-2.5 md:py-3 pl-4 pr-10 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 focus:border-indigo-400 outline-none transition-all"
                                />
                                <button 
                                    onClick={triggerIcebreaker}
                                    title="Generate AI Icebreaker"
                                    disabled={loadingIcebreaker}
                                    className={`absolute right-2 top-1.5 md:top-2 p-1.5 rounded-full ${loadingIcebreaker ? 'animate-pulse text-indigo-300' : 'text-indigo-500 hover:bg-indigo-100 dark:hover:bg-indigo-900'} transition-colors`}
                                >
                                    <Sparkles size={18} />
                                </button>
                            </div>
                            <button 
                                onClick={handleSend}
                                disabled={!input.trim()}
                                className="p-2.5 md:p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200 dark:shadow-none transition-all transform active:scale-95 flex items-center justify-center shrink-0"
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </div>

                    {inCall && (
                        <div className="absolute inset-0 z-[60] bg-slate-900/95 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
                            <div className="relative w-full max-w-lg aspect-video bg-slate-800 rounded-2xl overflow-hidden shadow-2xl border border-slate-700 mb-8">
                                <Avatar src={selectedChat.user.avatar} alt="" className="w-full h-full object-cover opacity-50" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center">
                                        <Avatar src={selectedChat.user.avatar} alt="" className="mx-auto mb-4 border-4 border-slate-700 animate-pulse" size="xl" />
                                        <h3 className="text-2xl font-bold text-white">{selectedChat.user.name}</h3>
                                        <p className="text-indigo-300">{inCall === 'video' ? 'Video Calling...' : 'Calling...'}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex gap-4 md:gap-6">
                                <button className="w-12 h-12 md:w-14 md:h-14 bg-slate-700 rounded-full flex items-center justify-center text-white hover:bg-slate-600"><Mic size={20}/></button>
                                <button className="w-12 h-12 md:w-14 md:h-14 bg-slate-700 rounded-full flex items-center justify-center text-white hover:bg-slate-600"><Video size={20}/></button>
                                <button onClick={() => setInCall(null)} className="w-12 h-12 md:w-14 md:h-14 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transform hover:scale-110 transition-transform"><Phone size={24} className="rotate-135"/></button>
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <EmptyState icon={<User size={40} />} title="No conversation selected" description="Select a companion to start chatting or find new connections." />
            )}
        </div>

        {/* Details Sidebar (Desktop or Overlay Mobile) */}
        {selectedChat && (
            <div className={`
                fixed inset-y-0 right-0 w-80 bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 z-[60] transform transition-transform duration-300 shadow-2xl lg:shadow-none lg:static lg:block
                ${showDetails ? 'translate-x-0' : 'translate-x-full lg:hidden'}
            `}>
                <div className="h-full flex flex-col">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <h3 className="font-bold text-slate-900 dark:text-white">Chat Info</h3>
                        <button onClick={() => setShowDetails(false)} className="lg:hidden p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="p-6 text-center border-b border-slate-100 dark:border-slate-800">
                        <Avatar src={selectedChat.user.avatar} alt={selectedChat.user.name} size="xl" className="mx-auto mb-3" />
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center justify-center gap-1">
                            {selectedChat.user.name}
                            {selectedChat.user.isVerified && <VerifiedBadge size={16}/>}
                        </h3>
                        <p className="text-sm text-slate-500">{selectedChat.user.location}</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        {attachments ? (
                            <>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Shared Media</h4>
                                    <div className="grid grid-cols-3 gap-2">
                                        {attachments.media.map((src, i) => (
                                            <div key={i} className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                                                <img src={src} className="w-full h-full object-cover" alt="" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Shared Files</h4>
                                    <div className="space-y-2">
                                        {attachments.files.map((file, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                                <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                                    {file.type === 'image' ? <ImageIcon size={16}/> : <FileText size={16}/>}
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{file.name}</p>
                                                    <p className="text-xs text-slate-500">{file.size}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <p className="text-center text-sm text-slate-400">Loading details...</p>
                        )}
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
