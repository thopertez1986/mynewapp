import React, { useState, useEffect, useRef } from 'react';
import {
    Send,
    Mic,
    Square,
    Bot,
    User,
    AlertTriangle,
    Phone,
    MapPin,
    Clock,
    Wifi,
    WifiOff,
    Volume2,
    VolumeX,
    MessageSquare,
    Heart,
    Shield,
    Droplet,
    Flame,
    CloudRain
} from 'lucide-react';

const EmergencyChat = ({ isOnline, isMuted, emergencyMode, onEmergencyMode }) => {
    const [messages, setMessages] = useState([
        {
            id: 1,
            type: 'ai',
            content: "Hello! I'm your AI Emergency Assistant. I'm here to help you with any emergency situation. How can I assist you today?",
            timestamp: new Date(),
            urgent: false
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [emergencyDetected, setEmergencyDetected] = useState(false);
    const [detectedKeywords, setDetectedKeywords] = useState([]);

    const messagesEndRef = useRef(null);
    const recognitionRef = useRef(null);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Emergency keyword detection
    const emergencyKeywords = [
        // Medical emergencies
        'heart attack', 'chest pain', 'difficulty breathing', 'can\'t breathe', 'stroke', 'unconscious', 'bleeding', 'seizure',
        'broken bone', 'fracture', 'burn', 'poison', 'overdose', 'allergic reaction', 'anaphylaxis',

        // Fire emergencies
        'fire', 'smoke', 'burning', 'flames', 'explosion',

        // Natural disasters
        'earthquake', 'typhoon', 'flood', 'landslide', 'storm', 'tornado',

        // Safety emergencies
        'robbery', 'assault', 'attack', 'danger', 'help', 'emergency', 'urgent',

        // Location keywords
        'where', 'location', 'address', 'nearby', 'closest', 'nearest'
    ];

    const emergencyResponses = {
        'medical': [
            "I understand this is a medical emergency. Please call 118 for ambulance services immediately.",
            "While help is on the way, here's what you can do: [First Aid Instructions]",
            "Try to stay calm and follow the operator's instructions carefully."
        ],
        'fire': [
            "Fire emergency detected! Call 118 for fire department immediately.",
            "Evacuate the area immediately if it's safe to do so.",
            "Stay low to avoid smoke inhalation and cover your mouth with a wet cloth."
        ],
        'police': [
            "Police emergency detected! Call 117 for police assistance immediately.",
            "If you're in immediate danger, find a safe location and lock yourself in if possible.",
            "Try to remain calm and provide clear information to the operator."
        ],
        'natural': [
            "I understand you're dealing with a natural disaster situation.",
            "Please follow local emergency instructions and seek shelter if needed.",
            "Stay tuned to official updates and avoid unnecessary travel."
        ]
    };

    const analyzeMessage = (message) => {
        const lowerMessage = message.toLowerCase();
        const foundKeywords = emergencyKeywords.filter(keyword =>
            lowerMessage.includes(keyword)
        );

        setDetectedKeywords(foundKeywords);

        if (foundKeywords.length > 0) {
            setEmergencyDetected(true);
            return 'emergency';
        }

        return 'normal';
    };

    const getAIResponse = (message, messageType) => {
        const lowerMessage = message.toLowerCase();

        // Location-based responses
        if (lowerMessage.includes('hospital') || lowerMessage.includes('clinic') || lowerMessage.includes('medical')) {
            return "The nearest medical facilities are:\n\n1. Pio Duran District Hospital - 5km away\n2. Albay Provincial Hospital - 25km away\n3. Bicol Medical Center - 28km away\n\nFor immediate medical emergencies, please call 118.";
        }

        if (lowerMessage.includes('police') || lowerMessage.includes('help')) {
            return "For police assistance, please call 117. This number connects you to emergency services including police, fire, and medical assistance.";
        }

        if (lowerMessage.includes('fire') || lowerMessage.includes('burning')) {
            return "For fire emergencies, please call 118 immediately. If it's safe to do so, evacuate the area and avoid smoke inhalation.";
        }

        if (lowerMessage.includes('earthquake') || lowerMessage.includes('typhoon') || lowerMessage.includes('flood')) {
            return "For natural disaster information and assistance, please call 117. Stay tuned to local news and follow official evacuation orders if issued.";
        }

        if (lowerMessage.includes('first aid') || lowerMessage.includes('cpr') || lowerMessage.includes('bandage')) {
            return "I can provide basic first aid information. However, for serious injuries, please call 118 for medical assistance immediately.";
        }

        if (lowerMessage.includes('location') || lowerMessage.includes('where')) {
            return "I'm unable to access your exact location. For emergency services, please provide your address or nearest landmark when calling 911 or 118.";
        }

        // Default responses
        if (messageType === 'emergency') {
            return "I understand this is an emergency situation. Please call the appropriate emergency number:\n\n• Medical Emergency: 118\n• Police/Fire: 911\n\nI'm here to provide information and support while you wait for help to arrive.";
        }

        return "I'm here to help with emergency information and support. If you're experiencing an emergency, please call:\n\n• Medical: 118\n• Police/Fire: 911\n\nHow else can I assist you?";
    };

    const sendMessage = async () => {
        if (!inputMessage.trim() || isTyping) return;

        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: inputMessage,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsTyping(true);

        // Analyze for emergency keywords
        const messageType = analyzeMessage(inputMessage);

        // Simulate AI response delay
        setTimeout(() => {
            const responseText = getAIResponse(inputMessage, messageType);

            const aiMessage = {
                id: Date.now() + 1,
                type: 'ai',
                content: responseText,
                timestamp: new Date(),
                urgent: messageType === 'emergency'
            };

            setMessages(prev => [...prev, aiMessage]);
            setIsTyping(false);
            scrollToBottom();
        }, 1500);
    };

    const startVoiceRecognition = () => {
        if (!('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window)) {
            alert('Speech recognition is not supported in this browser.');
            return;
        }

        setIsListening(true);
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();

        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInputMessage(transcript);
            sendMessage();
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current.start();
    };

    const stopVoiceRecognition = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const EmergencyAlert = () => (
        <div className="bg-red-500/20 border border-red-400/50 rounded-xl p-3 mb-4">
            <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-400 animate-pulse" />
                <div>
                    <div className="text-red-400 font-bold">Emergency Detected</div>
                    <div className="text-red-300 text-sm">
                        Keywords found: {detectedKeywords.join(', ')}
                    </div>
                </div>
                <button
                    onClick={() => window.open('tel:117')}
                    className="ml-auto bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
                >
                    <Phone className="w-4 h-4" />
                    Call 117
                </button>
            </div>
        </div>
    );

    const QuickActions = () => (
        <div className="grid grid-cols-2 gap-2 mb-4">
            {[
                { label: 'Call Ambulance', number: '118', icon: Heart, color: 'bg-red-500' },
                { label: 'Call Police', number: '117', icon: Shield, color: 'bg-blue-500' },
                { label: 'Fire Department', number: '118', icon: Flame, color: 'bg-orange-500' },
                { label: 'Disaster Hotline', number: '117', icon: CloudRain, color: 'bg-green-500' }
            ].map((action) => {
                const Icon = action.icon;
                return (
                    <button
                        key={action.label}
                        onClick={() => window.open(`tel:${action.number}`)}
                        className={`${action.color} text-white p-3 rounded-lg flex items-center gap-2 hover:scale-105 transition-transform`}
                    >
                        <Icon className="w-5 h-5" />
                        <span className="text-sm font-medium">{action.label}</span>
                    </button>
                );
            })}
        </div>
    );

    return (
        <div className="flex flex-col h-full">
            {/* Chat Header */}
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/20">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}>
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <div className="text-white font-semibold">AI Emergency Assistant</div>
                        <div className="text-white/60 text-sm">
                            {isOnline ? 'Online - AI Ready' : 'Offline - Limited Functionality'}
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => onEmergencyMode(!emergencyMode)}
                        className={`px-3 py-2 rounded-lg font-medium ${emergencyMode ? 'bg-red-500 text-white' : 'bg-white/20 text-white'
                            }`}
                    >
                        {emergencyMode ? 'Exit Emergency Mode' : 'Emergency Mode'}
                    </button>
                </div>
            </div>

            {/* Emergency Alert */}
            {emergencyDetected && <EmergencyAlert />}

            {/* Quick Actions */}
            <QuickActions />

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {messages.map((message) => {
                    const Icon = message.type === 'user' ? User : Bot;
                    const isAI = message.type === 'ai';

                    return (
                        <div key={message.id} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
                            <div className={`flex items-start gap-2 max-w-xs lg:max-w-md ${isAI ? 'flex-row' : 'flex-row-reverse'
                                }`}>
                                <div className={`p-2 rounded-full ${isAI ? 'bg-blue-500/20' : 'bg-green-500/20'
                                    }`}>
                                    <Icon className={`w-5 h-5 ${isAI ? 'text-blue-400' : 'text-green-400'
                                        }`} />
                                </div>
                                <div className={`px-3 py-2 rounded-2xl ${isAI
                                        ? 'bg-white/10 text-white'
                                        : 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                                    } ${message.urgent ? 'ring-2 ring-red-400' : ''}`}>
                                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                        {message.content}
                                    </div>
                                    <div className="text-xs text-white/60 mt-1 flex items-center gap-2">
                                        <Clock className="w-3 h-3" />
                                        {message.timestamp.toLocaleTimeString()}
                                        {message.urgent && (
                                            <span className="px-1 py-0.5 bg-red-500/20 text-red-400 rounded text-xs">
                                                URGENT
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {isTyping && (
                    <div className="flex justify-start">
                        <div className="flex items-start gap-2 max-w-xs lg:max-w-md">
                            <div className="p-2 rounded-full bg-blue-500/20">
                                <Bot className="w-5 h-5 text-blue-400" />
                            </div>
                            <div className="px-3 py-2 bg-white/10 rounded-2xl">
                                <div className="flex gap-1">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-white/20 pt-3">
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={isOnline ? "Type your message..." : "Offline mode - limited responses available"}
                            disabled={!isOnline}
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
                        />
                        {emergencyDetected && (
                            <div className="absolute -top-1 -right-1">
                                <AlertTriangle className="w-6 h-6 text-red-400 animate-pulse" />
                            </div>
                        )}
                    </div>

                    <button
                        onClick={isListening ? stopVoiceRecognition : startVoiceRecognition}
                        className={`p-3 rounded-xl transition-all ${isListening
                                ? 'bg-red-500 text-white animate-pulse'
                                : 'bg-white/20 text-white hover:bg-white/30'
                            }`}
                        disabled={!isOnline}
                    >
                        {isListening ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>

                    <button
                        onClick={sendMessage}
                        disabled={!inputMessage.trim() || isTyping || !isOnline}
                        className="p-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>

                {/* Status Indicators */}
                <div className="flex items-center justify-between mt-2 text-xs text-white/60">
                    <div className="flex items-center gap-2">
                        {isOnline ? (
                            <Wifi className="w-4 h-4 text-green-400" />
                        ) : (
                            <WifiOff className="w-4 h-4 text-red-400" />
                        )}
                        <span>{isOnline ? 'Connected to AI' : 'Offline Mode'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {isMuted ? (
                            <VolumeX className="w-4 h-4" />
                        ) : (
                            <Volume2 className="w-4 h-4" />
                        )}
                        <span>Voice {isMuted ? 'Muted' : 'Enabled'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmergencyChat;