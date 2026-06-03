import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  MessageSquare, Plus, Trash2, Send, Mic, MicOff, Bot, User, 
  Sparkles, HelpCircle, ArrowLeft, Clock, Info, Volume2, VolumeX,
  Package, CreditCard, AlertTriangle, Layers, ChevronRight,
  Globe, Radio, Volume
} from 'lucide-react';

const AIChat = () => {
  const { user } = useAuth();

  // Conversations and messages states
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem(`carebot_chats_${user.id}`);
    return saved ? JSON.parse(saved) : [
      { id: 'chat_1', title: 'Refund Guidelines Inquiry', createdAt: new Date().toISOString() }
    ];
  });

  const [activeChatId, setActiveChatId] = useState(() => {
    return conversations[0]?.id || 'chat_1';
  });

  const [messagesByChat, setMessagesByChat] = useState(() => {
    const saved = localStorage.getItem(`carebot_msg_history_${user.id}`);
    return saved ? JSON.parse(saved) : {
      'chat_1': [
        {
          id: 'welcome',
          sender: 'bot',
          text: `Hello, **${user.name}**! I am **CareBot AI**, your dedicated assistant. 🤖\n\nI can answer questions regarding our **refund policies, shipping updates, product pricing**, or help you file **formal complaints**.\n\nTry clicking one of the suggested questions below or type a message!`,
          timestamp: new Date().toISOString(),
          sources: []
        }
      ]
    };
  });

  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  
  // Voice & Language configurations
  const [language, setLanguage] = useState('en'); // 'en', 'hi', 'te'
  const [autoRead, setAutoRead] = useState(false); // Hands-free Auto read-aloud toggle
  const [voiceNotification, setVoiceNotification] = useState(''); // Text toast for voice actions

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Derived state to get the current conversation's message list
  const activeMessages = messagesByChat[activeChatId] || [];

  // Multi-language descriptions for suggestions
  const multiLangPrompts = {
    en: {
      welcome: `Hello, **${user.name}**! I am **CareBot AI**, your dedicated assistant. 🤖\n\nI can answer questions regarding our **refund policies, shipping updates, product pricing**, or help you file **formal complaints**.\n\nTry clicking one of the suggested questions below or type a message!`,
      categories: {
        delivery: 'Delivery Questions',
        refund: 'Refund Questions',
        complaint: 'Complaint Questions',
        product: 'Product Questions'
      },
      questions: {
        track: 'Can you track ORD-1001?',
        trackLabel: 'Track ORD-1001',
        ship: 'What carriers do you use for shipping?',
        shipLabel: 'Shipping Carriers',
        refund: 'What is your refund policy?',
        refundLabel: 'Refund Policy',
        refundTime: 'How long do refunds take to reflect?',
        refundTimeLabel: 'Refund Timelines',
        complaint: 'How do I file a formal complaint?',
        complaintLabel: 'Lodge Complaint',
        complaintReview: 'Who reviews submitted customer complaints?',
        complaintReviewLabel: 'Complaint Reviewers',
        plans: 'What subscription pricing tiers do you offer?',
        plansLabel: 'Pricing Plans',
        enterprise: 'What is included in the Enterprise plan?',
        enterpriseLabel: 'Enterprise Features'
      }
    },
    hi: {
      welcome: `नमस्ते, **${user.name}**! मैं आपका समर्पित सहायक **केयरबॉट एआई (CareBot AI)** हूँ। 🤖\n\nमैं **रिफंड नीति, शिपिंग अपडेट, उत्पाद की कीमत** से संबंधित प्रश्नों के उत्तर दे सकता हूँ, या **औपचारिक शिकायत** दर्ज करने में आपकी सहायता कर सकता हूँ।`,
      categories: {
        delivery: 'डिलीवरी संबंधी प्रश्न',
        refund: 'रिफंड संबंधी प्रश्न',
        complaint: 'शिकायत संबंधी प्रश्न',
        product: 'उत्पाद संबंधी प्रश्न'
      },
      questions: {
        track: 'ऑर्डर ORD-1001 ट्रैक करें',
        trackLabel: 'ORD-1001 ट्रैक करें',
        ship: 'आप शिपिंग के लिए किन कूरियर का उपयोग करते हैं?',
        shipLabel: 'कूरियर पार्टनर्स',
        refund: 'आपकी रिफंड नीति क्या है?',
        refundLabel: 'रिफंड नीति',
        refundTime: 'रिफंड वापस आने में कितना समय लगता है?',
        refundTimeLabel: 'रिफंड समय सीमा',
        complaint: 'मैं औपचारिक शिकायत कैसे दर्ज करूँ?',
        complaintLabel: 'शिकायत दर्ज करें',
        complaintReview: 'शिकायत की समीक्षा कौन करता है?',
        complaintReviewLabel: 'समीक्षक',
        plans: 'सब्सक्रिप्शन प्लान और कीमतें क्या हैं?',
        plansLabel: 'सब्सक्रिप्शन प्लान्स',
        enterprise: 'एंटरप्राइज प्लान में क्या शामिल है?',
        enterpriseLabel: 'एंटरप्राइज फीचर्स'
      }
    },
    te: {
      welcome: `నమస్తే, **${user.name}**! నేను మీ **కేర్ బాట్ AI (CareBot AI)** సపోర్ట్ అసిస్టెంట్. 🤖\n\nనేను **రీఫండ్ విధానాలు, షిప్పింగ్ వివరాలు, ధరలు** మరియు **ఫిర్యాదు నమోదు** కి సంబంధించిన వివరాలలో సహాయం చేయగలను.`,
      categories: {
        delivery: 'డెలివరీ ప్రశ్నలు',
        refund: 'రీఫండ్ ప్రశ్నలు',
        complaint: 'ఫిర్యాదుల ప్రశ్నలు',
        product: 'ఉత్పత్తి ప్లాన్ల ప్రశ్నలు'
      },
      questions: {
        track: 'ORD-1001 ఆర్డర్ ట్రాక్ చేయండి',
        trackLabel: 'ORD-1001 ట్రాక్ చేయి',
        ship: 'షిప్పింగ్ కోసం ఏ క్యారియర్లు ఉపయోగిస్తారు?',
        shipLabel: 'రవాణా సంస్థలు',
        refund: 'మీ రీఫండ్ విధానం ఏమిటి?',
        refundLabel: 'రీఫండ్ విధానం',
        refundTime: 'రీఫండ్ జమ కావడానికి ఎంత సమయం పడుతుంది?',
        refundTimeLabel: 'రీఫండ్ సమయం',
        complaint: 'అధికారిక ఫిర్యాదు ఎలా నమోదు చేయాలి?',
        complaintLabel: 'ఫిర్యాదు నమోదు చేయి',
        complaintReview: 'సమర్పించిన ఫిర్యాదులను ఎవరు పరిశీలిస్తారు?',
        complaintReviewLabel: 'పరిశీలకులు',
        plans: 'సబ్‌స్క్రిప్షన్ ధరల వివరాలు ఏమిటి?',
        plansLabel: 'ధరల ప్లాన్లు',
        enterprise: 'ఎంటర్‌ప్రైజ్ ప్లాన్ లో ఏముంటాయి?',
        enterpriseLabel: 'ఎంటర్‌ప్రైజ్ వివరాలు'
      }
    }
  };

  const currentPrompts = multiLangPrompts[language] || multiLangPrompts.en;

  const categorizedSuggestions = [
    {
      category: currentPrompts.categories.delivery,
      icon: <Package size={16} className="text-amber-500" />,
      bg: 'hover:border-amber-500/30 hover:bg-amber-500/5',
      questions: [
        { text: currentPrompts.questions.track, label: currentPrompts.questions.trackLabel },
        { text: currentPrompts.questions.ship, label: currentPrompts.questions.shipLabel }
      ]
    },
    {
      category: currentPrompts.categories.refund,
      icon: <CreditCard size={16} className="text-emerald-500" />,
      bg: 'hover:border-emerald-500/30 hover:bg-emerald-500/5',
      questions: [
        { text: currentPrompts.questions.refund, label: currentPrompts.questions.refundLabel },
        { text: currentPrompts.questions.refundTime, label: currentPrompts.questions.refundTimeLabel }
      ]
    },
    {
      category: currentPrompts.categories.complaint,
      icon: <AlertTriangle size={16} className="text-red-500" />,
      bg: 'hover:border-red-500/30 hover:bg-red-500/5',
      questions: [
        { text: currentPrompts.questions.complaint, label: currentPrompts.questions.complaintLabel },
        { text: currentPrompts.questions.complaintReview, label: currentPrompts.questions.complaintReviewLabel }
      ]
    },
    {
      category: currentPrompts.categories.product,
      icon: <Layers size={16} className="text-indigo-500" />,
      bg: 'hover:border-indigo-500/30 hover:bg-indigo-500/5',
      questions: [
        { text: currentPrompts.questions.plans, label: currentPrompts.questions.plansLabel },
        { text: currentPrompts.questions.enterprise, label: currentPrompts.questions.enterpriseLabel }
      ]
    }
  ];

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(`carebot_chats_${user.id}`, JSON.stringify(conversations));
  }, [conversations, user.id]);

  useEffect(() => {
    localStorage.setItem(`carebot_msg_history_${user.id}`, JSON.stringify(messagesByChat));
  }, [messagesByChat, user.id]);

  // Smooth scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messagesByChat, activeChatId, isThinking]);

  // Update speech recognition language parameter dynamically
  useEffect(() => {
    if (recognitionRef.current) {
      if (language === 'hi') {
        recognitionRef.current.lang = 'hi-IN';
      } else if (language === 'te') {
        recognitionRef.current.lang = 'te-IN';
      } else {
        recognitionRef.current.lang = 'en-US';
      }
    }
  }, [language]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        triggerVoiceFeedback('Listening... Speak your query or a command.');
      };

      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript.trim();
        const lowerTranscript = transcript.toLowerCase();
        
        // ----------------------------------------------------
        // HIGH-FIDELITY VOICE COMMANDS PARSER
        // ----------------------------------------------------
        if (lowerTranscript === 'clear chat' || lowerTranscript === 'reset conversation' || lowerTranscript === 'రిసెట్ చాట్') {
          handleNewChat();
          triggerVoiceFeedback('Chat thread successfully cleared.');
          speakAloud('Chat thread successfully cleared.');
          return;
        }

        if (lowerTranscript === 'send' || lowerTranscript === 'send message' || lowerTranscript === 'సబ్మిట్') {
          handleSendMessage();
          return;
        }

        if (lowerTranscript === 'stop speaking' || lowerTranscript === 'mute' || lowerTranscript === 'ఆపు') {
          if (synthRef.current) {
            synthRef.current.cancel();
            setSpeakingMsgId(null);
          }
          triggerVoiceFeedback('Muted output.');
          return;
        }

        if (lowerTranscript === 'help' || lowerTranscript === 'voice commands' || lowerTranscript === 'సహాయం') {
          const helpSpeech = 'Voice commands supported: clear chat to reset conversation, send message to submit input, stop speaking to mute audio output, or help to hear this again.';
          triggerVoiceFeedback('Triggered Help.');
          speakAloud(helpSpeech);
          return;
        }

        // Default: Append input text
        setInputText((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const triggerVoiceFeedback = (msg) => {
    setVoiceNotification(msg);
    setTimeout(() => {
      setVoiceNotification('');
    }, 3500);
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not fully supported in this browser. We recommend Google Chrome or Microsoft Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Clean speech synthesis output on start recording
      if (synthRef.current) {
        synthRef.current.cancel();
        setSpeakingMsgId(null);
      }
      recognitionRef.current.start();
    }
  };

  // Speaks any string text aloud matching active language
  const speakAloud = (text) => {
    if (!synthRef.current) return;

    synthRef.current.cancel();
    
    const cleanText = text
      .replace(/\*\*/g, '')
      .replace(/🤖|💳|🚚|🚨|🏷️|⚠️/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Dynamically retrieve language-appropriate voice
    const voices = synthRef.current.getVoices();
    let preferredLang = 'en-US';
    if (language === 'hi') preferredLang = 'hi-IN';
    if (language === 'te') preferredLang = 'te-IN';
    
    const matchingVoice = voices.find(v => v.lang.startsWith(preferredLang) || v.lang.includes(preferredLang.replace('-', '_')));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    synthRef.current.speak(utterance);
  };

  // Text-To-Speech toggle on specific bot response bubbles
  const toggleSpeech = (msgId, text) => {
    if (speakingMsgId === msgId) {
      synthRef.current.cancel();
      setSpeakingMsgId(null);
      return;
    }
    
    setSpeakingMsgId(msgId);
    speakAloud(text);
    
    // Add dynamic end event listener
    const rootSynth = synthRef.current;
    const checkEndInterval = setInterval(() => {
      if (!rootSynth.speaking) {
        setSpeakingMsgId(null);
        clearInterval(checkEndInterval);
      }
    }, 500);
  };

  // Create new conversation
  const handleNewChat = () => {
    const newId = `chat_${Date.now()}`;
    const newChat = {
      id: newId,
      title: 'New Support Ticket',
      createdAt: new Date().toISOString()
    };

    setConversations([newChat, ...conversations]);
    setActiveChatId(newId);
    setMessagesByChat(prev => ({
      ...prev,
      [newId]: []
    }));
    setShowMobileSidebar(false);
    
    if (synthRef.current) {
      synthRef.current.cancel();
      setSpeakingMsgId(null);
    }
  };

  // Delete conversation
  const handleDeleteChat = (chatId, e) => {
    e.stopPropagation();
    
    const updatedChats = conversations.filter(c => c.id !== chatId);
    setConversations(updatedChats);

    const updatedMsgHistory = { ...messagesByChat };
    delete updatedMsgHistory[chatId];
    setMessagesByChat(updatedMsgHistory);

    if (activeChatId === chatId) {
      if (updatedChats.length > 0) {
        setActiveChatId(updatedChats[0].id);
      } else {
        const fallbackId = `chat_${Date.now()}`;
        setConversations([{ id: fallbackId, title: 'New Support Ticket', createdAt: new Date().toISOString() }]);
        setActiveChatId(fallbackId);
        setMessagesByChat({
          [fallbackId]: []
        });
      }
    }
  };

  // Handle Send Message
  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text || text.trim() === '') return;

    setInputText('');
    const userMsgId = `msg_${Date.now()}`;
    const timestamp = new Date().toISOString();

    const newUserMessage = {
      id: userMsgId,
      sender: 'user',
      text: text,
      timestamp
    };

    setMessagesByChat(prev => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), newUserMessage]
    }));

    const chatIndex = conversations.findIndex(c => c.id === activeChatId);
    if (chatIndex !== -1 && (conversations[chatIndex].title === 'New Support Ticket' || conversations[chatIndex].title === 'New Conversation Thread')) {
      const updatedConversations = [...conversations];
      const words = text.split(' ').slice(0, 3).join(' ');
      updatedConversations[chatIndex].title = words + (text.split(' ').length > 3 ? '...' : '');
      setConversations(updatedConversations);
    }

    setIsThinking(true);

    try {
      const history = (messagesByChat[activeChatId] || [])
        .slice(-6)
        .map(m => ({ sender: m.sender, text: m.text }));

      // Push language parameter to backend for translation
      const response = await api.post('/ai/chat', {
        message: text,
        history,
        language
      });

      const botMessage = {
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: response.data.response,
        timestamp: response.data.createdAt || new Date().toISOString(),
        sources: response.data.sources || []
      };

      setMessagesByChat(prev => {
        const list = [...(prev[activeChatId] || [])];
        const userMsgIndex = list.findIndex(m => m.id === userMsgId);
        if (userMsgIndex !== -1) {
          list[userMsgIndex].sentiment = response.data.sentiment;
        }
        return {
          ...prev,
          [activeChatId]: [...list, botMessage]
        };
      });

      // ----------------------------------------------------
      // HIGH-FIDELITY HANDS-FREE WORKFLOW (AUTO-TTS)
      // ----------------------------------------------------
      if (autoRead) {
        setSpeakingMsgId(botMessage.id);
        speakAloud(botMessage.text);
        
        const rootSynth = synthRef.current;
        const autoCheckEnd = setInterval(() => {
          if (!rootSynth.speaking) {
            setSpeakingMsgId(null);
            clearInterval(autoCheckEnd);
          }
        }, 500);
      }

    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: `err_${Date.now()}`,
        sender: 'bot',
        text: `I apologize, but we encountered a connection issue while communicating with our core server. Please verify your connection status and try again.`,
        timestamp: new Date().toISOString(),
        sources: []
      };

      setMessagesByChat(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), errorMessage]
      }));
    } finally {
      setIsThinking(false);
    }
  };

  const handleSuggestionClick = (questionText) => {
    handleSendMessage(questionText);
  };

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) {
      if (language === 'hi') return 'शुभ प्रभात';
      if (language === 'te') return 'శుభోదయం';
      return 'Good morning';
    }
    if (hours < 18) {
      if (language === 'hi') return 'नमस्कार';
      if (language === 'te') return 'మధ్యాహ్న వందనం';
      return 'Good afternoon';
    }
    if (language === 'hi') return 'शुभ संध्या';
    if (language === 'te') return 'శుభ సాయంత్రం';
    return 'Good evening';
  };

  const renderMessageContent = (text) => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const content = line.trim().substring(2);
        return (
          <li key={lineIdx} className="ml-4 list-disc pl-1 text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
            {parseBoldAndCode(content)}
          </li>
        );
      }
      
      const numberMatch = line.trim().match(/^(\d+)\.\s(.*)/);
      if (numberMatch) {
        return (
          <li key={lineIdx} className="ml-4 list-decimal pl-1 text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
            {parseBoldAndCode(numberMatch[2])}
          </li>
        );
      }

      return (
        <p key={lineIdx} className="leading-relaxed mb-1.5 min-h-[1rem]">
          {parseBoldAndCode(line)}
        </p>
      );
    });
  };

  const parseBoldAndCode = (str) => {
    if (!str) return '';
    const codeParts = str.split('`');
    return codeParts.map((codePart, cIdx) => {
      if (cIdx % 2 === 1) {
        return (
          <code key={cIdx} className="px-1.5 py-0.5 mx-0.5 font-mono text-[11px] bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 rounded-md font-semibold border border-slate-200/50 dark:border-slate-700/30">
            {codePart}
          </code>
        );
      }

      const boldParts = codePart.split('**');
      return boldParts.map((boldPart, bIdx) => {
        if (bIdx % 2 === 1) {
          return (
            <strong key={bIdx} className="font-extrabold text-indigo-600 dark:text-indigo-400">
              {boldPart}
            </strong>
          );
        }
        return boldPart;
      });
    });
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative">
      
      {/* Voice Status Toast Notification Overlay */}
      {voiceNotification && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-55 px-4 py-2.5 bg-slate-900/90 dark:bg-slate-850/95 backdrop-blur-md border border-indigo-500/20 rounded-2xl flex items-center gap-2.5 shadow-xl animate-fade-in">
          <Radio size={14} className="text-pink-500 animate-pulse" />
          <span className="text-[11px] font-bold text-white tracking-wide">{voiceNotification}</span>
        </div>
      )}

      {showMobileSidebar && (
        <div 
          onClick={() => setShowMobileSidebar(false)}
          className="md:hidden fixed inset-0 z-20 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-300"
        />
      )}

      {/* Left Sidebar - Previous Conversations */}
      <aside className={`
        fixed md:relative inset-y-0 left-0 z-30 md:z-10
        w-72 bg-white dark:bg-slate-900 border-r border-slate-200/50 dark:border-slate-800/60
        flex flex-col h-full transform transition-transform duration-300 ease-in-out
        ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare size={14} className="text-indigo-500" />
            Previous Chats
          </h3>
          
          <button
            onClick={handleNewChat}
            className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all active:scale-95 flex items-center gap-1 text-[11px] font-black shadow-md shadow-indigo-500/10 cursor-pointer"
          >
            <Plus size={13} />
            New Chat
          </button>
        </div>

        {/* History Scrollbar list */}
        <div className="flex-grow overflow-y-auto p-3 flex flex-col gap-1.5 select-none">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400 dark:text-slate-600 h-32">
              <MessageSquare size={24} className="mb-2 opacity-30" />
              <p className="text-xs font-semibold">No chats started yet</p>
            </div>
          ) : (
            conversations.map((chat) => {
              const isActive = activeChatId === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    setActiveChatId(chat.id);
                    setShowMobileSidebar(false);
                    if (synthRef.current) {
                      synthRef.current.cancel();
                      setSpeakingMsgId(null);
                    }
                  }}
                  className={`
                    group p-3 rounded-2xl flex items-center justify-between gap-2.5 cursor-pointer transition-all duration-200 border text-left
                    ${isActive 
                      ? 'bg-gradient-to-r from-indigo-500/10 to-indigo-500/2 border-indigo-500/20 text-slate-900 dark:text-white font-bold' 
                      : 'bg-transparent border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 font-semibold'
                    }
                  `}
                >
                  <div className="flex items-center gap-2 truncate text-left">
                    <MessageSquare size={15} className={isActive ? 'text-indigo-500 shrink-0' : 'text-slate-400 shrink-0'} />
                    <span className="text-xs truncate leading-none">{chat.title}</span>
                  </div>
                  
                  <button
                    onClick={(e) => handleDeleteChat(chat.id, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar user footer info card */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0 text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white flex items-center justify-center text-xs font-bold shadow-md capitalize ring-2 ring-indigo-500/20">
              {user.name.charAt(0)}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate">{user.name}</p>
              <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider">Customer Client</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Center Panel - Main Chat Window */}
      <main className="flex-grow flex flex-col h-full relative">
        {/* Chat Window Header */}
        <header className="h-16 border-b border-slate-200/50 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md flex items-center justify-between px-6 shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            {/* Mobile history back button */}
            <button
              onClick={() => setShowMobileSidebar(true)}
              className="md:hidden p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/10">
                <Bot size={18} />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">CareBot Voice Support</h4>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider leading-none">Voice & RAG Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Multilingual Selector Controls in Header */}
          <div className="flex items-center gap-4 select-none">
            {/* Hands-Free Auto-Read Switch */}
            <div className="hidden sm:flex items-center gap-2 border border-slate-200/50 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950 py-1.5 px-3 rounded-2xl">
              <Volume size={13} className={autoRead ? 'text-indigo-500' : 'text-slate-400'} />
              <label htmlFor="autoReadSwitch" className="text-[9px] font-black uppercase text-slate-500 tracking-wider cursor-pointer">
                Auto-Read
              </label>
              <input
                type="checkbox"
                id="autoReadSwitch"
                checked={autoRead}
                onChange={(e) => {
                  setAutoRead(e.target.checked);
                  triggerVoiceFeedback(e.target.checked ? 'Hands-Free Auto-Read Activated' : 'Auto-Read Deactivated');
                }}
                className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded focus:outline-none cursor-pointer"
              />
            </div>

            {/* Language Selector Dropdown */}
            <div className="flex items-center gap-1.5 border border-slate-200/50 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950 py-1 px-2.5 rounded-2xl">
              <Globe size={13} className="text-indigo-500 shrink-0" />
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  triggerVoiceFeedback(`Language shifted to: ${e.target.value.toUpperCase()}`);
                }}
                className="bg-transparent text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="en">English 🇺🇸</option>
                <option value="hi">Hindi (हिंदी) 🇮🇳</option>
                <option value="te">Telugu (తెలుగు) 🇮🇳</option>
              </select>
            </div>
          </div>
        </header>

        {/* Scrollable Conversation Stream */}
        <section className="flex-grow overflow-y-auto p-4 sm:p-6 flex flex-col gap-6 bg-slate-50/50 dark:bg-slate-950/30">
          {activeMessages.length === 0 ? (
            /* Premium Empty State Greeting & Grid */
            <div className="flex-grow flex flex-col items-center justify-center max-w-4xl mx-auto w-full px-4 text-center select-none py-8">
              {/* Animated Bot Ring */}
              <div className="relative mb-4 flex items-center justify-center">
                <div className="absolute inset-0 w-16 h-16 bg-indigo-500/15 rounded-3xl blur-md animate-pulse"></div>
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-lg ring-4 ring-indigo-500/10">
                  <Bot size={28} />
                </div>
              </div>
              
              <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 dark:from-white dark:via-indigo-200 dark:to-white bg-clip-text text-transparent capitalize leading-tight">
                {getGreeting()}, {user.name.split(' ')[0]}!
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1 max-w-md">
                {language === 'hi' ? 'मैं रिफंड, ऑर्डर, शिकायत और मूल्य निर्धारण में आपकी सहायता कर सकता हूँ।' : language === 'te' ? 'నేను బిల్లింగ్, ఆర్డర్ ట్రాకింగ్, ఫిర్యాదుల నమోదు మరియు ప్లాన్ల వివరాలలో సహాయం చేయగలను.' : 'I can answer questions regarding refund policies, shipping status, product pricing, or assist with complaints.'}
              </p>

              {/* Categorized Suggestions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 w-full">
                {categorizedSuggestions.map((group, groupIdx) => (
                  <div key={groupIdx} className="bg-white dark:bg-slate-900/60 p-4 rounded-3xl border border-slate-200/50 dark:border-slate-800/60 flex flex-col text-left shadow-xs">
                    <div className="flex items-center gap-2 mb-2.5">
                      <span className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        {group.icon}
                      </span>
                      <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                        {group.category}
                      </h3>
                    </div>
                    <div className="flex flex-col gap-2">
                      {group.questions.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleSuggestionClick(q.text)}
                          className={`w-full p-2.5 text-xs text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-900 text-left flex items-center justify-between transition-all duration-205 group/item cursor-pointer ${group.bg}`}
                        >
                          <span className="truncate">{q.label}</span>
                          <ChevronRight size={14} className="text-slate-300 dark:text-slate-700 group-hover/item:translate-x-0.5 transition-transform" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Active message logs */
            <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 flex-grow justify-start">
              {activeMessages.map((msg) => {
                const isBot = msg.sender === 'bot';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 sm:gap-4 w-full animate-fade-in ${
                      isBot ? 'self-start text-left' : 'self-end flex-row-reverse text-right'
                    }`}
                  >
                    {/* Avatar Icon */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                      isBot 
                        ? 'bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white ring-2 ring-indigo-500/20' 
                        : 'bg-gradient-to-tr from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-700 text-slate-600 dark:text-slate-200'
                    }`}>
                      {isBot ? <Bot size={15} /> : <User size={15} />}
                    </div>

                    {/* Content Bubble */}
                    <div className="flex flex-col gap-1 max-w-[85%] sm:max-w-[78%]">
                      <div className={`p-4 rounded-3xl shadow-xs text-[13px] border relative group/bubble ${
                        isBot
                          ? 'bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800/60 text-slate-800 dark:text-slate-100 backdrop-blur-md'
                          : 'bg-gradient-to-tr from-indigo-600 to-indigo-500 border-indigo-600/10 text-white shadow-indigo-600/5 font-semibold'
                      }`}>
                        {/* High-Fidelity Text Parser */}
                        {isBot ? (
                          <div className="space-y-1">
                            {renderMessageContent(msg.text)}
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {msg.text}
                          </p>
                        )}

                        {/* Speech synthesis toggle button */}
                        {isBot && (
                          <button
                            onClick={() => toggleSpeech(msg.id, msg.text)}
                            className={`absolute right-3 top-3 p-1 rounded-lg opacity-0 group-hover/bubble:opacity-100 focus:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer shrink-0 ${
                              speakingMsgId === msg.id 
                                ? 'text-indigo-500 bg-slate-50 dark:bg-slate-800 opacity-100 animate-pulse' 
                                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                            }`}
                            title={speakingMsgId === msg.id ? 'Mute Speech' : 'Listen to message'}
                          >
                            {speakingMsgId === msg.id ? <VolumeX size={13} /> : <Volume2 size={13} />}
                          </button>
                        )}
                      </div>

                      {/* Bubble Footer Metadata (Timestamp, sources, sentiment) */}
                      <div className={`flex flex-wrap items-center gap-2 mt-1 text-[10px] text-slate-400 font-semibold px-2 ${
                        isBot ? 'justify-start' : 'justify-end'
                      }`}>
                        <Clock size={10} className="shrink-0" />
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>

                        {/* Sentiment Analysis Tag */}
                        {!isBot && msg.sentiment && (
                          <span className={`px-2 py-0.5 rounded-lg text-[9px] font-extrabold border leading-none ${
                            msg.sentiment.sentiment === 'Positive'
                              ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/30'
                              : msg.sentiment.sentiment === 'Highly Negative'
                              ? 'bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200/30 animate-pulse'
                              : msg.sentiment.sentiment === 'Negative'
                              ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/30'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200/20'
                          }`}>
                            {msg.sentiment.sentiment === 'Positive' ? '😊' : msg.sentiment.sentiment === 'Highly Negative' ? '🚨' : msg.sentiment.sentiment === 'Negative' ? '⚠️' : '😐'}{' '}
                            {msg.sentiment.sentiment} ({Math.round(msg.sentiment.score * 100)}%)
                          </span>
                        )}

                        {/* Sources reference Badge */}
                        {isBot && msg.sources && msg.sources.length > 0 && (
                          <span className="flex items-center gap-1 text-[9px] bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-indigo-400 py-0.5 px-2 rounded-md border border-slate-200/30 dark:border-slate-800/40 font-bold leading-none select-none">
                            <Info size={9} className="shrink-0" />
                            Ref: {msg.sources[0].title}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* AI Thinking Animation Indicator */}
          {isThinking && (
            <div className="max-w-4xl mx-auto w-full">
              <div className="flex gap-3 sm:gap-4 max-w-xs self-start text-left animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Bot size={15} />
                </div>
                <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/60 text-slate-400 flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </section>

        {/* Interaction Panel (Suggested Questions, Text Input) */}
        <footer className="p-4 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-t border-slate-200/50 dark:border-slate-800/60 shrink-0 z-10 flex flex-col gap-3 relative">
          
          {/* Form Message input wrapper */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2.5 max-w-4xl mx-auto w-full relative"
          >
            {/* Input field */}
            <div className="relative flex-grow">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={language === 'hi' ? 'केयरबॉट एआई को संदेश भेजें... (जैसे "मेरा रिफंड कब आएगा?")' : language === 'te' ? 'కేర్ బాట్ AI కి సందేశం పంపండి... (ఉదా. "రీఫండ్ ఎప్పుడు వస్తుంది?")' : "Message CareBot AI... (e.g., 'What is your refund policy?' or 'Track ORD-1001')"}
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200/70 dark:bg-slate-950 dark:border-slate-800 rounded-2xl font-semibold text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-inner"
              />

              {/* Speech recognition trigger button */}
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`absolute inset-y-0 right-3.5 flex items-center justify-center p-1.5 rounded-xl transition-all cursor-pointer ${
                  isListening
                    ? 'text-red-500 bg-red-100 dark:bg-red-500/10 animate-pulse shadow-md border border-red-200/30'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
                title="Voice Input (Speech-to-Text)"
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            </div>

            {/* Send submit button */}
            <button
              type="submit"
              disabled={!inputText || inputText.trim() === '' || isThinking}
              className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 flex items-center justify-center shrink-0 transition-all active:scale-95 disabled:opacity-50 disabled:scale-100 cursor-pointer disabled:cursor-not-allowed"
              title="Send Message"
            >
              <Send size={15} />
            </button>
          </form>

          {/* Helper caption */}
          <p className="text-[10px] text-slate-400 text-center select-none font-semibold">
            {language === 'hi' ? 'केयरबॉट एआई गलतियाँ कर सकता है। महत्वपूर्ण ऑर्डर स्थिति सत्यापित करें।' : language === 'te' ? 'కేర్ బాట్ AI తప్పులు చేయవచ్చు. దయచేసి వివరాలను ధృవీకరించుకోండి.' : 'CareBot AI can make mistakes. Verify critical order statuses or open a support ticket.'}
          </p>
        </footer>
      </main>
    </div>
  );
};

export default AIChat;
