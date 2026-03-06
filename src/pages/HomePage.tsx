import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, ChevronLeft, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

interface News {
  id: number;
  title: string;
  summary: string;
  image_url: string;
  is_breaking: boolean;
  type: string;
  created_at: string;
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
}

export default function HomePage() {
  const [news, setNews] = useState<News[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newsRes, matchesRes] = await Promise.all([
          fetch("/api/news"),
          fetch("/api/matches?date=" + new Date().toISOString().split('T')[0])
        ]);
        const newsData = await newsRes.json();
        const matchesData = await matchesRes.json();
        setNews(newsData);
        setMatches(matchesData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const breakingNews = news.filter(n => n.is_breaking);
  const blogs = news.filter(n => n.type === 'blog');
  const regularNews = news.filter(n => n.type === 'news' && !n.is_breaking);
  const featuredNews = regularNews[0] || news[0];
  const otherNews = regularNews.slice(1, 5);

  if (loading) {
    return <div className="text-center py-20">جاري التحميل...</div>;
  }

  return (
    <div className="space-y-12">
      {/* Breaking News Ticker */}
      {breakingNews.length > 0 && (
        <div className="breaking-news-ticker rounded-2xl shadow-sm overflow-hidden">
          <div className="ticker-content">
            {breakingNews.map(n => (
              <Link key={n.id} to={`/news/${n.id}`} className="mx-8 font-bold hover:text-emerald-200 transition-colors">
                عاجل: {n.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main News & News Grid */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black border-r-4 border-emerald-500 pr-4">أبرز الأخبار</h2>
              <Link to="/news" className="text-emerald-600 text-sm font-bold">كل الأخبار</Link>
            </div>
            
            {featuredNews && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-3xl overflow-hidden shadow-2xl group cursor-pointer mb-8"
              >
                <Link to={`/news/${featuredNews.id}`}>
                  <img 
                    src={featuredNews.image_url || "https://picsum.photos/seed/news/800/400"} 
                    alt={featuredNews.title}
                    className="w-full h-[450px] object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-900/40 to-transparent" />
                  <div className="absolute bottom-0 p-10 text-white">
                    <span className="bg-emerald-500 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-6 inline-block">خبر رئيسي</span>
                    <h1 className="text-4xl font-black mb-4 leading-tight group-hover:text-emerald-400 transition-colors">{featuredNews.title}</h1>
                    <p className="text-emerald-100/80 text-lg line-clamp-2 max-w-2xl">{featuredNews.summary}</p>
                  </div>
                </Link>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {otherNews.map(n => (
                <Link key={n.id} to={`/news/${n.id}`} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-emerald-100 border border-transparent transition-all group">
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={n.image_url || `https://picsum.photos/seed/news${n.id}/400/200`} 
                      alt={n.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-black text-xl mb-3 line-clamp-2 group-hover:text-emerald-600 transition-colors">{n.title}</h3>
                    <p className="text-slate-500 text-sm line-clamp-2 mb-6">{n.summary}</p>
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>{new Date(n.created_at).toLocaleDateString('ar-EG')}</span>
                      <span className="text-emerald-600">اقرأ المزيد</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Blogs Section */}
          {blogs.length > 0 && (
            <section className="bg-emerald-900 rounded-[40px] p-10 text-white">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-emerald-500" />
                  المدونات والتحليلات
                </h2>
                <Link to="/news" className="text-emerald-400 text-sm font-bold">استكشف المزيد</Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {blogs.slice(0, 4).map(blog => (
                  <Link key={blog.id} to={`/news/${blog.id}`} className="flex gap-6 group">
                    <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden border border-white/10">
                      <img src={blog.image_url} alt={blog.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="space-y-2">
                      <span className="text-emerald-500 text-[10px] font-black uppercase tracking-widest">مقالة</span>
                      <h3 className="font-bold text-lg leading-tight group-hover:text-emerald-400 transition-colors line-clamp-2">{blog.title}</h3>
                      <p className="text-emerald-100/60 text-xs line-clamp-1">{blog.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar: Today's Matches */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl shadow-sm p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-black flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-500" />
                مباريات اليوم
              </h2>
              <Link to="/fixtures" className="text-emerald-600 text-sm font-bold">الكل</Link>
            </div>
            
            <div className="space-y-6">
              {matches.length > 0 ? matches.map(m => (
                <Link 
                  key={m.id} 
                  to={`/match/${m.id}`}
                  className="block p-5 rounded-3xl border border-slate-50 hover:border-emerald-100 hover:bg-emerald-50/30 transition-all group"
                >
                  <div className="text-[10px] text-slate-400 mb-3 text-center uppercase tracking-widest font-black group-hover:text-emerald-600 transition-colors">
                    {m.competition_name}
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col items-center flex-1 gap-2">
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center p-2 group-hover:bg-white transition-colors">
                        <img src={m.home_team_logo || `https://ui-avatars.com/api/?name=${m.home_team_name}`} alt={m.home_team_name} className="w-full h-full object-contain" />
                      </div>
                      <span className="text-[11px] font-black text-center line-clamp-1">{m.home_team_name}</span>
                    </div>
                    
                    <div className="flex flex-col items-center gap-1">
                      {m.status === 'finished' ? (
                        <div className="text-2xl font-black flex gap-2 tracking-tighter">
                          <span>{m.home_score}</span>
                          <span className="text-slate-200">-</span>
                          <span>{m.away_score}</span>
                        </div>
                      ) : (
                        <div className="bg-emerald-900 text-white px-3 py-1 rounded-xl text-xs font-black">
                          {new Date(m.match_date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                      <span className={`text-[9px] font-black uppercase tracking-widest ${m.status === 'live' ? 'text-red-600 animate-pulse' : 'text-slate-400'}`}>
                        {m.status === 'live' ? 'مباشر' : m.status === 'finished' ? 'انتهت' : 'لم تبدأ'}
                      </span>
                    </div>

                    <div className="flex flex-col items-center flex-1 gap-2">
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center p-2 group-hover:bg-white transition-colors">
                        <img src={m.away_team_logo || `https://ui-avatars.com/api/?name=${m.away_team_name}`} alt={m.away_team_name} className="w-full h-full object-contain" />
                      </div>
                      <span className="text-[11px] font-black text-center line-clamp-1">{m.away_team_name}</span>
                    </div>
                  </div>
                </Link>
              )) : (
                <div className="text-center py-12 text-slate-400 text-sm italic bg-slate-50 rounded-3xl">لا توجد مباريات اليوم</div>
              )}
            </div>
          </div>

          {/* Trending Section */}
          <div className="bg-emerald-600 rounded-[40px] p-8 text-white shadow-xl shadow-emerald-200">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              الأكثر تداولاً
            </h3>
            <ul className="space-y-4">
              {[
                { id: 1, tag: "سوق الانتقالات الصيفية" },
                { id: 2, tag: "ترتيب الدوري الإنجليزي" },
                { id: 3, tag: "دوري أبطال أوروبا" }
              ].map(item => (
                <li key={item.id} className="flex gap-4 items-center group cursor-pointer">
                  <span className="text-2xl font-black opacity-30 group-hover:opacity-100 transition-opacity">0{item.id}</span>
                  <span className="font-bold text-sm group-hover:translate-x-[-4px] transition-transform">{item.tag}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
