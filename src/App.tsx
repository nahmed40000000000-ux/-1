import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Home, Trophy, Calendar, User, Settings, Menu, X, Bell } from "lucide-react";
import { useState, useEffect } from "react";
import HomePage from "./pages/HomePage";
import FixturesPage from "./pages/FixturesPage";
import MatchPage from "./pages/MatchPage";
import AdminPage from "./pages/AdminPage";
import NewsDetailPage from "./pages/NewsDetailPage";
import CompetitionPage from "./pages/CompetitionPage";
import LeaguesPage from "./pages/LeaguesPage";
import NewsPage from "./pages/NewsPage";
import TeamPage from "./pages/TeamPage";
import PlayerPage from "./pages/PlayerPage";
import StaticPage from "./pages/StaticPage";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-emerald-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-emerald-500 p-1.5 rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">يلا بينا</span>
            </Link>
            <div className="hidden md:block">
              <div className="flex items-baseline space-x-4 space-x-reverse">
                <Link to="/" className="hover:bg-emerald-800 px-3 py-2 rounded-md text-sm font-medium">الرئيسية</Link>
                <Link to="/fixtures" className="hover:bg-emerald-800 px-3 py-2 rounded-md text-sm font-medium">المباريات</Link>
                <Link to="/leagues" className="hover:bg-emerald-800 px-3 py-2 rounded-md text-sm font-medium">الدوريات</Link>
                <Link to="/news" className="hover:bg-emerald-800 px-3 py-2 rounded-md text-sm font-medium">الأخبار</Link>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <button className="p-2 hover:bg-emerald-800 rounded-full">
              <Bell className="w-5 h-5" />
            </button>
            <Link to="/admin" className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              لوحة التحكم
            </Link>
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-md hover:bg-emerald-800">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-emerald-800 px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-emerald-700">الرئيسية</Link>
          <Link to="/fixtures" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-emerald-700">المباريات</Link>
          <Link to="/leagues" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-emerald-700">الدوريات</Link>
          <Link to="/news" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-emerald-700">الأخبار</Link>
          <Link to="/admin" className="block px-3 py-2 rounded-md text-base font-medium bg-emerald-600 mt-4 text-center">لوحة التحكم</Link>
        </div>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Router>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/fixtures" element={<FixturesPage />} />
            <Route path="/leagues" element={<LeaguesPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/match/:id" element={<MatchPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/competition/:id" element={<CompetitionPage />} />
            <Route path="/team/:id" element={<TeamPage />} />
            <Route path="/player/:id" element={<PlayerPage />} />
            <Route path="/page/:slug" element={<StaticPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<div className="text-center py-20">الصفحة غير موجودة</div>} />
          </Routes>
        </main>
        <footer className="bg-emerald-900 text-emerald-100/60 py-16 border-t border-emerald-800">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-right">
              {/* Brand Section */}
              <div className="space-y-6">
                <div className="flex justify-center md:justify-start items-center gap-2 text-white">
                  <Trophy className="w-8 h-8 text-emerald-400" />
                  <span className="text-2xl font-black">يلا بينا</span>
                </div>
                <p className="text-sm leading-relaxed max-w-sm mx-auto md:mx-0">تغطية شاملة ومباشرة لكل أحداث كرة القدم العالمية والعربية. نحن هنا لنبقيك في قلب الحدث.</p>
                <div className="flex justify-center md:justify-start gap-6">
                  <a href="#" className="hover:text-white transition-colors">فيسبوك</a>
                  <a href="#" className="hover:text-white transition-colors">تويتر</a>
                  <a href="#" className="hover:text-white transition-colors">إنستغرام</a>
                </div>
              </div>

              {/* Quick Links Section */}
              <div className="space-y-6">
                <h3 className="text-xl font-black text-white">روابط سريعة</h3>
                <ul className="space-y-3">
                  <li><Link to="/page/about" className="hover:text-white transition-colors">من نحن</Link></li>
                  <li><Link to="/page/branches" className="hover:text-white transition-colors">الفروع</Link></li>
                  <li><Link to="/page/jobs" className="hover:text-white transition-colors">الوظائف</Link></li>
                  <li><Link to="/page/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link></li>
                  <li><Link to="/page/terms" className="hover:text-white transition-colors">الشروط والأحكام</Link></li>
                </ul>
              </div>

              {/* Newsletter Section */}
              <div className="space-y-6">
                <h3 className="text-xl font-black text-white">اشترك في النشرة</h3>
                <p className="text-sm">احصل على آخر الأخبار والنتائج مباشرة في بريدك.</p>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    placeholder="بريدك الإلكتروني" 
                    className="bg-emerald-800/50 border border-emerald-700 rounded-xl px-4 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-emerald-500 flex-1"
                  />
                  <button className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-400 transition-colors">اشترك</button>
                </div>
              </div>
            </div>
            
            <div className="mt-16 pt-8 border-t border-emerald-800 text-center text-sm">
              <p>© {new Date().getFullYear()} يلا بينا. جميع الحقوق محفوظة.</p>
            </div>
          </div>
        </footer>
      </Router>
    </div>
  );
}
