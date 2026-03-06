import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { User, Shield, Flag, Activity, ChevronRight } from "lucide-react";

interface Player {
  id: number;
  name: string;
  team_name: string;
  team_id: number;
  number: number;
  position: string;
  nationality: string;
  image_url: string;
}

export default function PlayerPage() {
  const { id } = useParams();
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/players/${id}`)
      .then(res => res.json())
      .then(data => {
        setPlayer(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center py-20">جاري تحميل بيانات اللاعب...</div>;
  if (!player) return <div className="text-center py-20">اللاعب غير موجود</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link to={`/team/${player.team_id}`} className="text-emerald-600 font-bold flex items-center gap-1 text-sm">
        <ChevronRight className="w-4 h-4" /> العودة للفريق
      </Link>

      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
        <div className="bg-slate-900 h-32 relative">
          <div className="absolute -bottom-16 right-8 w-32 h-32 bg-white rounded-3xl p-2 shadow-xl">
            <div className="w-full h-full bg-slate-50 rounded-2xl flex items-center justify-center">
              <User className="w-16 h-16 text-slate-200" />
            </div>
          </div>
        </div>
        <div className="pt-20 pb-8 px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-black">{player.name}</h1>
              <div className="flex items-center gap-4 text-slate-500 font-bold">
                <span className="text-emerald-600">#{player.number}</span>
                <span>{player.position}</span>
                <span>•</span>
                <span>{player.team_name}</span>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-slate-50 px-6 py-3 rounded-2xl text-center min-w-[100px]">
                <div className="text-xs text-slate-400 font-bold uppercase mb-1">الجنسية</div>
                <div className="font-black">{player.nationality}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-slate-50">
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <Shield className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-bold">النادي الحالي</div>
                <div className="font-bold">{player.team_name}</div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <Flag className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-bold">المنتخب</div>
                <div className="font-bold">{player.nationality}</div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <Activity className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-bold">الحالة</div>
                <div className="font-bold text-emerald-600">نشط</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold mb-6">إحصائيات الموسم</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-black text-slate-900">24</div>
            <div className="text-xs text-slate-400 font-bold uppercase mt-1">المباريات</div>
          </div>
          <div>
            <div className="text-3xl font-black text-emerald-600">18</div>
            <div className="text-xs text-slate-400 font-bold uppercase mt-1">الأهداف</div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900">7</div>
            <div className="text-xs text-slate-400 font-bold uppercase mt-1">التمريرات</div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900">2</div>
            <div className="text-xs text-slate-400 font-bold uppercase mt-1">البطاقات</div>
          </div>
        </div>
      </div>
    </div>
  );
}
