import './fonts.css';
import './polish.css';
import { useEffect } from 'react';
import { ToastProvider } from './components/ui/toast';
import { useAuth } from './contexts/AuthContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { ProfileMenu } from './components/auth/ProfileMenu';
import { RifleManager } from './components/RifleManager';
import { LoadDevelopment } from './components/LoadDevelopment';
import { RangeSessionLogger } from './components/RangeSession';
import { ReloadingGear } from './components/ReloadingGear';
import { Accessories } from './components/Accessories';
import { GlassManager } from './components/GlassManager';
import { Settings } from './components/Settings';
import { MatchCalendar } from './components/MatchCalendar';
import { LoadAnalysis } from './components/LoadAnalysis';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useRifles, useLoads, useGear, useAccessories, useGlass, useSessions, useMatches, useAmmo } from './hooks/useSupabaseData';
import { UserSettings } from './types';
import {
  Target, Package, Calendar, Settings as SettingsIcon, Shield, Search,
  BarChart3, Menu, X, Crosshair, Wrench, Gauge, MessageSquare, ListChecks,
  Layers, FlaskConical, BookOpen, ChevronRight, Timer, StickyNote, Home,
} from 'lucide-react';
import { Button } from './components/ui/button';
import { useState } from 'react';
import { AppTour } from './components/AppTour';
import { FeedbackModal } from './components/FeedbackModal';
import { Dope } from './components/Dope';
import { CleaningLog } from './components/CleaningLog';
import { TorqueLog } from './components/TorqueLog';
import { AmmoInventory, AmmoItem } from './components/AmmoInventory';
import { DrillCenter } from './components/DrillCenter';
import { Notebook } from './components/Notebook';
import { Welcome } from './components/Welcome';
import { BrassLabeler } from './components/BrassLabeler';
import { Checklists } from './components/Checklists';

function applyTheme(_theme: string, _accent: string, _darkMode: boolean) {
  document.body.style.backgroundColor = '#0a0a0a';
  document.body.style.color = '#C9A84C';
}

