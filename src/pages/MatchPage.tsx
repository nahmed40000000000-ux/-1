import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Clock, Calendar, ChevronRight, Info, Users, Activity, MessageSquare } from "lucide-react";
import { motion } from "motion/react";

interface MatchEvent {
  id: number;
  minute: number;
  type: string;
  player_name: string;
  team_id: number;
}

interface Match {
  id: number;
  home_team_id: number;
  away_team_id: number;
  home_team_name: string;
  away_team_name: string;
  home_team_logo: string;
  away_team_logo: string;
  home_score: number;
  away_score: number;
  match_date: string;
  status: string;
  competition_id: number;
  competition_name: string;
  stadium: string;
  events: MatchEvent[];
}

export default function MatchPage() {
  const { id } = useParams();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('events');

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        const res = await fetch(`/api/matches/${id}`);
        const data = await res.json();
        setMatch(data);
      } catch (error) {
        console.error("Error fetching match:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMatch();
  }, [id]);

  if (loading) return <div className="text-center py-20">جاري تحميل تفاصيل المباراة...</div>;
  if (!match) return <div className="text-center py-20">المباراة غير موجودة</div>;

  return (
    <div className="space-y-8">
      {/* Match Header */}
      <div className="bg-emerald-900 rounded-3xl overflow-hidden text-white shadow-2xl relative">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        
        <div className="relative p-8 md:p-12">
          <div className="flex items-center justify-between mb-12">
            <Link to="/fixtures" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-bold">
              <ChevronRight className="w-5 h-5" />
              العودة للمباريات
            </Link>
            <Link to={`/competition/${match.competition_id}`} className="bg-emerald-500/20 text-emerald-400 px-4 py-1 rounded-full text-xs font-bold border border-emerald-500/30 hover:bg-emerald-500/40 transition-colors">
              {match.competition_name}
            </Link>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-24">
            {/* Home Team */}
            <Link to={`/team/${match.home_team_id}`} className="flex flex-col items-center gap-6 flex-1 group">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-24 h-24 md:w-32 md:h-32 bg-white/5 rounded-full p-6 backdrop-blur-sm border border-white/10 group-hover:bg-white/10 transition-colors"
              >
                <img src={match.home_team_logo || `https://ui-avatars.com/api/?name=${match.home_team_name}`} alt={match.home_team_name} className="w-full h-full object-contain" />
              </motion.div>
              <h2 className="text-xl md:text-2xl font-black text-center group-hover:text-emerald-400 transition-colors">{match.home_team_name}</h2>
            </Link>

            {/* Score / Time */}
            <div className="flex flex-col items-center gap-4">
              {match.status === 'scheduled' ? (
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-black mb-2">VS</div>
                  <div className="text-emerald-400 font-bold text-lg">
                    {new Date(match.match_date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="text-6xl md:text-8xl font-black tracking-tighter flex items-center gap-6">
                    <motion.span initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{match.home_score}</motion.span>
                    <span className="text-white/20">-</span>
                    <motion.span initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>{match.away_score}</motion.span>
                  </div>
                  <div className={`mt-4 px-4 py-1 rounded-full text-sm font-bold uppercase tracking-widest ${
                    match.status === 'live' ? 'bg-red-600 animate-pulse' : 'bg-white/10'
                  }`}>
                    {match.status === 'live' ? 'مباشر' : 'انتهت'}
                  </div>
                </div>
              )}
            </div>

            {/* Away Team */}
            <Link to={`/team/${match.away_team_id}`} className="flex flex-col items-center gap-6 flex-1 group">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="w-24 h-24 md:w-32 md:h-32 bg-white/5 rounded-full p-6 backdrop-blur-sm border border-white/10 group-hover:bg-white/10 transition-colors"
              >
                <img src={match.away_team_logo || `https://ui-avatars.com/api/?name=${match.away_team_name}`} alt={match.away_team_name} className="w-full h-full object-contain" />
              </motion.div>
              <h2 className="text-xl md:text-2xl font-black text-center group-hover:text-emerald-400 transition-colors">{match.away_team_name}</h2>
            </Link>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-400 text-sm font-medium border-t border-white/5 pt-8">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              {new Date(match.match_date).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-500" />
              {match.stadium}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm p-2 flex gap-2">
            {[
              { id: 'events', label: 'أحداث المباراة', icon: Activity },
              { id: 'lineups', label: 'التشكيل', icon: Users },
              { id: 'stats', label: 'الإحصائيات', icon: Info },
              { id: 'live', label: 'بث نصي', icon: MessageSquare },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id ? 'bg-emerald-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-8 min-h-[400px]">
            {activeTab === 'events' && (
              <div className="space-y-8 relative before:absolute before:inset-y-0 before:right-8 before:w-0.5 before:bg-slate-100">
                {match.events && match.events.length > 0 ? match.events.map((event, idx) => (
                  <div key={event.id} className="relative flex items-center gap-8 pr-12">
                    <div className={`absolute right-6 w-4 h-4 rounded-full border-4 border-white shadow-sm z-10 ${
                      event.type === 'goal' ? 'bg-emerald-500' : event.type === 'card' ? 'bg-yellow-400' : 'bg-slate-400'
                    }`} />
                    <div className="text-lg font-black text-slate-300 w-8">{event.minute}'</div>
                    <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="font-bold text-slate-800">{event.player_name}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        {event.type === 'goal' ? 'هدف!' : event.type === 'card' ? 'بطاقة صفراء' : 'تبديل'}
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-20 text-slate-400 italic">لا توجد أحداث مسجلة بعد</div>
                )}
              </div>
            )}
            
            {activeTab === 'lineups' && (
              <div className="text-center py-20 text-slate-400 italic">سيتم الإعلان عن التشكيل قبل المباراة بـ 60 دقيقة</div>
            )}

            {activeTab === 'stats' && (
              <div className="space-y-6">
                {[
                  { label: 'الاستحواذ', home: 55, away: 45 },
                  { label: 'التسديدات', home: 12, away: 8 },
                  { label: 'التسديدات على المرمى', home: 5, away: 3 },
                  { label: 'الركنيات', home: 6, away: 4 },
                  { label: 'التسللات', home: 2, away: 3 },
                ].map((stat, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between text-sm font-bold">
                      <span>{stat.home}%</span>
                      <span className="text-slate-400">{stat.label}</span>
                      <span>{stat.away}%</span>
                    </div>
                    <div className="flex h-2 rounded-full overflow-hidden bg-slate-100">
                      <div className="bg-emerald-500 transition-all duration-1000" style={{ width: `${stat.home}%` }} />
                      <div className="bg-slate-300 transition-all duration-1000" style={{ width: `${stat.away}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'live' && (
              <div className="space-y-6">
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-emerald-800 text-sm">
                  <span className="font-bold">ملاحظة:</span> البث النصي المباشر متاح فقط أثناء سير المباراة.
                </div>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="text-emerald-600 font-bold">90'</div>
                    <p className="text-slate-700">صافرة النهاية! فوز مستحق لصاحب الأرض في مباراة مثيرة.</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-emerald-600 font-bold">85'</div>
                    <p className="text-slate-700">ضغط متواصل من الضيوف لتعديل النتيجة في الدقائق الأخيرة.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Match Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-emerald-500" />
              معلومات إضافية
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-400">البطولة</span>
                <Link to={`/competition/${match.competition_id}`} className="font-bold text-emerald-600 hover:underline">{match.competition_name}</Link>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-400">الملعب</span>
                <span className="font-bold">{match.stadium}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-400">الحكم</span>
                <span className="font-bold">محمد أحمد</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400">درجة الحرارة</span>
                <span className="font-bold">22°C</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
