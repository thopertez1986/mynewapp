import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Bot,
    MessageSquare,
    Wifi,
    WifiOff,
    AlertTriangle,
    Phone,
    MapPin,
    Shield,
    Heart,
    Clock,
    Search,
    Send,
    Mic,
    Square,
    X,
    Volume2,
    VolumeX,
    Eye,
    EyeOff,
    CheckSquare,
    Accessibility
} from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import EmergencyFAQ from '../components/emergency/EmergencyFAQ';
import EmergencyContacts from '../components/emergency/EmergencyContacts';
import EmergencyChat from '../components/emergency/EmergencyChat';
import EmergencyAccessibility from '../components/emergency/EmergencyAccessibility';

const AIEmergencyAssistant = () => {
    const navigate = useNavigate();
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [currentView, setCurrentView] = useState('chat'); // 'chat', 'faq', 'contacts'
    const [isListening, setIsListening] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [emergencyMode, setEmergencyMode] = useState(false);

    const chatContainerRef = useRef(null);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    useEffect(() => {
        if (emergencyMode) {
            document.body.style.overflow = 'hidden';
            document.body.style.backgroundColor = '#1f2937';
        } else {
            document.body.style.overflow = 'unset';
            document.body.style.backgroundColor = '';
        }
    }, [emergencyMode]);

    const emergencyHotline = {
        police: '117',
        fire: '118',
        ambulance: '118',
        disaster: '117',
        general: '117'
    };

    const emergencyActions = [
        {
            title: 'Call Emergency Services',
            description: 'Connect to police, fire, or medical services',
            icon: Phone,
            action: () => window.open(`tel:${emergencyHotline.general}`),
            color: 'bg-red-600'
        },
        {
            title: 'Find Nearest Hospital',
            description: 'Get directions to the closest medical facility',
            icon: MapPin,
            action: () => {
                const location = 'hospital near me';
                window.open(`https://maps.google.com/?q=${encodeURIComponent(location)}`);
            },
            color: 'bg-blue-600'
        },
        {
            title: 'Emergency Checklist',
            description: 'Quick reference for emergency procedures',
            icon: CheckSquare,
            action: () => setCurrentView('faq'),
            color: 'bg-green-600'
        }
    ];

    const EmergencyIcon = () => (
        <div className="animate-pulse">
            <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
    );

    return (
        <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 ${emergencyMode ? 'emergency-active' : ''}`}>
            {/* Emergency Mode Overlay */}
            {emergencyMode && (
                <div className="fixed inset-0 bg-red-900/20 backdrop-blur-sm z-50 pointer-events-none">
                    <div className="absolute top-4 left-4 right-4 text-center">
                        <div className="bg-red-600 text-white px-4 py-2 rounded-full font-bold animate-pulse">
                            EMERGENCY MODE ACTIVE
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <Header
                title="AI Emergency Assistant"
                subtitle={isOnline ? "Online - AI Ready" : "Offline - FAQ Available"}
                showBack={true}
                icon={Bot}
            />

            {/* Main Content */}
            <main className="pt-20 pb-24 px-4 max-w-md mx-auto">
                {/* Connection Status */}
                <div className="mb-4 flex items-center justify-between bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
                    <div className="flex items-center gap-2">
                        {isOnline ? (
                            <Wifi className="w-5 h-5 text-green-400" />
                        ) : (
                            <WifiOff className="w-5 h-5 text-red-400" />
                        )}
                        <span className="text-white font-medium">
                            {isOnline ? 'Online' : 'Offline'}
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsMuted(!isMuted)}
                            className={`p-2 rounded-full ${isMuted ? 'bg-gray-600' : 'bg-blue-600'} text-white`}
                        >
                            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                        <button
                            onClick={() => setIsFullscreen(!isFullscreen)}
                            className="p-2 bg-gray-600 text-white rounded-full"
                        >
                            {isFullscreen ? <X className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {/* Emergency Actions */}
                <div className="mb-6">
                    <h2 className="text-white font-bold mb-3 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-yellow-400" />
                        Quick Actions
                    </h2>
                    <div className="grid grid-cols-1 gap-3">
                        {emergencyActions.map((action, index) => (
                            <button
                                key={index}
                                onClick={action.action}
                                className={`${action.color} text-white p-3 rounded-xl shadow-lg hover:scale-105 transition-transform flex items-center gap-3`}
                            >
                                <action.icon className="w-6 h-6" />
                                <div className="text-left">
                                    <div className="font-bold">{action.title}</div>
                                    <div className="text-sm opacity-90">{action.description}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Emergency Mode Toggle */}
                <div className="mb-6">
                    <button
                        onClick={() => setEmergencyMode(!emergencyMode)}
                        className={`w-full py-3 px-4 rounded-xl font-bold transition-all ${emergencyMode
                            ? 'bg-red-600 text-white shadow-red-500/50'
                            : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg'
                            }`}
                    >
                        {emergencyMode ? (
                            <div className="flex items-center justify-center gap-2">
                                <Square className="w-5 h-5" />
                                Exit Emergency Mode
                            </div>
                        ) : (
                            <div className="flex items-center justify-center gap-2">
                                <AlertTriangle className="w-5 h-5" />
                                Activate Emergency Mode
                            </div>
                        )}
                    </button>
                </div>

                {/* View Toggle */}
                <div className="mb-4 flex bg-white/10 rounded-xl p-1 border border-white/20">
                    {[
                        { key: 'chat', label: 'AI Chat', icon: MessageSquare },
                        { key: 'faq', label: 'FAQ', icon: Search },
                        { key: 'contacts', label: 'Contacts', icon: Phone },
                        { key: 'accessibility', label: 'Accessibility', icon: Accessibility }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setCurrentView(tab.key)}
                                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${currentView === tab.key
                                    ? 'bg-white text-slate-900 shadow-md'
                                    : 'text-white/80 hover:text-white'
                                    }`}
                            >
                                <Icon className="w-4 h-4 mx-auto mb-1" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Content Area */}
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 min-h-96">
                    {currentView === 'chat' && (
                        <EmergencyChat
                            isOnline={isOnline}
                            isMuted={isMuted}
                            emergencyMode={emergencyMode}
                            onEmergencyMode={setEmergencyMode}
                        />
                    )}

                    {currentView === 'faq' && (
                        <EmergencyFAQ
                            isOnline={isOnline}
                            emergencyMode={emergencyMode}
                        />
                    )}

                    {currentView === 'contacts' && (
                        <EmergencyContacts
                            emergencyHotline={emergencyHotline}
                            emergencyMode={emergencyMode}
                        />
                    )}

                    {currentView === 'accessibility' && (
                        <EmergencyAccessibility
                            emergencyMode={emergencyMode}
                            isMuted={isMuted}
                            onToggleMute={() => setIsMuted(!isMuted)}
                        />
                    )}
                </div>
            </main>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
};

export default AIEmergencyAssistant;