// ── Inner app — only renders when user is confirmed logged in ─────────────────
function AppInner() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tourOpen, setTourOpen]       = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { profile } = useAuth();

  // Always start on the front page (Welcome) after login or when opening the site
  const [activeTab, setActiveTab] = useState<string>('');
  const [settings, setSettings]   = useLocalStorage<UserSettings>('precision-settings', {
    theme: 'slate', userName: 'Shooter', userAvatar: null,
    userProfilePicture: null, email: '', password: '', shootingClass: '', memberships: [],
  });

  const [rifles,      setRifles]      = useRifles();
  const [loads,       setLoads]       = useLoads();
  const [gear,        setGear]        = useGear();
  const [accessories, setAccessories] = useAccessories();
  const [glass,       setGlass]       = useGlass();
  const [sessions,    setSessions]    = useSessions();
  const [matches,     setMatches]     = useMatches();
  const [ammo,        setAmmo]        = useAmmo();

  useEffect(() => { window.scrollTo(0, 0); }, [activeTab]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSidebarOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  useEffect(() => {
    if (profile) applyTheme(profile.theme || 'slate', profile.accent || 'amber', profile.dark_mode ?? true);
  }, [profile]);

  const handleThemeChange = (theme: string, accent: string, darkMode: boolean) => {
    applyTheme(theme, accent, darkMode);
  };

  const navGroups = [
    { label: 'Equipment', items: [
      { id: 'rifles',      label: 'Rifles',          icon: Target      },
      { id: 'glass',       label: 'Optics',          icon: Search      },
      { id: 'accessories', label: 'Accessories',     icon: Shield      },
      { id: 'gear',        label: 'Reloading Gear',  icon: Layers      },
      { id: 'ammo',        label: 'Ammo Inventory',  icon: Package     },
      { id: 'torque',      label: 'Torque Specs',    icon: Gauge       },
    ]},
    { label: 'Shooting', items: [
      { id: 'dope',     label: 'DOPE',           icon: Crosshair  },
      { id: 'range',    label: 'Range Session',  icon: Target     },
      { id: 'calendar', label: 'Match Calendar', icon: Calendar   },
      { id: 'drills',    label: 'Drill Center',   icon: Timer      },
    ]},
    { label: 'Load Development', items: [
      { id: 'loads',         label: 'Load Recipes',  icon: FlaskConical },
      { id: 'analysis',      label: 'Load Analysis', icon: BarChart3    },
      { id: 'brass-labeler', label: 'Brass Labeler', icon: BookOpen     },
    ]},
    { label: 'Maintenance', items: [
      { id: 'cleaning',   label: 'Cleaning Log', icon: Wrench      },
      { id: 'checklists', label: 'Checklists',   icon: ListChecks  },
      { id: 'notebook',   label: 'Notebook',     icon: StickyNote  },
    ]},
    { label: 'System', items: [
      { id: 'settings', label: 'Data Management',  icon: SettingsIcon  },
      { id: 'feedback', label: 'Submit Feedback',  icon: MessageSquare },
    ]},
  ];

  const allItems = navGroups.flatMap(g => g.items);
  const activeLabel = allItems.find(i => i.id === activeTab)?.label ?? '';
  const activeGroup = navGroups.find(g => g.items.some(i => i.id === activeTab))?.label ?? '';

  return (
    <div className="min-h-screen text-slate-100 font-sans">
      {tourOpen    && <AppTour onClose={() => setTourOpen(false)} setActiveTab={setActiveTab} />}
      {feedbackOpen && <FeedbackModal onClose={() => setFeedbackOpen(false)} />}

      {/* Sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Slide-in sidebar ───────────────────────────────────────────────── */}
      <aside
        className={`fixed top-0 left-0 h-full z-50 w-72 flex flex-col border-r border-white/[0.06] transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ backgroundColor: '#0d0d0d' }}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/[0.06] flex-shrink-0">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-500">Navigation</span>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="text-slate-600 hover:text-slate-200 transition-colors p-1.5 rounded-md hover:bg-white/[0.06]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav groups */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-7">
          <button
            onClick={() => { setActiveTab(''); setSidebarOpen(false); }}
            className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all text-left ${
              activeTab === '' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.04]'
            }`}
          >
            {activeTab === '' && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-amber-500" />}
            <Home className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="text-[13px] font-medium">Home</span>
          </button>
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="text-[9px] font-bold tracking-[0.2em] uppercase text-amber-600/70 px-3 mb-1.5">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (item.id === 'feedback') { setFeedbackOpen(true); setSidebarOpen(false); }
                        else { setActiveTab(item.id); setSidebarOpen(false); }
                      }}
                      className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all text-left group ${
                        isActive
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.04]'
                      }`}
                    >
                      {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-amber-500" />}
                      <Icon className={`h-3.5 w-3.5 flex-shrink-0 transition-colors ${isActive ? 'text-amber-400' : 'text-slate-600 group-hover:text-slate-400'}`} />
                      <span className={`text-[13px] font-medium ${isActive ? '' : ''}`}>{item.label}</span>
                      {isActive && <ChevronRight className="ml-auto h-3 w-3 text-amber-500/60" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="px-5 py-4 border-t border-white/[0.06]">
          <p className="text-[9px] tracking-widest uppercase text-slate-700" style={{ fontFamily: 'Oswald, sans-serif' }}>
            NODE · product_by_process
          </p>
        </div>
      </aside>

      {/* ── Top header bar ─────────────────────────────────────────────────── */}
      <header
        className="border-b border-white/[0.06] sticky top-0 z-30 backdrop-blur-md"
        style={{ backgroundColor: 'rgba(10,10,10,0.92)' }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">

            {/* Left: hamburger + wordmark */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="text-slate-500 hover:text-slate-200 transition-colors p-1.5 rounded-md hover:bg-white/[0.06]"
              >
                <Menu className="h-4 w-4" />
              </button>

              {/* Wordmark — compact on mobile */}
              <div className="flex items-center gap-px cursor-pointer" role="button" onClick={() => setActiveTab('')} title="Home">
                {'NODE'.split('').map((letter, i) => (
                  <span key={i} style={{ color: '#f59e0b' }} className="text-sm font-black tracking-[0.15em]">{letter}</span>
                ))}
                <span className="hidden sm:block text-slate-600 text-sm font-light tracking-[0.12em] ml-2.5">
                  
                </span>
              </div>
            </div>

            {/* Right: active section label + profile */}
            <div className="flex items-center gap-3">
              {activeLabel && (
                <span className="text-[11px] tracking-[0.18em] uppercase text-slate-500 font-medium">
                  {activeLabel}
                </span>
              )}
              <div className="w-px h-5 bg-white/[0.08] hidden sm:block" />
              <button
                onClick={() => setTourOpen(true)}
                className="hidden sm:flex text-[10px] font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 px-2.5 py-1 rounded tracking-widest uppercase transition-all"
              >
                Tour
              </button>
              <ProfileMenu
                onThemeChange={handleThemeChange}
                currentTheme={profile?.theme || 'slate'}
                currentAccent={profile?.accent || 'amber'}
                darkMode={profile?.dark_mode ?? true}
              />
            </div>

          </div>
        </div>
      </header>

      {/* ── Hero / banner area — front page only ───────────────────────────── */}
      {activeTab === '' && (
      <div
        className="border-b border-white/[0.05] relative overflow-hidden"
        style={{ backgroundColor: '#0a0a0a' }}
      >
        {/* Subtle amber glow behind the banner */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(245,158,11,0.15) 0%, transparent 70%)',
          }}
        />

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-7 relative">
          <img
            src="/node-banner.png"
            alt="NODE"
            className="w-full object-contain"
            style={{ maxHeight: '215px' }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
      </div>
      )}

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main key={activeTab} className="node-page-in max-w-3xl mx-auto px-3 sm:px-6 py-5 sm:py-9" style={{ minHeight: '60vh' }}>
        {activeGroup && <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-600/70 mb-2">{activeGroup}</p>}
        {activeTab === ''           && <Welcome setActiveTab={setActiveTab} navGroups={navGroups} onTour={() => setTourOpen(true)} rifles={rifles} loads={loads} sessions={sessions} matches={matches} />}
        {activeTab === 'rifles'      && <RifleManager rifles={rifles} setRifles={setRifles} sessions={sessions} ammo={ammo} />}
        {activeTab === 'glass'       && <GlassManager glass={glass} setGlass={setGlass} />}
        {activeTab === 'accessories' && <Accessories accessories={accessories} setAccessories={setAccessories} />}
        {activeTab === 'gear'        && <ReloadingGear gear={gear} setGear={setGear} />}
        {activeTab === 'ammo'        && <AmmoInventory loads={loads} ammo={ammo} setAmmo={setAmmo} sessions={sessions} rifles={rifles} />}
        {activeTab === 'torque'      && <TorqueLog rifles={rifles} />}
        {activeTab === 'loads'       && <LoadDevelopment loads={loads} setLoads={setLoads} />}
        {activeTab === 'dope'        && <Dope rifles={rifles} />}
        {activeTab === 'range'       && <RangeSessionLogger sessions={sessions} setSessions={setSessions} rifles={rifles} loads={loads} ammo={ammo} setAmmo={setAmmo} />}
        {activeTab === 'calendar'    && <MatchCalendar matches={matches} setMatches={setMatches} />}
        {activeTab === 'drills'      && <DrillCenter />}
        {activeTab === 'analysis'    && <LoadAnalysis sessions={sessions} rifles={rifles} loads={loads} ammo={ammo} />}
        {activeTab === 'cleaning'    && <CleaningLog rifles={rifles} />}
        {activeTab === 'checklists'  && <Checklists />}
        {activeTab === 'notebook'    && <Notebook />}
        {activeTab === 'brass-labeler' && <BrassLabeler />}
        {activeTab === 'settings'    && (
          <Settings
            settings={settings}
            setSettings={setSettings}
            setRifles={setRifles}
            setLoads={setLoads}
            setGear={setGear}
            setSessions={setSessions}
            setMatches={setMatches}
            setAccessories={setAccessories}
            setGlass={setGlass}
          />
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.05] mt-16 py-7">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <p className="text-[9px] tracking-[0.2em] uppercase text-slate-800" style={{ fontFamily: 'Oswald, sans-serif' }}>
            © {new Date().getFullYear()} product_by_process
          </p>
          <p className="text-[9px] tracking-[0.2em] uppercase text-slate-800" style={{ fontFamily: 'Oswald, sans-serif' }}>
            NODE
          </p>
        </div>
      </footer>
    </div>
  );
}

// ── Outer shell — handles auth state ─────────────────────────────────────────
function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0a0a' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-px">
            {'NODE'.split('').map((l, i) => (
              <span key={i} style={{ color: '#f59e0b' }} className="text-2xl font-black tracking-[0.2em]">{l}</span>
            ))}
          </div>
          <div className="text-[9px] tracking-[0.25em] uppercase text-slate-700 animate-pulse">Loading</div>
        </div>
      </div>
    );
  }

  if (!user) {
    document.body.style.backgroundColor = '#0a0a0a';
    document.body.style.color = '#C9A84C';
    return <AuthScreen />;
  }

  return <ToastProvider><AppInner /></ToastProvider>;
}

export default App;
