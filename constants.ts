




import { User, Event, ChatSession, Interest, Badge, Notification, Post, Report, Story, Job, Ad } from './types';

// Mock Badges
export const BADGES: Badge[] = [
  { id: 'b1', name: 'Early Adopter', icon: '🚀', description: 'Joined during beta', color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300' },
  { id: 'b2', name: 'Social Butterfly', icon: '🦋', description: 'Connected with 50+ people', color: 'bg-pink-100 text-pink-600 dark:bg-pink-900 dark:text-pink-300' },
  { id: 'b3', name: 'Event Host', icon: '🎤', description: 'Hosted 5 local meetups', color: 'bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-300' },
  { id: 'b4', name: 'Tech Wizard', icon: '⚡', description: 'Expert in Tech topics', color: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900 dark:text-cyan-300' },
];

// Mock Interests
export const MOCK_INTERESTS: Interest[] = [
  { id: '1', name: 'Photography', category: 'Art', level: 'Expert' },
  { id: '2', name: 'Hiking', category: 'Outdoors', level: 'Intermediate' },
  { id: '3', name: 'React Native', category: 'Tech', level: 'Beginner' },
  { id: '4', name: 'Pottery', category: 'Art', level: 'Intermediate' },
  { id: '5', name: 'Jazz', category: 'Music', level: 'Expert' },
  { id: '6', name: 'Astrophotography', category: 'Science', level: 'Intermediate' },
  { id: '7', name: 'Sourdough Baking', category: 'Food', level: 'Expert' },
  { id: '8', name: 'Quantum Computing', category: 'Science', level: 'Beginner' },
];

// Mock Current User
export const CURRENT_USER: User = {
  id: 'me',
  name: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  avatar: 'https://picsum.photos/id/64/200/200',
  bio: 'Digital nomad, coffee enthusiast, and amateur photographer seeking hiking buddies.',
  location: 'San Francisco, CA',
  isOnline: true,
  interests: [MOCK_INTERESTS[0], MOCK_INTERESTS[1], MOCK_INTERESTS[2], MOCK_INTERESTS[6]],
  points: 1250,
  level: 12,
  badges: [BADGES[0], BADGES[1]],
  coins: 50, // Virtual Currency
  joinedDate: 'Jan 2024',
  isAdmin: true,
  language: 'en-US',
  isVerified: false,
  verificationStatus: 'none',
};

// Mock Discovery Users
export const DISCOVERY_USERS: User[] = [
  {
    id: 'u1',
    name: 'Sarah Chen',
    avatar: 'https://picsum.photos/id/65/200/200',
    bio: 'UI/UX Designer. love minimal architecture and urban sketching.',
    location: 'San Jose, CA',
    isOnline: true,
    interests: [MOCK_INTERESTS[0], MOCK_INTERESTS[3], MOCK_INTERESTS[5]],
    matchScore: 85,
    points: 890,
    level: 8,
    badges: [BADGES[3]],
    coins: 10,
    joinedDate: 'Feb 2024',
    isVerified: true,
    verificationStatus: 'verified',
  },
  {
    id: 'u2',
    name: 'Marcus Johnson',
    avatar: 'https://picsum.photos/id/91/200/200',
    bio: 'Music producer and trail runner.',
    location: 'Oakland, CA',
    isOnline: false,
    interests: [MOCK_INTERESTS[1], MOCK_INTERESTS[4]],
    matchScore: 72,
    points: 450,
    level: 4,
    badges: [],
    coins: 0,
    joinedDate: 'Mar 2024',
    isVerified: false,
    verificationStatus: 'none',
  },
  {
    id: 'u3',
    name: 'Elara Vane',
    avatar: 'https://picsum.photos/id/129/200/200',
    bio: 'Frontend wizard looking for mentorship.',
    location: 'Remote',
    isOnline: true,
    interests: [MOCK_INTERESTS[2], MOCK_INTERESTS[7]],
    matchScore: 60,
    points: 2100,
    level: 21,
    badges: [BADGES[0], BADGES[2], BADGES[3]],
    coins: 500,
    joinedDate: 'Dec 2023',
    isVerified: true,
    verificationStatus: 'verified',
  }
];

// Mock Events
export const MOCK_EVENTS: Event[] = [
  {
    id: 'e_sponsor',
    title: 'Global Tech Summit 2024',
    date: 'Nov 10, 9:00 AM',
    location: 'Moscone Center, SF',
    image: 'https://picsum.photos/id/6/400/200',
    attendees: 5420,
    category: 'Tech',
    description: 'The biggest tech conference of the year. Get your tickets now!',
    hostId: 'sponsor_1',
    isSponsored: true
  },
  {
    id: 'e1',
    title: 'Golden Gate Sunset Photo Walk',
    date: 'Oct 15, 5:00 PM',
    location: 'Baker Beach, SF',
    image: 'https://picsum.photos/id/184/400/200',
    attendees: 12,
    category: 'Art',
    description: 'Join us for a golden hour session. Bring your tripod!',
    hostId: 'u1'
  },
  {
    id: 'e2',
    title: 'React Developers Meetup',
    date: 'Oct 20, 6:30 PM',
    location: 'TechHub Downtown',
    image: 'https://picsum.photos/id/0/400/200',
    attendees: 45,
    category: 'Tech',
    description: 'Discussing React Server Components and AI integration.',
    hostId: 'u3'
  },
  {
    id: 'e3',
    title: 'Sourdough Starters for Beginners',
    date: 'Oct 22, 10:00 AM',
    location: 'The Community Kitchen',
    image: 'https://picsum.photos/id/292/400/200',
    attendees: 8,
    category: 'Food',
    description: 'Learn the basics of fermentation and baking.',
    hostId: 'u2'
  },
  {
    id: 'e4',
    title: 'Night Sky Watching',
    date: 'Oct 25, 9:00 PM',
    location: 'Griffith Observatory',
    image: 'https://picsum.photos/id/903/400/200',
    attendees: 20,
    category: 'Science',
    description: 'Telescopes provided. Let\'s find Saturn!',
    hostId: 'u1'
  }
];

// Mock Chats
export const MOCK_CHATS: ChatSession[] = [
  {
    id: 'c1',
    user: DISCOVERY_USERS[0],
    lastMessage: 'That lens looks amazing! Where did you get it?',
    unread: 2,
    messages: [
      { id: 'm1', senderId: 'u1', text: 'Hey Alex! Saw you like photography too.', timestamp: new Date(Date.now() - 1000000) },
      { id: 'm2', senderId: 'me', text: 'Yeah! Just started getting into film.', timestamp: new Date(Date.now() - 900000) },
      { id: 'm3', senderId: 'u1', text: 'That lens looks amazing! Where did you get it?', timestamp: new Date(Date.now() - 50000) },
    ],
  },
];

// Mock Notifications
export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'match', user: DISCOVERY_USERS[0], content: 'You have a new 85% match!', time: '2m ago', read: false },
  { id: 'n2', type: 'like', user: DISCOVERY_USERS[2], content: 'liked your post about "React Server Components"', time: '1h ago', read: false },
  { id: 'n3', type: 'event', content: 'Reminder: "Golden Gate Sunset Photo Walk" is tomorrow.', time: '3h ago', read: true },
  { id: 'n4', type: 'system', content: 'Welcome to YourInternetCompanion! Complete your profile to get more matches.', time: '1d ago', read: true },
];

