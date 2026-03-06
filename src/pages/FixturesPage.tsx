import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar as CalendarIcon, ChevronRight, ChevronLeft, Filter } from "lucide-react";
import { format, addDays, subDays, isSameDay } from "date-fns";
import { ar } from "date-fns/locale";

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
}

export default function FixturesPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [matches, setMatches] = useState<Match[]>([]);
  const [competitions, setCompetitions] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [selectedComp, setSelectedComp] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch filter options
    Promise.all([
      fetch("/api/competitions").then(res => res.json()),
      fetch("/api/matches").then(res => res.json()) // Get all teams from matches or a dedicated endpoint
    ]).then(([comps, allMatches]) => {
      setCompetitions(comps);
      // Extract unique teams
      const uniqueTeams = new Map();
      allMatches.forEach((m: any) => {
        uniqueTeams.set(m.home_team_id, m.home_team_name);
        uniqueTeams.set(m.away_team_id, m.away_team_name);
      });
      setTeams(Array.from(uniqueTeams.entries()).map(([id, name]) => ({ id, name })));
    });
  }, []);

  useEffect(() => {
    const fetchMatches = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append("date", selectedDate.toISOString().split('T')[0]);
        if (selectedComp) params.append("competition", selectedComp);
        if (selectedTeam) params.append("team", selectedTeam);

        const res = await fetch(`/api/matches?${params.toString()}`);
        const data = await res.json();
        setMatches(data);
      } catch (error) {
        console.error("Error fetching matches:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, [selectedDate, selectedComp, selectedTeam]);

  const dates = Array.from({ length: 7 }, (_, i) => addDays(subDays(new Date(), 3), i));

  const groupedMatches = matches.reduce((acc: any, match) => {
    if (!acc[match.competition_name]) acc[match.competition_name] = [];
    acc[match.competition_name].push(match);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h1 className="text-3xl font-bold">جدول المباريات</h1>
        <div className="flex flex-wrap items-center gap-4">
          <select 
            value={selectedComp}
            onChange={e => setSelectedComp(e.target.value)}
            className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">كل البطولات</option>
            {competitions.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select 
            value={selectedTeam}
            onChange={e => setSelectedTeam(e.target.value)}
            className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">كل الفرق</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>

      {/* Date Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
        {dates.map((date) => (
          <button
            key={date.toISOString()}
            onClick={() => setSelectedDate(date)}
            className={`flex flex-col items-center min-w-[80px] py-3 rounded-2xl transition-all ${
              isSameDay(date, selectedDate)
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200 scale-105"
                : "bg-white text-slate-500 hover:bg-slate-50"
            }`}
          >
            <span className="text-[10px] font-bold uppercase mb-1">
              {format(date, "EEEE", { locale: ar })}
            </span>
            <span className="text-lg font-black">{format(date, "d")}</span>
            <span className="text-[10px] font-medium">{format(date, "MMM", { locale: ar })}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20">جاري تحميل المباريات...</div>
      ) : Object.keys(groupedMatches).length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groupedMatches).map(([league, leagueMatches]: [string, any]) => (
            <div key={league} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="bg-emerald-900/5 px-6 py-4 border-b border-emerald-100 flex items-center justify-between">
                <h2 className="font-bold text-emerald-900">{league}</h2>
                <ChevronLeft className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="divide-y divide-slate-50">
                {leagueMatches.map((m: Match) => (
                  <Link 
                    key={m.id} 
                    to={`/match/${m.id}`}
                    className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex-1 flex items-center justify-end gap-4">
                      <span className="font-bold text-sm md:text-base text-left">{m.home_team_name}</span>
                      <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center p-2">
                        <img src={m.home_team_logo || `https://ui-avatars.com/api/?name=${m.home_team_name}`} alt={m.home_team_name} className="w-full h-full object-contain" />
                      </div>
                    </div>

                    <div className="w-32 flex flex-col items-center">
                      {m.status === 'finished' ? (
                        <div className="text-2xl font-black tracking-tighter flex gap-3">
                          <span>{m.home_score}</span>
                          <span className="text-slate-200">-</span>
                          <span>{m.away_score}</span>
                        </div>
                      ) : (
                        <div className="text-lg font-bold text-emerald-600">
                          {new Date(m.match_date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                      <span className={`text-[10px] font-bold mt-1 px-2 py-0.5 rounded uppercase ${
                        m.status === 'live' ? 'bg-red-100 text-red-600' : 'text-slate-400'
                      }`}>
                        {m.status === 'live' ? 'مباشر' : m.status === 'finished' ? 'انتهت' : 'لم تبدأ'}
                      </span>
                    </div>

                    <div className="flex-1 flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center p-2">
                        <img src={m.away_team_logo || `https://ui-avatars.com/api/?name=${m.away_team_name}`} alt={m.away_team_name} className="w-full h-full object-contain" />
                      </div>
                      <span className="font-bold text-sm md:text-base">{m.away_team_name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-20 text-center shadow-sm">
          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarIcon className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">لا توجد مباريات</h3>
          <p className="text-slate-500">لم يتم العثور على أي مباريات في هذا التاريخ.</p>
        </div>
      )}
    </div>
  );
}
