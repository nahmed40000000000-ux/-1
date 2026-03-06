import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("kora.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT,
    content TEXT,
    image_url TEXT,
    type TEXT DEFAULT 'news', -- news, blog
    is_breaking BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS competitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    country TEXT,
    logo_url TEXT,
    type TEXT -- league, cup
  );

  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    logo_url TEXT,
    competition_id INTEGER,
    stadium TEXT,
    coach TEXT,
    founded_year INTEGER,
    FOREIGN KEY (competition_id) REFERENCES competitions(id)
  );

  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    team_id INTEGER,
    number INTEGER,
    position TEXT,
    nationality TEXT,
    image_url TEXT,
    FOREIGN KEY (team_id) REFERENCES teams(id)
  );

  CREATE TABLE IF NOT EXISTS standings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    competition_id INTEGER,
    team_id INTEGER,
    played INTEGER DEFAULT 0,
    won INTEGER DEFAULT 0,
    drawn INTEGER DEFAULT 0,
    lost INTEGER DEFAULT 0,
    gf INTEGER DEFAULT 0,
    ga INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    FOREIGN KEY (competition_id) REFERENCES competitions(id),
    FOREIGN KEY (team_id) REFERENCES teams(id)
  );

  CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    home_team_id INTEGER,
    away_team_id INTEGER,
    home_score INTEGER DEFAULT 0,
    away_score INTEGER DEFAULT 0,
    match_date DATETIME,
    status TEXT DEFAULT 'scheduled', -- scheduled, live, finished
    competition_id INTEGER,
    stadium TEXT,
    FOREIGN KEY (home_team_id) REFERENCES teams(id),
    FOREIGN KEY (away_team_id) REFERENCES teams(id),
    FOREIGN KEY (competition_id) REFERENCES competitions(id)
  );

  CREATE TABLE IF NOT EXISTS match_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_id INTEGER,
    minute INTEGER,
    type TEXT, -- goal, card, substitution
    player_name TEXT,
    team_id INTEGER,
    FOREIGN KEY (match_id) REFERENCES matches(id)
  );
