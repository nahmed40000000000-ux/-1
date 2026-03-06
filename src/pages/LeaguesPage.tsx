import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, ChevronLeft, Globe } from "lucide-react";

interface Competition {
  id: number;
  name: string;
  country: string;
  logo_url: string;
  type: string;
}

export default function LeaguesPage() {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/competitions")
      .then(res => res.json())
      .then(data => {
        setCompetitions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20">جاري تحميل الدوريات...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Trophy className="w-8 h-8 text-emerald-500" />
          الدوريات والبطولات
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {competitions.map((comp) => (
          <Link 
            key={comp.id} 
            to={`/competition/${comp.id}`}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl p-3 flex items-center justify-center group-hover:bg-white transition-colors">
                <img 
                  src={comp.logo_url || `https://ui-avatars.com/api/?name=${comp.name}&background=random`} 
                  alt={comp.name} 
                  className="w-full h-full object-contain" 
                />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold group-hover:text-emerald-600 transition-colors">{comp.name}</h2>
                <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
                  <Globe className="w-4 h-4" />
                  <span>{comp.country}</span>
                  <span>•</span>
                  <span>{comp.type === 'league' ? 'دوري' : 'بطولة'}</span>
                </div>
              </div>
              <ChevronLeft className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
            </div>
          </Link>
        ))}
      </div>

      {competitions.length === 0 && (
        <div className="bg-white rounded-3xl p-20 text-center shadow-sm">
          <Trophy className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800">لا توجد بطولات حالياً</h3>
        </div>
      )}
    </div>
  );
}
