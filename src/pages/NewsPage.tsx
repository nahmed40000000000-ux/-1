import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Newspaper, ChevronLeft, Clock } from "lucide-react";

interface News {
  id: number;
  title: string;
  summary: string;
  image_url: string;
  is_breaking: boolean;
  created_at: string;
}

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/news")
      .then(res => res.json())
      .then(data => {
        setNews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20">جاري تحميل الأخبار...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Newspaper className="w-8 h-8 text-emerald-500" />
          آخر الأخبار الرياضية
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news.map((item) => (
          <Link 
            key={item.id} 
            to={`/news/${item.id}`}
            className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:border-emerald-200 transition-all group"
          >
            <div className="relative aspect-video overflow-hidden">
              <img 
                src={item.image_url || `https://picsum.photos/seed/news${item.id}/800/400`} 
                alt={item.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              {item.is_breaking && (
                <div className="absolute top-4 right-4 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">
                  عاجل
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-3">
                <Clock className="w-3 h-3" />
                <span>{new Date(item.created_at).toLocaleDateString('ar-EG')}</span>
              </div>
              <h2 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                {item.title}
              </h2>
              <p className="text-slate-500 text-sm line-clamp-3 mb-6">
                {item.summary}
              </p>
              <div className="flex items-center text-emerald-600 font-bold text-sm">
                اقرأ التفاصيل
                <ChevronLeft className="w-4 h-4 mr-1 group-hover:mr-2 transition-all" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {news.length === 0 && (
        <div className="bg-white rounded-3xl p-20 text-center shadow-sm">
          <Newspaper className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-800">لا توجد أخبار حالياً</h3>
        </div>
      )}
    </div>
  );
}
