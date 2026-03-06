import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit, Trash2, Save, X, Image as ImageIcon, Loader2, Newspaper, Calendar, Trophy, Settings, List, Users } from "lucide-react";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('news');
  const [news, setNews] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [competitions, setCompetitions] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [newArticle, setNewArticle] = useState({ 
    title: '', 
    summary: '', 
    content: '',
    is_breaking: false,
    type: 'news',
    image_url: '' 
  });

  const [newMatch, setNewMatch] = useState({
    home_team_name: '',
    home_team_logo: '',
    away_team_name: '',
    away_team_logo: '',
    match_date: '',
    competition_name: '',
    competition_logo: '',
    stadium: '',
    status: 'scheduled',
    home_score: 0,
    away_score: 0
  });

  const [newComp, setNewComp] = useState({
    name: '',
    country: '',
    type: 'league',
    logo_url: ''
  });

  const [newTeam, setNewTeam] = useState({
    name: '',
    logo_url: '',
    competition_id: '',
    stadium: '',
    coach: '',
    founded_year: ''
  });

  const [showStandingsModal, setShowStandingsModal] = useState(false);
  const [selectedComp, setSelectedComp] = useState<any>(null);
  const [standingsData, setStandingsData] = useState<any[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = () => {
    const timestamp = Date.now();
    if (activeTab === 'news') {
      fetch(`/api/news?t=${timestamp}`).then(res => res.json()).then(setNews);
    } else if (activeTab === 'matches') {
      fetch(`/api/matches?t=${timestamp}`).then(res => res.json()).then(data => {
        console.log("[Admin] Fetched matches:", data.length);
        setMatches(data);
      });
      fetch(`/api/competitions?t=${timestamp}`).then(res => res.json()).then(setCompetitions);
      // Fetch teams for the form
      fetch(`/api/teams?t=${timestamp}`).then(res => res.json()).then(setTeams);
    } else if (activeTab === 'competitions') {
      fetch(`/api/competitions?t=${timestamp}`).then(res => res.json()).then(setCompetitions);
    } else if (activeTab === 'teams') {
      fetch(`/api/teams?t=${timestamp}`).then(res => res.json()).then(setTeams);
      fetch(`/api/competitions?t=${timestamp}`).then(res => res.json()).then(setCompetitions);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewArticle({ ...newArticle, image_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveNews = async () => {
    if (!newArticle.title) {
      alert("يرجى إدخال عنوان الخبر");
      return;
    }

    setLoading(true);
    try {
      const url = editingId ? `/api/news/${editingId}` : "/api/news";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newArticle)
      });

      if (res.ok) {
        alert(editingId ? "تم تحديث الخبر بنجاح" : "تم حفظ الخبر بنجاح");
        setIsAdding(false);
        setEditingId(null);
        setNewArticle({ title: '', summary: '', content: '', is_breaking: false, type: 'news', image_url: '' });
        fetchData();
      } else {
        alert("حدث خطأ أثناء حفظ الخبر");
      }
    } catch (error) {
      console.error("Error saving news:", error);
      alert("حدث خطأ في الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  };

  const handleEditNews = (article: any) => {
    setNewArticle({
      title: article.title,
      summary: article.summary,
      content: article.content,
      is_breaking: !!article.is_breaking,
      type: article.type,
      image_url: article.image_url
    });
    setEditingId(article.id);
    setIsAdding(true);
  };

  const handleDeleteNews = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الخبر؟")) return;
    
    try {
      const res = await fetch(`/api/news/${id}`, { method: "DELETE" });
      if (res.ok) {
        alert("تم حذف الخبر بنجاح");
        fetchData();
      }
    } catch (error) {
      console.error("Error deleting news:", error);
    }
  };

  const handleMatchLogoUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'home_team_logo' | 'away_team_logo' | 'competition_logo') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewMatch(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveMatch = async () => {
    if (!newMatch.home_team_name || !newMatch.away_team_name || !newMatch.competition_name) {
      alert("يرجى إدخال أسماء الفرق والبطولة");
      return;
    }

    setLoading(true);
    try {
      const url = editingId ? `/api/matches/${editingId}` : "/api/matches";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMatch)
      });
      if (res.ok) {
        alert(editingId ? "تم تحديث المباراة بنجاح" : "تمت إضافة المباراة بنجاح");
        setIsAdding(false);
        setEditingId(null);
        setNewMatch({
          home_team_name: '',
          home_team_logo: '',
          away_team_name: '',
          away_team_logo: '',
          match_date: '',
          competition_name: '',
          competition_logo: '',
          stadium: '',
          status: 'scheduled',
          home_score: 0,
          away_score: 0
        });
        fetchData();
      } else {
        alert("حدث خطأ أثناء حفظ المباراة");
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  const handleEditMatch = (match: any) => {
    setNewMatch({
      home_team_name: match.home_team_name,
      home_team_logo: match.home_team_logo,
      away_team_name: match.away_team_name,
      away_team_logo: match.away_team_logo,
      match_date: match.match_date.slice(0, 16), // Format for datetime-local
      competition_name: match.competition_name,
      competition_logo: match.competition_logo || '',
      stadium: match.stadium || '',
      status: match.status,
      home_score: match.home_score || 0,
      away_score: match.away_score || 0
    });
    setEditingId(match.id);
    setIsAdding(true);
  };

  const handleDeleteMatch = async (id: number) => {
    console.log("[Admin] Attempting to delete match ID:", id);
    if (!confirm("هل أنت متأكد من حذف هذه المباراة؟")) return;
    try {
      const res = await fetch(`/api/matches/${id}`, { method: "DELETE" });
      if (res.ok) {
        console.log("[Admin] Delete successful for ID:", id);
        alert("تم حذف المباراة بنجاح");
        fetchData();
      } else {
        const data = await res.json();
        console.error("[Admin] Delete failed:", data);
        alert(`حدث خطأ أثناء حذف المباراة: ${data.error || 'خطأ غير معروف'}`);
      }
    } catch (err) {
      console.error("[Admin] Connection error during delete:", err);
      alert("حدث خطأ في الاتصال أثناء محاولة حذف المباراة");
    }
  };

  const handleSaveComp = async () => {
    if (!newComp.name) {
      alert("يرجى إدخال اسم البطولة");
      return;
    }
    setLoading(true);
    try {
      const url = editingId ? `/api/competitions/${editingId}` : "/api/competitions";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newComp)
      });
      if (res.ok) {
        alert(editingId ? "تم تحديث البطولة بنجاح" : "تمت إضافة البطولة بنجاح");
        setIsAdding(false);
        setEditingId(null);
        setNewComp({ name: '', country: '', type: 'league', logo_url: '' });
        fetchData();
      } else {
        const data = await res.json();
        alert(`حدث خطأ: ${data.error || 'فشل الحفظ'}`);
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  const handleEditComp = (comp: any) => {
    setNewComp({
      name: comp.name,
      country: comp.country || '',
      type: comp.type || 'league',
      logo_url: comp.logo_url || ''
    });
    setEditingId(comp.id);
    setIsAdding(true);
  };

  const handleDeleteComp = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه البطولة؟")) return;
    try {
      const res = await fetch(`/api/competitions/${id}`, { method: "DELETE" });
      if (res.ok) {
        alert("تم حذف البطولة بنجاح");
        fetchData();
      } else {
        const data = await res.json();
        alert(`حدث خطأ: ${data.error || 'فشل الحذف'}`);
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ في الاتصال");
    }
  };

  const handleOpenStandings = async (comp: any) => {
    setSelectedComp(comp);
    setLoading(true);
    try {
      // Fetch current standings
      const standingsRes = await fetch(`/api/competitions/${comp.id}/standings`);
      const standingsJson = await standingsRes.json();
      const currentStandings = Array.isArray(standingsJson) ? standingsJson : [];
      
      // Fetch all teams in this competition to ensure we have everyone
      const teamsRes = await fetch(`/api/competitions/${comp.id}/teams`);
      const teamsJson = await teamsRes.json();
      const allTeams = Array.isArray(teamsJson) ? teamsJson : [];
      
      if (allTeams.length === 0) {
        alert("لا يوجد فرق مرتبطة بهذه البطولة حالياً. يرجى إضافة مباريات أولاً لإنشاء الفرق.");
        setLoading(false);
        return;
      }

      // Merge: use current standings if exist, otherwise default to 0 for all teams
      const mergedData = allTeams.map((team: any) => {
        const existing = currentStandings.find((s: any) => s.team_id === team.id);
        return existing || {
          team_id: team.id,
          team_name: team.name,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          gf: 0,
          ga: 0,
          points: 0
        };
      });
      
      setStandingsData(mergedData);
      setShowStandingsModal(true);
    } catch (err) {
      console.error(err);
      alert("حدث خطأ أثناء تحميل جدول الترتيب");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStandings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/competitions/${selectedComp.id}/standings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ standings: standingsData })
      });
      if (res.ok) {
        alert("تم تحديث جدول الترتيب بنجاح");
        setShowStandingsModal(false);
      } else {
        alert("حدث خطأ أثناء حفظ جدول الترتيب");
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTeam = async () => {
    if (!newTeam.name || !newTeam.competition_id) {
      alert("يرجى إدخال اسم الفريق والبطولة");
      return;
    }
    setLoading(true);
    try {
      const url = editingId ? `/api/teams/${editingId}` : "/api/teams";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTeam)
      });
      if (res.ok) {
        alert(editingId ? "تم تحديث الفريق بنجاح" : "تمت إضافة الفريق بنجاح");
        setIsAdding(false);
        setEditingId(null);
        setNewTeam({ name: '', logo_url: '', competition_id: '', stadium: '', coach: '', founded_year: '' });
        fetchData();
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  const handleEditTeam = (team: any) => {
    setNewTeam({
      name: team.name,
      logo_url: team.logo_url || '',
      competition_id: team.competition_id,
      stadium: team.stadium || '',
      coach: team.coach || '',
      founded_year: team.founded_year || ''
    });
    setEditingId(team.id);
    setIsAdding(true);
  };

  const handleDeleteTeam = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الفريق؟")) return;
    try {
      const res = await fetch(`/api/teams/${id}`, { method: "DELETE" });
      if (res.ok) {
        alert("تم حذف الفريق بنجاح");
        fetchData();
      } else {
        const data = await res.json();
        alert(`حدث خطأ: ${data.error || 'فشل الحذف'}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">لوحة التحكم</h1>
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
          {[
            { id: 'news', label: 'الأخبار', icon: Newspaper },
            { id: 'matches', label: 'المباريات', icon: Calendar },
            { id: 'competitions', label: 'البطولات', icon: Trophy },
            { id: 'teams', label: 'الفرق', icon: Users },
            { id: 'settings', label: 'الإعدادات', icon: Settings },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setIsAdding(false);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id ? 'bg-emerald-900 text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'news' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              إضافة خبر جديد
            </button>
          </div>

          {isAdding && (
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-emerald-100 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{editingId ? 'تعديل المقال' : 'إضافة مقال جديد'}</h2>
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewArticle({ title: '', summary: '', content: '', is_breaking: false, type: 'news', image_url: '' }); }}><X className="w-6 h-6 text-slate-400" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">عنوان الخبر</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="أدخل عنوان الخبر هنا..."
                    value={newArticle.title}
                    onChange={e => setNewArticle({...newArticle, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">ملخص الخبر</label>
                  <textarea 
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                    placeholder="أدخل ملخصاً قصيراً للخبر..."
                    value={newArticle.summary}
                    onChange={e => setNewArticle({...newArticle, summary: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">محتوى الخبر</label>
                  <textarea 
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none h-48"
                    placeholder="أدخل المحتوى الكامل للخبر..."
                    value={newArticle.content}
                    onChange={e => setNewArticle({...newArticle, content: e.target.value})}
                  />
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded border-slate-300 text-emerald-600"
                        checked={newArticle.is_breaking}
                        onChange={e => setNewArticle({...newArticle, is_breaking: e.target.checked})}
                      />
                      <span className="text-sm font-bold text-slate-700">خبر عاجل</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-700">النوع:</span>
                      <select 
                        className="p-2 rounded-lg border border-slate-200 outline-none text-sm"
                        value={newArticle.type}
                        onChange={e => setNewArticle({...newArticle, type: e.target.value})}
                      >
                        <option value="news">خبر</option>
                        <option value="blog">مدونة</option>
                      </select>
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg"
                    >
                      <ImageIcon className="w-4 h-4" />
                      {newArticle.image_url ? "تغيير الصورة" : "رفع صورة"}
                    </button>
                  </div>
                  {newArticle.image_url && (
                    <div className="relative w-full max-w-md aspect-video rounded-xl overflow-hidden border border-slate-100">
                      <img src={newArticle.image_url} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setNewArticle({...newArticle, image_url: ''})}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewArticle({ title: '', summary: '', content: '', is_breaking: false, type: 'news', image_url: '' }); }} className="px-6 py-2 rounded-xl font-bold text-slate-500">إلغاء</button>
                <button 
                  onClick={handleSaveNews} 
                  disabled={loading}
                  className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'تحديث الخبر' : 'حفظ ونشر'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">العنوان</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">التاريخ</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">الحالة</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {news.map(n => (
                  <tr key={n.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">{n.title}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(n.created_at).toLocaleDateString('ar-EG')}</td>
                    <td className="px-6 py-4">
                      {n.is_breaking ? (
                        <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-[10px] font-bold">عاجل</span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-[10px] font-bold">عادي</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleEditNews(n)} className="p-2 text-slate-400 hover:text-emerald-600"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteNews(n.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'matches' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">إدارة المباريات</h2>
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة مباراة
            </button>
          </div>

          {isAdding && (
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-emerald-100 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{editingId ? 'تعديل المباراة' : 'إضافة مباراة جديدة'}</h2>
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewMatch({ home_team_name: '', home_team_logo: '', away_team_name: '', away_team_logo: '', match_date: '', competition_name: '', competition_logo: '', stadium: '', status: 'scheduled', home_score: 0, away_score: 0 }); }}><X className="w-6 h-6 text-slate-400" /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">الفريق المضيف</label>
                    <input 
                      type="text"
                      list="teams-list"
                      className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="اسم الفريق المضيف"
                      value={newMatch.home_team_name}
                      onChange={e => {
                        const team = teams.find(t => t.name === e.target.value);
                        setNewMatch({
                          ...newMatch, 
                          home_team_name: e.target.value,
                          home_team_logo: team ? team.logo_url : newMatch.home_team_logo
                        });
                      }}
                    />
                    <datalist id="teams-list">
                      {teams.map(t => <option key={t.id} value={t.name} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">شعار الفريق المضيف</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => handleMatchLogoUpload(e, 'home_team_logo')}
                        className="hidden"
                        id="home-logo-upload"
                      />
                      <label 
                        htmlFor="home-logo-upload"
                        className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors"
                      >
                        <ImageIcon className="w-4 h-4" />
                        رفع شعار
                      </label>
                      {newMatch.home_team_logo && (
                        <img src={newMatch.home_team_logo} alt="Home Logo" className="w-10 h-10 object-contain rounded border border-slate-100" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">الفريق الضيف</label>
                    <input 
                      type="text"
                      list="teams-list"
                      className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="اسم الفريق الضيف"
                      value={newMatch.away_team_name}
                      onChange={e => {
                        const team = teams.find(t => t.name === e.target.value);
                        setNewMatch({
                          ...newMatch, 
                          away_team_name: e.target.value,
                          away_team_logo: team ? team.logo_url : newMatch.away_team_logo
                        });
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">شعار الفريق الضيف</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => handleMatchLogoUpload(e, 'away_team_logo')}
                        className="hidden"
                        id="away-logo-upload"
                      />
                      <label 
                        htmlFor="away-logo-upload"
                        className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors"
                      >
                        <ImageIcon className="w-4 h-4" />
                        رفع شعار
                      </label>
                      {newMatch.away_team_logo && (
                        <img src={newMatch.away_team_logo} alt="Away Logo" className="w-10 h-10 object-contain rounded border border-slate-100" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">البطولة</label>
                    <input 
                      type="text"
                      list="comps-list"
                      className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="اسم البطولة"
                      value={newMatch.competition_name}
                      onChange={e => {
                        const comp = competitions.find(c => c.name === e.target.value);
                        setNewMatch({
                          ...newMatch, 
                          competition_name: e.target.value,
                          competition_logo: comp ? comp.logo_url : newMatch.competition_logo
                        });
                      }}
                    />
                    <datalist id="comps-list">
                      {competitions.map(c => <option key={c.id} value={c.name} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">شعار البطولة</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={e => handleMatchLogoUpload(e, 'competition_logo')}
                        className="hidden"
                        id="comp-logo-upload"
                      />
                      <label 
                        htmlFor="comp-logo-upload"
                        className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors"
                      >
                        <ImageIcon className="w-4 h-4" />
                        رفع شعار
                      </label>
                      {newMatch.competition_logo && (
                        <img src={newMatch.competition_logo} alt="Comp Logo" className="w-10 h-10 object-contain rounded border border-slate-100" />
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">تاريخ ووقت المباراة</label>
                  <input 
                    type="datetime-local" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newMatch.match_date}
                    onChange={e => setNewMatch({...newMatch, match_date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">الملعب</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="اسم الملعب"
                    value={newMatch.stadium}
                    onChange={e => setNewMatch({...newMatch, stadium: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">الحالة</label>
                  <select 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newMatch.status}
                    onChange={e => setNewMatch({...newMatch, status: e.target.value})}
                  >
                    <option value="scheduled">مجدولة</option>
                    <option value="live">مباشر</option>
                    <option value="finished">انتهت</option>
                  </select>
                </div>
                {editingId && (
                  <>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">أهداف المضيف</label>
                      <input 
                        type="number" 
                        className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                        value={newMatch.home_score}
                        onChange={e => setNewMatch({...newMatch, home_score: parseInt(e.target.value) || 0})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">أهداف الضيف</label>
                      <input 
                        type="number" 
                        className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                        value={newMatch.away_score}
                        onChange={e => setNewMatch({...newMatch, away_score: parseInt(e.target.value) || 0})}
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewMatch({ home_team_name: '', home_team_logo: '', away_team_name: '', away_team_logo: '', match_date: '', competition_name: '', competition_logo: '', stadium: '', status: 'scheduled', home_score: 0, away_score: 0 }); }} className="px-6 py-2 rounded-xl font-bold text-slate-500">إلغاء</button>
                <button 
                  onClick={handleSaveMatch} 
                  disabled={loading}
                  className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'تحديث المباراة' : 'حفظ المباراة'}
                </button>
              </div>
            </div>
          )}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">المباراة</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">البطولة</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">التاريخ</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">الحالة</th>
                  <th className="px-6 py-4 text-sm font-bold text-slate-500">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {matches.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold">
                      {m.home_team_name} {m.home_score} - {m.away_score} {m.away_team_name}
                    </td>
                    <td className="px-6 py-4 text-sm">{m.competition_name}</td>
                    <td className="px-6 py-4 text-sm">{new Date(m.match_date).toLocaleDateString('ar-EG')}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                        m.status === 'live' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {m.status === 'live' ? 'مباشر' : m.status === 'finished' ? 'انتهت' : 'مجدولة'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleEditMatch(m)} className="p-2 text-slate-400 hover:text-emerald-600"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteMatch(m.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'competitions' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">إدارة البطولات</h2>
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة بطولة
            </button>
          </div>

          {isAdding && (
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-emerald-100 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{editingId ? 'تعديل البطولة' : 'إضافة بطولة جديدة'}</h2>
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewComp({ name: '', country: '', type: 'league', logo_url: '' }); }}><X className="w-6 h-6 text-slate-400" /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">اسم البطولة</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newComp.name}
                    onChange={e => setNewComp({...newComp, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">الدولة</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newComp.country}
                    onChange={e => setNewComp({...newComp, country: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">النوع</label>
                  <select 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newComp.type}
                    onChange={e => setNewComp({...newComp, type: e.target.value})}
                  >
                    <option value="league">دوري</option>
                    <option value="cup">كأس</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">شعار البطولة</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setNewComp({ ...newComp, logo_url: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                      id="comp-tab-logo-upload"
                    />
                    <label 
                      htmlFor="comp-tab-logo-upload"
                      className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4" />
                      رفع شعار
                    </label>
                    {newComp.logo_url && (
                      <img src={newComp.logo_url} alt="Comp Logo" className="w-10 h-10 object-contain rounded border border-slate-100" />
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewComp({ name: '', country: '', type: 'league', logo_url: '' }); }} className="px-6 py-2 rounded-xl font-bold text-slate-500">إلغاء</button>
                <button 
                  onClick={handleSaveComp} 
                  disabled={loading}
                  className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'تحديث البطولة' : 'حفظ البطولة'}
                </button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {competitions.map(c => (
              <div key={c.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-xl p-2">
                    <img src={c.logo_url || `https://ui-avatars.com/api/?name=${c.name}`} alt={c.name} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="font-bold">{c.name}</h3>
                    <p className="text-xs text-slate-400">{c.country}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.type === 'league' && (
                    <button 
                      onClick={() => handleOpenStandings(c)}
                      className="p-2 text-slate-400 hover:text-blue-600" 
                      title="جدول الترتيب"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => handleEditComp(c)} className="p-2 text-slate-400 hover:text-emerald-600"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDeleteComp(c.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showStandingsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h2 className="text-xl font-bold">تعديل جدول الترتيب</h2>
                <p className="text-sm text-slate-500">{selectedComp?.name}</p>
              </div>
              <button onClick={() => setShowStandingsModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-6">
              <div className="min-w-[800px]">
                <table className="w-full text-right">
                  <thead>
                    <tr className="text-slate-400 text-sm border-b border-slate-100">
                      <th className="pb-4 font-bold text-center w-12">#</th>
                      <th className="pb-4 font-bold text-right">الفريق</th>
                      <th className="pb-4 font-bold text-center">لعب</th>
                      <th className="pb-4 font-bold text-center">فوز</th>
                      <th className="pb-4 font-bold text-center">تعادل</th>
                      <th className="pb-4 font-bold text-center">خسارة</th>
                      <th className="pb-4 font-bold text-center">له</th>
                      <th className="pb-4 font-bold text-center">عليه</th>
                      <th className="pb-4 font-bold text-center">نقاط</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {standingsData
                      .sort((a, b) => b.points - a.points || (b.gf - b.ga) - (a.gf - a.ga))
                      .map((row, idx) => (
                      <tr key={row.team_id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-4 font-bold text-slate-800">{row.team_name}</td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                            value={row.played}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].played = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                            value={row.won}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].won = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                            value={row.drawn}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].drawn = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                            value={row.lost}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].lost = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                            value={row.gf}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].gf = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                            value={row.ga}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].ga = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                        <td className="py-4 px-2">
                          <input 
                            type="number" 
                            className="w-16 p-2 text-center border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-emerald-600"
                            value={row.points}
                            onChange={(e) => {
                              const newData = [...standingsData];
                              const targetIdx = newData.findIndex(item => item.team_id === row.team_id);
                              newData[targetIdx].points = parseInt(e.target.value) || 0;
                              setStandingsData(newData);
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-4">
              <button onClick={() => setShowStandingsModal(false)} className="px-6 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors">إلغاء</button>
              <button 
                onClick={handleSaveStandings}
                disabled={loading}
                className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-emerald-200"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                حفظ التغييرات
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">إدارة الفرق</h2>
            <button 
              onClick={() => { setIsAdding(true); setEditingId(null); setNewTeam({ name: '', logo_url: '', competition_id: '', stadium: '', coach: '', founded_year: '' }); }}
              className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              إضافة فريق
            </button>
          </div>

          {isAdding && (
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-emerald-100 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{editingId ? 'تعديل الفريق' : 'إضافة فريق جديد'}</h2>
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewTeam({ name: '', logo_url: '', competition_id: '', stadium: '', coach: '', founded_year: '' }); }}><X className="w-6 h-6 text-slate-400" /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">اسم الفريق</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newTeam.name}
                    onChange={e => setNewTeam({...newTeam, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">البطولة</label>
                  <select 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newTeam.competition_id}
                    onChange={e => setNewTeam({...newTeam, competition_id: e.target.value})}
                  >
                    <option value="">اختر البطولة</option>
                    {competitions.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">الملعب</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newTeam.stadium}
                    onChange={e => setNewTeam({...newTeam, stadium: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">المدرب</label>
                  <input 
                    type="text" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newTeam.coach}
                    onChange={e => setNewTeam({...newTeam, coach: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">سنة التأسيس</label>
                  <input 
                    type="number" 
                    className="w-full p-3 rounded-xl border border-slate-200 outline-none"
                    value={newTeam.founded_year}
                    onChange={e => setNewTeam({...newTeam, founded_year: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">شعار الفريق</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setNewTeam({ ...newTeam, logo_url: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                      id="team-logo-upload"
                    />
                    <label 
                      htmlFor="team-logo-upload"
                      className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-emerald-100"
                    >
                      <ImageIcon className="w-4 h-4" />
                      رفع شعار
                    </label>
                    {newTeam.logo_url && (
                      <img src={newTeam.logo_url} alt="Team Logo" className="w-10 h-10 object-contain rounded border border-slate-100" />
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewTeam({ name: '', logo_url: '', competition_id: '', stadium: '', coach: '', founded_year: '' }); }} className="px-6 py-2 rounded-xl font-bold text-slate-500">إلغاء</button>
                <button 
                  onClick={handleSaveTeam} 
                  disabled={loading}
                  className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'تحديث الفريق' : 'حفظ الفريق'}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map(t => (
              <div key={t.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-xl p-2">
                    <img src={t.logo_url || `https://ui-avatars.com/api/?name=${t.name}`} alt={t.name} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="font-bold">{t.name}</h3>
                    <p className="text-xs text-slate-400">{t.competition_name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleEditTeam(t)} className="p-2 text-slate-400 hover:text-emerald-600"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDeleteTeam(t.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6">إعدادات الموقع</h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">اسم الموقع</label>
                <input type="text" className="w-full p-3 rounded-xl border border-slate-200 outline-none" defaultValue="يلا بينا" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">البريد الإلكتروني للتواصل</label>
                <input type="email" className="w-full p-3 rounded-xl border border-slate-200 outline-none" defaultValue="contact@yallabina.com" />
              </div>
            </div>
            <div className="flex justify-end">
              <button className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-700 transition-colors">
                حفظ الإعدادات
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
