
import React, { useState, useEffect, useCallback, useRef } from 'react';
import SpectrumChart from './components/SpectrumChart';
import Toggle from './components/Toggle';
import ChatBot from './components/ChatBot';
import HistoryPanel from './components/HistoryPanel';
import { MOCK_NOTIFICATIONS, MOCK_SPECTRUM_DATA } from './constants';
import { NetworkStatus, SpectrumDataPoint, GroundingLink, Notification } from './types';
import { getFastAgriInsights, getPestTrends, getNearbyResources, generateAnomalyAlerts } from './services/geminiService';

const Tooltip: React.FC<{ children: React.ReactNode; text: string }> = ({ children, text }) => {
  const [show, setShow] = useState(false);

  return (
    <div 
      className="relative flex flex-col group"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={() => setShow(!show)}
    >
      {children}
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-52 p-3 bg-[#0d1117] border border-emerald-500/40 rounded-xl shadow-2xl z-[150] pointer-events-none animate-in fade-in zoom-in duration-200">
          <div className="relative">
            <p className="text-[10px] text-gray-200 leading-relaxed font-medium">
              <i className="fa-solid fa-sparkles text-emerald-400 mr-1.5"></i>
              {text}
            </p>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-[#0d1117]"></div>
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'realtime' | 'history'>('realtime');
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    active: true,
    online: 147,
    offline: 3
  });
  const [aiInsight, setAiInsight] = useState<string>("Analyzing local conditions...");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const [groundingLinks, setGroundingLinks] = useState<GroundingLink[]>([]);
  const [loadingGrounding, setLoadingGrounding] = useState<'search' | 'maps' | null>(null);
  const [dynamicNotifications, setDynamicNotifications] = useState<Notification[]>([]);

  const [spectrumData, setSpectrumData] = useState<SpectrumDataPoint[]>(MOCK_SPECTRUM_DATA);
  const [envMetrics, setEnvMetrics] = useState({
    windSpeed: 12.4,
    humidity: 78,
    yieldForecast: "+18%"
  });

  const metricsRef = useRef(envMetrics);
  const spectrumRef = useRef(spectrumData);
  const networkRef = useRef(networkStatus);

  useEffect(() => { metricsRef.current = envMetrics; }, [envMetrics]);
  useEffect(() => { spectrumRef.current = spectrumData; }, [spectrumData]);
  useEffect(() => { networkRef.current = networkStatus; }, [networkStatus]);

  const generateRealTimeData = useCallback(() => {
    setSpectrumData(prev => prev.map(point => ({
      ...point,
      amplitude: Math.max(5, Math.min(60, point.amplitude + (Math.random() * 8 - 4)))
    })));
    setEnvMetrics(prev => ({
      ...prev,
      windSpeed: parseFloat((prev.windSpeed + (Math.random() * 1.4 - 0.7)).toFixed(1)),
      humidity: Math.max(30, Math.min(95, Math.round(prev.humidity + (Math.random() * 2 - 1))))
    }));
  }, []);

  const fetchFastInsight = useCallback(async () => {
    setLoadingInsight(true);
    const insight = await getFastAgriInsights({ ...envMetrics, networkStatus });
    setAiInsight(insight);
    setLoadingInsight(false);
  }, [envMetrics, networkStatus]);

  const checkAnomalies = useCallback(async () => {
    const metricsForAlert = {
      ...metricsRef.current,
      networkStatus: networkRef.current
    };
    
    const alertResult = await generateAnomalyAlerts(metricsForAlert, spectrumRef.current);
    if (alertResult && alertResult.hasAnomaly) {
      const newNotif: Notification = {
        id: `ai-${Date.now()}`,
        icon: alertResult.severity === 'critical' ? 'fa-triangle-exclamation text-red-500' : 'fa-circle-exclamation text-amber-500',
        title: `AI ALERT: ${alertResult.title}`,
        message: alertResult.message,
        timestamp: 'Just now'
      };
      setDynamicNotifications(prev => [newNotif, ...prev].slice(0, 5));
    }
  }, []);

  const handlePestSearch = async () => {
    setLoadingGrounding('search');
    try {
      const res = await getPestTrends();
      setAiInsight(res.text);
      setGroundingLinks(res.links);
    } catch (err) {
      setAiInsight("Search grounding failed. Checking offline database...");
    } finally {
      setLoadingGrounding(null);
    }
  };

  const handleNearbyResources = async () => {
    setLoadingGrounding('maps');
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const res = await getNearbyResources(pos.coords.latitude, pos.coords.longitude);
        setAiInsight(res.text);
        setGroundingLinks(res.links);
        setLoadingGrounding(null);
      }, () => {
        setAiInsight("Location access denied. Please enable GPS for Maps grounding.");
        setLoadingGrounding(null);
      });
    } catch (err) {
      setLoadingGrounding(null);
    }
  };

  useEffect(() => {
    fetchFastInsight();
    const dataIntervalId = setInterval(generateRealTimeData, 5000);
    const anomalyIntervalId = setInterval(checkAnomalies, 25000);
    
    return () => {
      clearInterval(dataIntervalId);
      clearInterval(anomalyIntervalId);
    };
  }, []);

  const allNotifications = [...dynamicNotifications, ...MOCK_NOTIFICATIONS];

  return (
    <div className="min-h-screen max-w-md mx-auto flex flex-col p-4 space-y-4 pb-28 overflow-x-hidden relative bg-[#0a0e14]">
      <header className="flex justify-between items-start mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700 shadow-inner">
            <i className="fa-solid fa-graduation-cap text-emerald-500"></i>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-medium leading-none">IIS Cell,</span>
            <span className="text-[10px] text-gray-400 font-medium">Gauhati University</span>
          </div>
        </div>
        <div className="text-right">
          <h1 className="text-lg font-bold tracking-tight text-white">GUenARK</h1>
          <p className="text-[10px] text-cyan-400 font-semibold tracking-widest uppercase">Intelligence Layer 2.5</p>
        </div>
      </header>

      {activeTab === 'realtime' ? (
        <>
          {/* Acoustic Spectrum Card */}
          <section className="bg-[#161b22] rounded-3xl p-5 border border-gray-800/50 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="flex justify-between items-center mb-1 relative z-10">
              <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Acoustic Analysis</h2>
              <div className="flex items-center space-x-1.5 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                 <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                 <span className="text-[8px] font-bold text-red-400 uppercase">Live Stream</span>
              </div>
            </div>
            <SpectrumChart data={spectrumData} />
          </section>

          {/* AI Insight Box */}
          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-4 flex flex-col gap-3 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent"></div>
            <div className="flex items-start gap-3 relative z-10">
              <div className="bg-emerald-500 p-2.5 rounded-xl text-white text-xs shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                <i className="fa-solid fa-bolt-lightning"></i>
              </div>
              <div className="flex-1">
                <h4 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                  Gemini Flash Lite <span className="text-gray-600 font-normal">| Edge Status</span>
                </h4>
                <p className={`text-xs text-gray-200 italic leading-relaxed transition-opacity duration-300 ${loadingInsight ? 'opacity-50' : 'opacity-100'}`}>
                  "{aiInsight}"
                </p>
                {groundingLinks.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 animate-in slide-in-from-bottom-2 duration-300">
                    {groundingLinks.map((link, i) => (
                      <a key={i} href={link.uri} target="_blank" rel="noopener noreferrer" className="text-[9px] text-cyan-400 bg-cyan-950/30 px-2 py-1 rounded-lg border border-cyan-500/20 hover:bg-cyan-500/10 transition-colors">
                        <i className="fa-solid fa-up-right-from-square mr-1"></i> {link.title.substring(0, 18)}...
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button 
                onClick={handlePestSearch}
                disabled={!!loadingGrounding}
                className="flex items-center justify-center gap-2 bg-gray-800/50 border border-gray-700 rounded-xl py-2.5 text-[10px] font-bold text-gray-300 hover:bg-gray-700 hover:text-white transition-all disabled:opacity-50"
              >
                <i className={`fa-solid fa-magnifying-glass-chart ${loadingGrounding === 'search' ? 'animate-spin' : ''}`}></i>
                Global Pest Search
              </button>
              <button 
                onClick={handleNearbyResources}
                disabled={!!loadingGrounding}
                className="flex items-center justify-center gap-2 bg-gray-800/50 border border-gray-700 rounded-xl py-2.5 text-[10px] font-bold text-gray-300 hover:bg-gray-700 hover:text-white transition-all disabled:opacity-50"
              >
                <i className={`fa-solid fa-map-location-dot ${loadingGrounding === 'maps' ? 'animate-spin' : ''}`}></i>
                Find Resources
              </button>
            </div>
          </div>

          {/* Environmental Metrics Grid with Tooltips */}
          <div className="grid grid-cols-3 gap-3">
            <Tooltip text="Air speed at canopy level. Optimal: 5-15 km/h for pollination. High winds cause structural crop damage.">
              <div className="bg-[#161b22] rounded-2xl p-3 border border-gray-800/50 flex flex-col h-full cursor-help hover:border-emerald-500/30 transition-all active:scale-95">
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tighter flex items-center gap-1">
                  Wind Speed <i className="fa-solid fa-circle-info text-[7px] text-gray-700"></i>
                </span>
                <span className="text-sm font-bold text-white tabular-nums">{envMetrics.windSpeed} <span className="text-[10px] font-normal text-gray-600">km/h</span></span>
              </div>
            </Tooltip>
            
            <Tooltip text="Relative air moisture. Optimal: 60-80%. Low levels stress plants; high levels (>85%) trigger fungal growth.">
              <div className="bg-[#161b22] rounded-2xl p-3 border border-gray-800/50 flex flex-col h-full cursor-help hover:border-emerald-500/30 transition-all active:scale-95">
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tighter flex items-center gap-1">
                  Humidity <i className="fa-solid fa-circle-info text-[7px] text-gray-700"></i>
                </span>
                <span className="text-sm font-bold text-white tabular-nums">{envMetrics.humidity}<span className="text-[10px] font-normal text-gray-600">%</span></span>
              </div>
            </Tooltip>

            <Tooltip text="AI-predicted yield delta based on bio-acoustic health markers and environmental synergy patterns.">
              <div className="bg-[#161b22] rounded-2xl p-3 border border-gray-800/50 flex flex-col h-full cursor-help hover:border-emerald-500/30 transition-all active:scale-95">
                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tighter flex items-center gap-1">
                  Yield Forecast <i className="fa-solid fa-circle-info text-[7px] text-gray-700"></i>
                </span>
                <span className="text-sm font-bold text-emerald-400">{envMetrics.yieldForecast}</span>
              </div>
            </Tooltip>
          </div>

          {/* Network Health */}
          <div className="bg-[#161b22] rounded-3xl p-4 border border-gray-800/50 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                <i className={`fa-solid fa-tower-broadcast ${networkStatus.active ? 'text-cyan-500' : 'text-gray-600'}`}></i>
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-200">Wind-Harp Network</h4>
                <p className="text-[10px] text-gray-500">{networkStatus.online} Nodes Active • 12ms Ping</p>
              </div>
            </div>
            <Toggle enabled={networkStatus.active} onChange={(val) => setNetworkStatus({...networkStatus, active: val})} />
          </div>

          {/* Intelligence Feed */}
          <div className="space-y-2">
            <h3 className="text-[10px] font-bold text-gray-600 uppercase tracking-widest pl-1 flex items-center gap-2">
              Intelligence Feed
              {dynamicNotifications.length > 0 && <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>}
            </h3>
            <div className="space-y-2">
              {allNotifications.map(notif => (
                <div key={notif.id} className={`flex items-center rounded-2xl p-3 border border-gray-800/30 transition-all animate-in slide-in-from-right-4 duration-300 ${notif.id.toString().startsWith('ai-') ? 'bg-emerald-500/5 border-emerald-500/20 shadow-md' : 'bg-[#161b22]/40'}`}>
                  <div className="w-8 h-8 rounded-lg bg-gray-800/80 flex items-center justify-center mr-3 shrink-0">
                    <i className={`fa-solid ${notif.icon} text-xs`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className={`text-[10px] font-bold truncate ${notif.id.toString().startsWith('ai-') ? 'text-emerald-400' : 'text-gray-300'}`}>{notif.title}</h5>
                    <p className="text-[9px] text-gray-500 truncate leading-tight">{notif.message}</p>
                  </div>
                  <span className="text-[8px] text-gray-600 font-medium ml-2 whitespace-nowrap">{notif.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <HistoryPanel />
      )}

      {/* Chat FAB */}
      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-24 right-6 w-14 h-14 bg-emerald-500 rounded-full shadow-[0_8px_25px_#10b98166] flex items-center justify-center text-white z-[90] hover:scale-110 active:scale-95 transition-all group"
      >
        <i className="fa-solid fa-message-dots text-xl group-hover:rotate-12 transition-transform"></i>
      </button>

      {/* Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[340px] h-16 bg-gray-900/90 backdrop-blur-xl border border-white/5 rounded-full shadow-2xl flex items-center justify-around px-4 z-[80]">
        <button 
          onClick={() => setActiveTab('realtime')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'realtime' ? 'text-emerald-500 scale-110' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <i className="fa-solid fa-grid-2 text-xl"></i>
          <span className="text-[8px] font-bold uppercase tracking-tighter">Field</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'history' ? 'text-emerald-500 scale-110' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <i className="fa-solid fa-clock-rotate-left text-xl"></i>
          <span className="text-[8px] font-bold uppercase tracking-tighter">History</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-500 hover:text-gray-300 transition-colors">
          <i className="fa-solid fa-microchip-ai text-xl"></i>
          <span className="text-[8px] font-bold uppercase tracking-tighter">Nodes</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-500 hover:text-gray-300 transition-colors">
          <i className="fa-solid fa-sliders text-xl"></i>
          <span className="text-[8px] font-bold uppercase tracking-tighter">Config</span>
        </button>
      </nav>

      {/* Chat Interface */}
      <ChatBot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default App;
