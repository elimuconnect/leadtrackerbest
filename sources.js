// Add or remove source links here. This file is loaded by the dashboard.
// mode "feed" = collector fetches it automatically (RSS/JSON supported).
// mode "manual" = dashboard opens the page for you to review; it is NOT scraped.
// LinkedIn URLs must stay manual unless you have an approved official integration.
window.LEAD_FINDER_SOURCES = [
  // --- ONLINE TUTORING: public request/discussion feeds ---
  {name:"Reddit · Maths tutor requests",category:"online_tuition",url:"https://www.reddit.com/search/?q=%22math+tutor%22+OR+%22maths+tutor%22&sort=new",mode:"manual"},
  {name:"Reddit · Online tutor requests",category:"online_tuition",url:"https://www.reddit.com/search/?q=%22need+a+tutor%22+OR+%22looking+for+a+tutor%22&sort=new",mode:"manual"},
  {name:"TeacherOn · Find tuition jobs",category:"online_tuition",url:"https://www.teacheron.com/online-tuition-jobs",mode:"manual"},
  {name:"Tutors.com · Tutor opportunities",category:"online_tuition",url:"https://www.tutors.com/",mode:"manual"},
  {name:"LinkedIn · Add your saved search URL",category:"online_tuition",url:"PASTE_YOUR_LINKEDIN_TUTOR_SEARCH_URL_HERE",mode:"manual"},
  {name:"Facebook · Add a public group/search URL",category:"online_tuition",url:"PASTE_YOUR_FACEBOOK_SEARCH_OR_GROUP_URL_HERE",mode:"manual"},

  // --- WEBSITE DEVELOPMENT: public hiring/request feeds ---
  {name:"Reddit · Website developer requests",category:"web_dev",url:"https://www.reddit.com/search/?q=%22need+a+website%22+OR+%22looking+for+a+web+developer%22&sort=new",mode:"manual"},
  {name:"Hacker News · Who is hiring?",category:"web_dev",url:"https://news.ycombinator.com/item?id=whoishiring",mode:"manual"},
  {name:"LinkedIn · Add your saved search URL",category:"web_dev",url:"PASTE_YOUR_LINKEDIN_WEB_DEVELOPMENT_SEARCH_URL_HERE",mode:"manual"},
  {name:"Upwork · Website development jobs",category:"web_dev",url:"https://www.upwork.com/nx/search/jobs/?q=website%20development",mode:"manual"},
  {name:"PeoplePerHour · Freelance projects",category:"web_dev",url:"https://www.peopleperhour.com/freelance-jobs",mode:"manual"},

  // --- AUTOMATIC FEEDS (the collector can fetch these) ---
  {name:"Dev Remotely · Developer jobs",category:"web_dev",url:"https://devremotely.com/feed/jobs.xml",mode:"feed",format:"rss"},
  {name:"We Work Remotely · Remote jobs",category:"web_dev",url:"https://weworkremotely.com/remote-jobs.rss",mode:"feed",format:"rss"},
  {name:"RemoteOK · Remote jobs API",category:"web_dev",url:"https://remoteok.com/api",mode:"feed",format:"json",api:"remoteok"},
  {name:"Jobicy · Remote jobs API",category:"web_dev",url:"https://jobicy.com/api/v2/remote-jobs",mode:"feed",format:"json",api:"jobicy"},
  {name:"Arbeitnow · Job board API",category:"web_dev",url:"https://www.arbeitnow.com/api/job-board-api",mode:"feed",format:"json",api:"arbeitnow"}
];