// Mock Posts
export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    author: DISCOVERY_USERS[2],
    content: 'Just launched my new personal site using React and Three.js! The performance gains are incredible. 🚀 #webdev #react',
    image: 'https://picsum.photos/id/180/600/300',
    likes: 42,
    comments: 2,
    commentsList: [
        { id: 'c1', authorId: 'u1', authorName: 'Sarah Chen', authorAvatar: 'https://picsum.photos/id/65/200/200', text: 'This looks stunning! Are you using R3F?', time: '1h ago' },
        { id: 'c2', authorId: 'u2', authorName: 'Marcus Johnson', authorAvatar: 'https://picsum.photos/id/91/200/200', text: 'Great work! The lighting is perfect.', time: '30m ago' }
    ],
    time: '2h ago',
    circle: 'React Devs',
    isPromoted: true
  },
  {
    id: 'p2',
    author: DISCOVERY_USERS[0],
    content: 'Found this amazing spot for urban sketching in downtown San Jose. Anyone want to join me this weekend? 🎨',
    likes: 28,
    comments: 1,
    commentsList: [
        { id: 'c3', authorId: 'me', authorName: 'Alex Rivera', authorAvatar: 'https://picsum.photos/id/64/200/200', text: 'I would love to! Is it beginner friendly?', time: '10m ago' }
    ],
    time: '4h ago',
    circle: 'Art'
  },
  {
    id: 'p_poll',
    author: DISCOVERY_USERS[1],
    content: 'Which DAW do you prefer for hip-hop production?',
    likes: 15,
    comments: 0,
    commentsList: [],
    time: '6h ago',
    circle: 'Indie Music',
    poll: {
      id: 'poll_1',
      question: 'Best DAW?',
      totalVotes: 142,
      options: [
        { id: '1', text: 'Ableton Live', votes: 80 },
        { id: '2', text: 'FL Studio', votes: 42 },
        { id: '3', text: 'Logic Pro', votes: 20 }
      ]
    }
  },
  {
    id: 'p3',
    author: DISCOVERY_USERS[1],
    content: 'Finally finished my new track. Going for a Lo-Fi vibe this time. Needs some feedback on the bassline.',
    likes: 15,
    comments: 0,
    commentsList: [],
    time: '6h ago',
    circle: 'Indie Music'
  }
];

