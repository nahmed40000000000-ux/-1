import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Users, Calendar, MapPin, User, Trophy, ChevronLeft } from "lucide-react";

interface Player {
  id: number;
  name: string;
  number: number;
  position: string;
  nationality: string;
}

interface Team {
  id: number;
  name: string;
  logo_url: string;
  stadium: string;
  coach: string;
  founded_year: number;
  competition_name: string;
  players: Player[];
}

export default function TeamPage() {
  const { id } = useParams();
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/teams/${id}`)
      .then(res => res.json())
      .then(data => {
        setTeam(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center py-20">جاري تحميل بيانات الفريق...</div>;
  if (!team) return <div className="text-center py-20">الفريق غير موجود</div>;

  return (
    <div className="space-y-8">
      {/* Team Header */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 md:w-48 md:h-48 bg-slate-50 rounded-full p-8 flex items-center justify-center">
          <img src={team.logo_url || `https://ui-avatars.com/api/?name=${team.name}`} alt={team.name} className="w-full h-full object-contain" />
        </div>
        <div className="flex-1 text-center md:text-right space-y-4">
          <h1 className="text-4xl font-black">{team.name}</h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-emerald-500" />
              {team.competition_name}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-500" />
              {team.stadium}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              تأسس عام {team.founded_year}
            </div>
          </div>
          <div className="pt-4 flex justify-center md:justify-start">
            <div className="bg-slate-900 text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" />
              المدرب: {team.coach}
            </div>
          </div>
        </div>
      </div>

      {/* Players List */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6 text-emerald-500" />
          قائمة اللاعبين
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.players.map(player => (
            <Link 
              key={player.id} 
              to={`/player/${player.id}`}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-400 group-hover:text-emerald-600 transition-colors">
                  {player.number}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{player.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mt-1">
                    <span>{player.position}</span>
                    <span>•</span>
                    <span>{player.nationality}</span>
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