`);

// Seed Data
const seedData = (force = false) => {
  const newsCount = db.prepare("SELECT COUNT(*) as count FROM news").get() as { count: number };
  if (newsCount.count > 0 && !force) return;

  console.log("Seeding database...");

  if (force) {
    db.exec("DELETE FROM match_events");
    db.exec("DELETE FROM matches");
    db.exec("DELETE FROM standings");
    db.exec("DELETE FROM players");
    db.exec("DELETE FROM teams");
    db.exec("DELETE FROM competitions");
    db.exec("DELETE FROM news");
  }

  // 1. Competitions
  const comps = [
    ["الدوري الإسباني", "إسبانيا", "league", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/LaLiga_logo_2023.svg/1200px-LaLiga_logo_2023.svg.png"],
    ["الدوري الإنجليزي", "إنجلترا", "league", "https://upload.wikimedia.org/wikipedia/en/thumb/f/f2/Premier_League_Logo.svg/1200px-Premier_League_Logo.svg.png"],
    ["دوري أبطال أوروبا", "أوروبا", "cup", "https://upload.wikimedia.org/wikipedia/en/thumb/b/bf/UEFA_Champions_League_logo_2.svg/1200px-UEFA_Champions_League_logo_2.svg.png"],
    ["الدوري المصري", "مصر", "league", "https://upload.wikimedia.org/wikipedia/en/thumb/0/0d/Egyptian_Premier_League_logo.svg/1200px-Egyptian_Premier_League_logo.svg.png"],
    ["الدوري السعودي", "السعودية", "league", "https://upload.wikimedia.org/wikipedia/en/thumb/4/4b/Saudi_Professional_League_logo.svg/1200px-Saudi_Professional_League_logo.svg.png"],
    ["الدوري الإيطالي", "إيطاليا", "league", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Serie_A_logo_2022.svg/1200px-Serie_A_logo_2022.svg.png"],
    ["الدوري الفرنسي", "فرنسا", "league", "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Ligue_1_Uber_Eats_logo.svg/1200px-Ligue_1_Uber_Eats_logo.svg.png"],
    ["الدوري الألماني", "ألمانيا", "league", "https://upload.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_%282017%29.svg/1200px-Bundesliga_logo_%282017%29.svg.png"]
  ];
  const compIds = comps.map(c => db.prepare("INSERT INTO competitions (name, country, type, logo_url) VALUES (?, ?, ?, ?)").run(...c).lastInsertRowid);

  // 2. Teams
  const teamsData = [
    // La Liga (compIds[0])
    ["ريال مدريد", compIds[0], "سانتياغو برنابيو", "كارلو أنشيلوتي", 1902],
    ["برشلونة", compIds[0], "كامب نو", "هانسي فليك", 1899],
    ["أتلتيكو مدريد", compIds[0], "سيفيتاس ميتروبوليتانو", "دييغو سيميوني", 1903],
    ["إشبيلية", compIds[0], "رامون سانشيز بيزخوان", "كيكي فلوريس", 1890],
    ["ريال سوسيداد", compIds[0], "أنويتا", "إيمانول ألغواصيل", 1909],
    ["فيلات ريال", compIds[0], "لاسيراميكا", "مارسيلينو", 1923],
    ["أتلتيك بيلباو", compIds[0], "سان ماميس", "إرنستو فالفيردي", 1898],
    ["جيرونا", compIds[0], "مونتيليفي", "ميشيل", 1930],
    ["فالنسيا", compIds[0], "ميستايا", "روبن باراخا", 1919],
    ["ريال بيتيس", compIds[0], "بينيتو فيامارين", "مانويل بيلغريني", 1907],
    ["أوساسونا", compIds[0], "إل سادار", "فيسنتي مورينو", 1920],
    ["سيلتا فيغو", compIds[0], "بالايدوس", "كلاوديو جيرالديز", 1923],

    // Premier League (compIds[1])
    ["مانشستر سيتي", compIds[1], "الاتحاد", "بيب غوارديولا", 1880],
    ["ليفربول", compIds[1], "أنفيلد", "أرني سلوت", 1892],
    ["أرسنال", compIds[1], "الإمارات", "ميكيل أرتيتا", 1886],
    ["مانشستر يونايتد", compIds[1], "أولد ترافورد", "إريك تين هاج", 1878],
    ["تشيلسي", compIds[1], "ستامفورد بريدج", "إنزو ماريسكا", 1905],
    ["توتنهام", compIds[1], "توتنهام هوتسبير", "أنجي بوستيكوجلو", 1882],
    ["أستون فيلا", compIds[1], "فيلا بارك", "أوناي إيمري", 1874],
    ["نيوكاسل يونايتد", compIds[1], "سانت جيمس بارك", "إيدي هاو", 1892],
    ["برايتون", compIds[1], "أميكس", "فابيان هورزيلر", 1901],
    ["وست هام", compIds[1], "لندن الأولمبي", "جولين لوبيتيغي", 1895],
    ["إيفرتون", compIds[1], "غوديسون بارك", "شون دايش", 1878],
    ["ليستر سيتي", compIds[1], "كينغ باور", "ستيف كوبر", 1884],

    // Egyptian League (compIds[3])
    ["الأهلي", compIds[3], "ستاد القاهرة", "مارسيل كولر", 1907],
    ["الزمالك", compIds[3], "ستاد القاهرة", "جوزيه غوميز", 1911],
    ["بيراميدز", compIds[3], "الدفاع الجوي", "كرونوسلاف يورشيتش", 2008],
    ["المصري البورسعيدي", compIds[3], "ستاد برج العرب", "علي ماهر", 1920],
    ["الاتحاد السكندري", compIds[3], "ستاد الإسكندرية", "بابا فاسيليو", 1914],
    ["الإسماعيلي", compIds[3], "ستاد الإسماعيلية", "إيهاب جلال", 1924],
    ["سموحة", compIds[3], "ستاد الإسكندرية", "أحمد سامي", 1949],
    ["مودرن فيوتشر", compIds[3], "ستاد القاهرة", "طلعت يوسف", 2011],
    ["سيراميكا كليوباترا", compIds[3], "ستاد المقاولون العرب", "أيمن الرمادي", 2006],
    ["المقاولون العرب", compIds[3], "ستاد عثمان أحمد عثمان", "محمد عودة", 1973],
    ["إنبي", compIds[3], "ستاد بتروسبورت", "سيد ياسين", 1942],
    ["طلائع الجيش", compIds[3], "ستاد جهاز الرياضة", "عبد الحميد بسيوني", 1997],
    ["البنك الأهلي", compIds[3], "ستاد القاهرة", "طارق مصطفى", 1951],
    ["الجونة", compIds[3], "ستاد خالد بشارة", "علاء عبد العال", 2003],

    // Saudi League (compIds[4])
    ["الهلال", compIds[4], "المملكة أرينا", "جورجي جيسوس", 1957],
    ["النصر", compIds[4], "الأول بارك", "ستيفانو بيولي", 1955],
    ["الاتحاد", compIds[4], "الجوهرة المشعة", "لوران بلان", 1927],
    ["الأهلي السعودي", compIds[4], "الجوهرة المشعة", "ماتياس يايسله", 1937],
    ["الاتفاق", compIds[4], "ستاد الأمير محمد بن فهد", "ستيفن جيرارد", 1944],
    ["الشباب", compIds[4], "ستاد الأمير فيصل بن فهد", "فيتور بيريرا", 1947],
    ["التعاون", compIds[4], "ستاد مدينة الملك عبد الله", "رودولفو أروابارينا", 1956],
    ["القادسية", compIds[4], "ستاد مدينة الأمير سعود بن جلوي", "ميشيل غونزاليس", 1967],
    ["الفتح", compIds[4], "ستاد مدينة الأمير عبد الله بن جلوي", "ينس غوستافسون", 1958],
    ["الرياض", compIds[4], "ستاد الأمير فيصل بن فهد", "صبري لموشي", 1953],

    // Serie A (compIds[5])
    ["يوفنتوس", compIds[5], "أليانز ستاديوم", "تياغو موتا", 1897],
    ["إنتر ميلان", compIds[5], "سان سيرو", "سيموني إنزاغي", 1908],
    ["ميلان", compIds[5], "سان سيرو", "باولو فونسيكا", 1899],
    ["نابولي", compIds[5], "دييغو مارادونا", "أنطونيو كونتي", 1926],

    // Ligue 1 (compIds[6])
    ["باريس سان جيرمان", compIds[6], "بارك دي برانس", "لويس إنريكي", 1970],
    ["مارسيليا", compIds[6], "فيلودروم", "روبرتو دي زيربي", 1899],

    // Bundesliga (compIds[7])
    ["بايرن ميونخ", compIds[7], "أليانز أرينا", "فينسنت كومباني", 1900],
    ["بوروسيا دورتموند", compIds[7], "سيغنال إيدونا بارك", "نوري شاهين", 1909],
    ["باير ليفركوزن", compIds[7], "باي أرينا", "تشابي ألونسو", 1904]
  ];
  const teamIds = teamsData.map(t => db.prepare("INSERT INTO teams (name, competition_id, stadium, coach, founded_year) VALUES (?, ?, ?, ?, ?)").run(...t).lastInsertRowid);

  // 3. Players (Sample)
  const playersData = [
    ["فينيسيوس جونيور", teamIds[0], 7, "مهاجم", "البرازيل"],
    ["جود بيلينغهام", teamIds[0], 5, "وسط", "إنجلترا"],
    ["روبرت ليفاندوفسكي", teamIds[1], 9, "مهاجم", "بولندا"],
    ["لامين يامال", teamIds[1], 19, "مهاجم", "إسبانيا"],
    ["محمد صلاح", teamIds[9], 11, "مهاجم", "مصر"],
    ["إيرلينغ هالاند", teamIds[8], 9, "مهاجم", "النرويج"],
    ["وسام أبو علي", teamIds[16], 9, "مهاجم", "فلسطين"],
    ["أحمد سيد زيزو", teamIds[17], 10, "مهاجم", "مصر"]
  ];
  playersData.forEach(p => db.prepare("INSERT INTO players (name, team_id, number, position, nationality) VALUES (?, ?, ?, ?, ?)").run(...p));

  // 4. Standings (Initial)
  teamIds.forEach((tid, idx) => {
    const cid = teamsData[idx][1] as number;
    db.prepare("INSERT INTO standings (competition_id, team_id, played, won, drawn, lost, gf, ga, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
      cid, tid, 20, 15, 3, 2, 45, 15, 48
    );
  });

  // 5. News & Blogs (20 Articles)
  for (let i = 1; i <= 20; i++) {
    const type = i % 4 === 0 ? 'blog' : 'news';
    db.prepare("INSERT INTO news (title, summary, content, is_breaking, image_url, type) VALUES (?, ?, ?, ?, ?, ?)").run(
      type === 'blog' ? `مقالة تحليلية: ${i}` : `خبر رياضي هام رقم ${i}`,
      `هذا ملخص للمحتوى رقم ${i} الذي يتناول أحداثاً هامة في الساحة الكروية.`,
      `هذا هو المحتوى الكامل رقم ${i}. يتضمن تفاصيل دقيقة وتحليلات فنية حول الأحداث الأخيرة...`,
      (i <= 3 && type === 'news') ? 1 : 0,
      `https://picsum.photos/seed/news${i}/800/400`,
      type
    );
  }

  // 6. Matches (50 Matches)
  const statuses = ['finished', 'live', 'scheduled'];
  for (let i = 0; i < 50; i++) {
    const hIdx = Math.floor(Math.random() * teamIds.length);
    let aIdx = Math.floor(Math.random() * teamIds.length);
    while (aIdx === hIdx) aIdx = Math.floor(Math.random() * teamIds.length);
    
    const hId = teamIds[hIdx];
    const aId = teamIds[aIdx];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const date = new Date();
    
    // Ensure at least 10 matches for TODAY
    if (i < 10) {
      // Keep today
    } else {
      date.setDate(date.getDate() + (Math.floor(Math.random() * 10) - 5)); // -5 to +5 days
    }

    db.prepare("INSERT INTO matches (home_team_id, away_team_id, home_score, away_score, match_date, status, competition_id, stadium) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      hId, aId, 
      status === 'scheduled' ? 0 : Math.floor(Math.random() * 4),
      status === 'scheduled' ? 0 : Math.floor(Math.random() * 4),
      date.toISOString(),
      status,
      teamsData[hIdx][1],
      teamsData[hIdx][2]
    );
  }
};