// Mock Stories
export const MOCK_STORIES: Story[] = [
  { id: 's1', userId: 'u1', userName: 'Sarah', userAvatar: DISCOVERY_USERS[0].avatar, image: 'https://picsum.photos/id/237/400/800', isSeen: false },
  { id: 's2', userId: 'u2', userName: 'Marcus', userAvatar: DISCOVERY_USERS[1].avatar, image: 'https://picsum.photos/id/238/400/800', isSeen: false },
  { id: 's3', userId: 'u3', userName: 'Elara', userAvatar: DISCOVERY_USERS[2].avatar, image: 'https://picsum.photos/id/239/400/800', isSeen: true },
];

// Mock Reports
export const MOCK_REPORTS: Report[] = [
    { id: 'r1', type: 'post', targetId: 'p1', reporter: 'Marcus Johnson', reason: 'Spam / Promotional', status: 'pending', timestamp: '2h ago' },
    { id: 'r2', type: 'user', targetId: 'u3', reporter: 'Sarah Chen', reason: 'Harassment', status: 'resolved', timestamp: '1d ago' },
    { id: 'r3', type: 'comment', targetId: 'c2', reporter: 'Alex Rivera', reason: 'Inappropriate language', status: 'dismissed', timestamp: '3d ago' }
];

// Translations
export const TRANSLATIONS = {
  'en-US': {
    greeting: 'Good Morning,',
    subtitle: "Here is what's happening in your circles today.",
    pulse: 'Community Pulse',
    circles: 'Your Circles',
    upcoming: 'Upcoming Events',
    create: "Share what's on your mind...",
    recent: 'Recent',
    popular: 'Popular',
    loadMore: 'Load More Stories',
    connect: 'Connect Now',
    sent: 'Request Sent'
  },
  'en-GB': {
    greeting: 'Good Morning,',
    subtitle: "Here is what is happening in your circles today.",
    pulse: 'Community Pulse',
    circles: 'Your Circles',
    upcoming: 'Upcoming Events',
    create: "Share what is on your mind...",
    recent: 'Recent',
    popular: 'Popular',
    loadMore: 'Load More Stories',
    connect: 'Connect Now',
    sent: 'Request Sent'
  },
  'es': {
    greeting: 'Buenos Días,',
    subtitle: "Aquí está lo que pasa en tus círculos hoy.",
    pulse: 'Pulso de la Comunidad',
    circles: 'Tus Círculos',
    upcoming: 'Próximos Eventos',
    create: "Comparte lo que piensas...",
    recent: 'Reciente',
    popular: 'Popular',
    loadMore: 'Cargar Más Historias',
    connect: 'Conectar',
    sent: 'Solicitud Enviada'
  },
  'fr': {
    greeting: 'Bonjour,',
    subtitle: "Voici ce qui se passe dans vos cercles aujourd'hui.",
    pulse: 'Pouls de la Communauté',
    circles: 'Vos Cercles',
    upcoming: 'Événements à Venir',
    create: "Partagez ce que vous pensez...",
    recent: 'Récent',
    popular: 'Populaire',
    loadMore: 'Charger Plus',
    connect: 'Connecter',
    sent: 'Envoyé'
  },
  'hi': {
    greeting: 'नमस्ते,',
    subtitle: "आज आपके मंडलों में क्या हो रहा है।",
    pulse: 'सामुदायिक हलचल',
    circles: 'आपके मंडल',
    upcoming: 'आगामी कार्यक्रम',
    create: "अपने विचार साझा करें...",
    recent: 'हाल का',
    popular: 'लोकप्रिय',
    loadMore: 'और लोड करें',
    connect: 'जुड़ें',
    sent: 'भेजा गया'
  }
};

export const MOCK_JOBS: Job[] = [
  { id: '1', title: 'Senior Frontend Engineer', location: 'Remote', type: 'Full-time' },
  { id: '2', title: 'Community Manager', location: 'San Francisco, CA', type: 'Full-time' },
  { id: '3', title: 'AI Research Scientist', location: 'Remote', type: 'Contract' },
  { id: '4', title: 'Product Designer', location: 'New York, NY', type: 'Full-time' },
];

export const MOCK_ADS: Ad[] = [
    { 
        id: 'ad1', 
        brandName: 'TechGear Pro', 
        brandLogo: 'https://picsum.photos/id/2/200/200',
        content: 'Upgrade your setup with the latest noise-canceling headphones. Perfect for coding and focus.',
        image: 'https://picsum.photos/id/3/800/400',
        ctaText: 'Shop Now',
        ctaLink: '#'
    }
];

export const SUGGESTED_USERS = [
      { id: '101', name: 'Jane Cooper', role: 'Graphic Designer', avatar: 'https://picsum.photos/id/101/200/200' },
      { id: '102', name: 'Wade Warren', role: 'React Developer', avatar: 'https://picsum.photos/id/102/200/200' }
];