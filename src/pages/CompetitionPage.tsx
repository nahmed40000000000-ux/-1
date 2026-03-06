import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Trophy, ChevronLeft, Info } from "lucide-react";

interface Standing {
  team_id: number;
  team_name: string;
  team_logo: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  points: number;
}

export default function CompetitionPage() {
  const { id } = useParams();
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/competitions/${id}/standings`)
      .then(res => res.json())
      .then(data => {
        setStandings(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center py-20">جاري تحميل جدول الترتيب...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Trophy className="w-8 h-8 text-emerald-500" />
          ترتيب الدوري
        </h1>
      </div>

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-emerald-900/5 border-b border-emerald-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">المركز</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الفريق</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">لعب</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">فوز</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">تعادل</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">خسارة</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">له</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">عليه</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">النقاط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {standings.map((s, idx) => (
                <tr key={s.team_id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-sm ${
                      idx < 4 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link to={`/team/${s.team_id}`} className="flex items-center gap-3 group-hover:text-emerald-600 transition-colors">
                      <div className="w-8 h-8 bg-slate-50 rounded-full p-1.5">
                        <img src={s.team_logo || `https://ui-avatars.com/api/?name=${s.team_name}`} alt={s.team_name} className="w-full h-full object-contain" />
                      </div>
                      <span className="font-bold">{s.team_name}</span>
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">{s.played}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.won}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.drawn}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.lost}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.gf}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.ga}</td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-black text-slate-900">{s.points}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-6 text-xs text-slate-400 px-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-100 rounded" />
          <span>التأهل لدوري أبطال أوروبا</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-slate-100 rounded" />
          <span>البقاء في الدوري</span>
        </div>
      </div>
    </div>
  );
}
