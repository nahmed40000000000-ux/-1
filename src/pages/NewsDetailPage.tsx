import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, Clock, ChevronRight, Share2, MessageCircle } from "lucide-react";
import { motion } from "motion/react";

interface News {
  id: number;
  title: string;
  summary: string;
  content: string;
  image_url: string;
  is_breaking: boolean;
  created_at: string;
}

export default function NewsDetailPage() {
  const { id } = useParams();
  const [article, setArticle] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/news/${id}`)
      .then(res => res.json())
      .then(data => {
        setArticle(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="text-center py-20">جاري تحميل الخبر...</div>;
  if (!article) return <div className="text-center py-20">الخبر غير موجود</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="space-y-4">
        <Link to="/" className="text-emerald-600 font-bold flex items-center gap-1 text-sm">
          <ChevronRight className="w-4 h-4" /> العودة للرئيسية
        </Link>
        <h1 className="text-3xl md:text-5xl font-black leading-tight">{article.title}</h1>
        <div className="flex items-center gap-6 text-slate-400 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {new Date(article.created_at).toLocaleDateString('ar-EG')}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {new Date(article.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>

      <div className="relative rounded-3xl overflow-hidden shadow-2xl">
        <img 
          src={article.image_url || "https://picsum.photos/seed/news/1200/600"} 
          alt={article.title}
          className="w-full aspect-video object-cover"
          referrerPolicy="no-referrer"
        />
        {article.is_breaking && (
          <div className="absolute top-6 right-6 bg-red-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">
            عاجل
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3 space-y-6">
          <p className="text-xl text-slate-600 font-medium leading-relaxed border-r-4 border-emerald-500 pr-6">
            {article.summary}
          </p>
          <div className="text-lg text-slate-800 leading-loose whitespace-pre-wrap">
            {article.content}
          </div>
          
          <div className="pt-12 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors text-sm font-bold">
                <Share2 className="w-4 h-4" /> مشاركة
              </button>
              <button className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors text-sm font-bold">
                <MessageCircle className="w-4 h-4" /> تعليق
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-50 p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-lg">أخبار ذات صلة</h3>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="group cursor-pointer">
                  <div className="text-xs text-emerald-600 font-bold mb-1">منذ ساعتين</div>
                  <h4 className="font-bold text-sm group-hover:text-emerald-600 transition-colors line-clamp-2">
                    عنوان خبر آخر متعلق بنفس الموضوع الرياضي الهام
                  </h4>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