seedData();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // --- API Endpoints ---

  // News
  app.get("/api/news", (req, res) => {
    const news = db.prepare("SELECT * FROM news ORDER BY created_at DESC").all();
    res.json(news);
  });

  app.get("/api/news/:id", (req, res) => {
    const article = db.prepare("SELECT * FROM news WHERE id = ?").get(req.params.id);
    if (!article) return res.status(404).json({ error: "News not found" });
    res.json(article);
  });

  app.post("/api/news", (req, res) => {
    const { title, summary, content, image_url, is_breaking, type } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });

    const info = db.prepare(`
      INSERT INTO news (title, summary, content, image_url, is_breaking, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(title, summary, content, image_url, is_breaking ? 1 : 0, type || 'news');

    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/news/:id", (req, res) => {
    const { title, summary, content, image_url, is_breaking, type } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });

    db.prepare(`
      UPDATE news 
      SET title = ?, summary = ?, content = ?, image_url = ?, is_breaking = ?, type = ?
      WHERE id = ?
    `).run(title, summary, content, image_url, is_breaking ? 1 : 0, type || 'news', req.params.id);

    res.json({ success: true });
  });

  app.delete("/api/news/:id", (req, res) => {
    db.prepare("DELETE FROM news WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Matches
  app.get("/api/matches", (req, res) => {
    const { date, competition, team } = req.query;
    let query = `
      SELECT m.*, 
             t1.name as home_team_name, t1.logo_url as home_team_logo,
             t2.name as away_team_name, t2.logo_url as away_team_logo,
             c.name as competition_name
      FROM matches m
      JOIN teams t1 ON m.home_team_id = t1.id
      JOIN teams t2 ON m.away_team_id = t2.id
      JOIN competitions c ON m.competition_id = c.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    if (date) {
      query += " AND date(m.match_date) = date(?)";
      params.push(date);
    }
    if (competition) {
      query += " AND m.competition_id = ?";
      params.push(competition);
    }
    if (team) {
      query += " AND (m.home_team_id = ? OR m.away_team_id = ?)";
      params.push(team, team);
    }
    
    query += " ORDER BY m.match_date ASC";
    const matches = db.prepare(query).all(...params);
    res.json(matches);
  });

  app.post("/api/matches", (req, res) => {
    const { 
      home_team_name, home_team_logo, 
      away_team_name, away_team_logo, 
      competition_name, competition_logo,
      match_date, status, stadium 
    } = req.body;

    try {
      // 1. Find or Create Competition
      let comp = db.prepare("SELECT id FROM competitions WHERE name = ?").get(competition_name) as { id: number } | undefined;
      let competition_id: number;
      
      if (!comp) {
        const info = db.prepare("INSERT INTO competitions (name, logo_url) VALUES (?, ?)").run(competition_name, competition_logo);
        competition_id = info.lastInsertRowid as number;
      } else {
        competition_id = comp.id;
        if (competition_logo) {
          db.prepare("UPDATE competitions SET logo_url = ? WHERE id = ?").run(competition_logo, competition_id);
        }
      }

      // 2. Find or Create Home Team
      let hTeam = db.prepare("SELECT id FROM teams WHERE name = ?").get(home_team_name) as { id: number } | undefined;
      let home_team_id: number;
      if (!hTeam) {
        const info = db.prepare("INSERT INTO teams (name, logo_url, competition_id) VALUES (?, ?, ?)").run(home_team_name, home_team_logo, competition_id);
        home_team_id = info.lastInsertRowid as number;
      } else {
        home_team_id = hTeam.id;
        if (home_team_logo) {
          db.prepare("UPDATE teams SET logo_url = ? WHERE id = ?").run(home_team_logo, home_team_id);
        }
      }

      // 3. Find or Create Away Team
      let aTeam = db.prepare("SELECT id FROM teams WHERE name = ?").get(away_team_name) as { id: number } | undefined;
      let away_team_id: number;
      if (!aTeam) {
        const info = db.prepare("INSERT INTO teams (name, logo_url, competition_id) VALUES (?, ?, ?)").run(away_team_name, away_team_logo, competition_id);
        away_team_id = info.lastInsertRowid as number;
      } else {
        away_team_id = aTeam.id;
        if (away_team_logo) {
          db.prepare("UPDATE teams SET logo_url = ? WHERE id = ?").run(away_team_logo, away_team_id);
        }
      }

      // 4. Insert Match
      const info = db.prepare(`
        INSERT INTO matches (home_team_id, away_team_id, home_score, away_score, match_date, status, competition_id, stadium)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(home_team_id, away_team_id, 0, 0, match_date, status || 'scheduled', competition_id, stadium);

      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      console.error("Error creating match:", error);
      res.status(500).json({ error: "Failed to create match" });
    }
  });

  app.put("/api/matches/:id", (req, res) => {
    const { 
      home_team_name, home_team_logo, 
      away_team_name, away_team_logo, 
      competition_name, competition_logo,
      match_date, status, stadium,
      home_score, away_score
    } = req.body;

    try {
      // 1. Find or Create Competition
      let comp = db.prepare("SELECT id FROM competitions WHERE name = ?").get(competition_name) as { id: number } | undefined;
      let competition_id: number;
      if (!comp) {
        const info = db.prepare("INSERT INTO competitions (name, logo_url) VALUES (?, ?)").run(competition_name, competition_logo);
        competition_id = info.lastInsertRowid as number;
      } else {
        competition_id = comp.id;
        if (competition_logo) db.prepare("UPDATE competitions SET logo_url = ? WHERE id = ?").run(competition_logo, competition_id);
      }

      // 2. Find or Create Home Team
      let hTeam = db.prepare("SELECT id FROM teams WHERE name = ?").get(home_team_name) as { id: number } | undefined;
      let home_team_id: number;
      if (!hTeam) {
        const info = db.prepare("INSERT INTO teams (name, logo_url, competition_id) VALUES (?, ?, ?)").run(home_team_name, home_team_logo, competition_id);
        home_team_id = info.lastInsertRowid as number;
      } else {
        home_team_id = hTeam.id;
        if (home_team_logo) db.prepare("UPDATE teams SET logo_url = ? WHERE id = ?").run(home_team_logo, home_team_id);
      }

      // 3. Find or Create Away Team
      let aTeam = db.prepare("SELECT id FROM teams WHERE name = ?").get(away_team_name) as { id: number } | undefined;
      let away_team_id: number;
      if (!aTeam) {
        const info = db.prepare("INSERT INTO teams (name, logo_url, competition_id) VALUES (?, ?, ?)").run(away_team_name, away_team_logo, competition_id);
        away_team_id = info.lastInsertRowid as number;
      } else {
        away_team_id = aTeam.id;
        if (away_team_logo) db.prepare("UPDATE teams SET logo_url = ? WHERE id = ?").run(away_team_logo, away_team_id);
      }

      // 4. Update Match
      db.prepare(`
        UPDATE matches 
        SET home_team_id = ?, away_team_id = ?, home_score = ?, away_score = ?, 
            match_date = ?, status = ?, competition_id = ?, stadium = ?
        WHERE id = ?
      `).run(home_team_id, away_team_id, home_score || 0, away_score || 0, match_date, status || 'scheduled', competition_id, stadium, req.params.id);

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating match:", error);
      res.status(500).json({ error: "Failed to update match" });
    }
  });

  app.delete("/api/matches/:id", (req, res) => {
    const { id } = req.params;
    console.log(`[Server] Request to delete match ID: ${id}`);
    try {
      const deleteEvents = db.prepare("DELETE FROM match_events WHERE match_id = ?");
      const deleteMatch = db.prepare("DELETE FROM matches WHERE id = ?");
      
      const transaction = db.transaction((matchId) => {
        const eventsResult = deleteEvents.run(matchId);
        console.log(`[Server] Deleted ${eventsResult.changes} events for match ${matchId}`);
        return deleteMatch.run(matchId);
      });
      
      const result = transaction(id);
      
      if (result.changes === 0) {
        console.warn(`[Server] Match ID ${id} not found for deletion`);
        return res.status(404).json({ error: "المباراة غير موجودة" });
      }
      
      console.log(`[Server] Successfully deleted match ID: ${id}`);
      res.json({ success: true });
    } catch (error) {
      console.error("[Server] Error deleting match:", error);
      res.status(500).json({ error: "فشل حذف المباراة من قاعدة البيانات" });
    }
  });

  app.get("/api/matches/:id", (req, res) => {
    const match = db.prepare(`
      SELECT m.*, 
             t1.name as home_team_name, t1.logo_url as home_team_logo,
             t2.name as away_team_name, t2.logo_url as away_team_logo,
             c.name as competition_name
      FROM matches m
      JOIN teams t1 ON m.home_team_id = t1.id
      JOIN teams t2 ON m.away_team_id = t2.id
      JOIN competitions c ON m.competition_id = c.id
      WHERE m.id = ?
    `).get(req.params.id);

    if (!match) return res.status(404).json({ error: "Match not found" });
    const events = db.prepare("SELECT * FROM match_events WHERE match_id = ? ORDER BY minute ASC").all(req.params.id);
    res.json({ ...match, events });
  });

  // Competitions
  app.get("/api/competitions", (req, res) => {
    const comps = db.prepare("SELECT * FROM competitions").all();
    res.json(comps);
  });

  app.post("/api/competitions", (req, res) => {
    const { name, country, logo_url, type } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const info = db.prepare(`
      INSERT INTO competitions (name, country, logo_url, type)
      VALUES (?, ?, ?, ?)
    `).run(name, country, logo_url, type || 'league');
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/competitions/:id", (req, res) => {
    const { name, country, logo_url, type } = req.body;
    try {
      db.prepare(`
        UPDATE competitions 
        SET name = ?, country = ?, logo_url = ?, type = ?
        WHERE id = ?
      `).run(name, country, logo_url, type, req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating competition:", error);
      res.status(500).json({ error: "Failed to update competition" });
    }
  });

  app.delete("/api/competitions/:id", (req, res) => {
    try {
      // Check if there are matches or teams
      const matches = db.prepare("SELECT COUNT(*) as count FROM matches WHERE competition_id = ?").get(req.params.id) as { count: number };
      if (matches.count > 0) {
        return res.status(400).json({ error: "لا يمكن حذف البطولة لوجود مباريات مرتبطة بها" });
      }
      
      db.prepare("DELETE FROM standings WHERE competition_id = ?").run(req.params.id);
      db.prepare("DELETE FROM competitions WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting competition:", error);
      res.status(500).json({ error: "Failed to delete competition" });
    }
  });

  app.get("/api/competitions/:id/standings", (req, res) => {
    const standings = db.prepare(`
      SELECT s.*, t.name as team_name, t.logo_url as team_logo
      FROM standings s
      JOIN teams t ON s.team_id = t.id
      WHERE s.competition_id = ?
      ORDER BY s.points DESC, (s.gf - s.ga) DESC
    `).all(req.params.id);
    res.json(standings);
  });

  app.get("/api/competitions/:id/teams", (req, res) => {
    const teams = db.prepare("SELECT * FROM teams WHERE competition_id = ?").all(req.params.id);
    res.json(teams);
  });

  app.post("/api/competitions/:id/standings", (req, res) => {
    const { standings } = req.body;
    const competition_id = req.params.id;

    if (!Array.isArray(standings)) {
      return res.status(400).json({ error: "Standings must be an array" });
    }

    const deleteStmt = db.prepare("DELETE FROM standings WHERE competition_id = ?");
    const insertStmt = db.prepare(`
      INSERT INTO standings (competition_id, team_id, played, won, drawn, lost, gf, ga, points)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction((data) => {
      deleteStmt.run(competition_id);
      for (const row of data) {
        insertStmt.run(
          competition_id,
          row.team_id,
          row.played || 0,
          row.won || 0,
          row.drawn || 0,
          row.lost || 0,
          row.gf || 0,
          row.ga || 0,
          row.points || 0
        );
      }
    });

    try {
      transaction(standings);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating standings:", error);
      res.status(500).json({ error: "Failed to update standings" });
    }
  });

  // Teams
  app.get("/api/teams", (req, res) => {
    const teams = db.prepare(`
      SELECT t.*, c.name as competition_name
      FROM teams t
      LEFT JOIN competitions c ON t.competition_id = c.id
      ORDER BY t.name ASC
    `).all();
    res.json(teams);
  });

  app.post("/api/teams", (req, res) => {
    const { name, logo_url, competition_id, stadium, coach, founded_year } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO teams (name, logo_url, competition_id, stadium, coach, founded_year)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(name, logo_url, competition_id, stadium, coach, founded_year);
      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      console.error("Error creating team:", error);
      res.status(500).json({ error: "Failed to create team" });
    }
  });

  app.put("/api/teams/:id", (req, res) => {
    const { name, logo_url, competition_id, stadium, coach, founded_year } = req.body;
    try {
      db.prepare(`
        UPDATE teams 
        SET name = ?, logo_url = ?, competition_id = ?, stadium = ?, coach = ?, founded_year = ?
        WHERE id = ?
      `).run(name, logo_url, competition_id, stadium, coach, founded_year, req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating team:", error);
      res.status(500).json({ error: "Failed to update team" });
    }
  });

  app.delete("/api/teams/:id", (req, res) => {
    try {
      // Check for matches
      const matches = db.prepare("SELECT COUNT(*) as count FROM matches WHERE home_team_id = ? OR away_team_id = ?").get(req.params.id, req.params.id) as { count: number };
      if (matches.count > 0) {
        return res.status(400).json({ error: "لا يمكن حذف الفريق لوجود مباريات مرتبطة به" });
      }
      db.prepare("DELETE FROM standings WHERE team_id = ?").run(req.params.id);
      db.prepare("DELETE FROM teams WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting team:", error);
      res.status(500).json({ error: "Failed to delete team" });
    }
  });

  app.get("/api/teams/:id", (req, res) => {
    const team = db.prepare(`
      SELECT t.*, c.name as competition_name
      FROM teams t
      JOIN competitions c ON t.competition_id = c.id
      WHERE t.id = ?
    `).get(req.params.id);
    if (!team) return res.status(404).json({ error: "Team not found" });
    
    const players = db.prepare("SELECT * FROM players WHERE team_id = ?").all(req.params.id);
    res.json({ ...team, players });
  });

  // Players
  app.get("/api/players/:id", (req, res) => {
    const player = db.prepare(`
      SELECT p.*, t.name as team_name
      FROM players p
      JOIN teams t ON p.team_id = t.id
      WHERE p.id = ?
    `).get(req.params.id);
    if (!player) return res.status(404).json({ error: "Player not found" });
    res.json(player);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
