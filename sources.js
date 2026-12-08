
// Lead Finder source directory
// "feed" = public RSS/JSON source intended for automatic collection.
// "manual" = open the platform so you can review and apply yourself.
//
// Login-based platforms remain manual.
// Never scrape private pages or bypass login restrictions.

window.LEAD_FINDER_SOURCES = [

  // =====================================================
  // ONLINE TUTORING — STUDENT AND PARENT REQUESTS
  // =====================================================

  {
    name: "Preply · Online tutoring requests",
    category: "online_tuition",
    url: "https://preply.com/en/online/tutoring-jobs",
    mode: "manual"
  },
  {
    name: "WantATutor · Latest student requests",
    category: "online_tuition",
    url: "https://wantatutor.com/tutoring-requests",
    mode: "manual"
  },
  {
    name: "TeacherOn · Online tutor jobs",
    category: "online_tuition",
    url: "https://www.teacheron.com/jobs/online-tutor-jobs",
    mode: "manual"
  },
  {
    name: "TeacherOn · Online tutor jobs in Kenya",
    category: "online_tuition",
    url: "https://www.teacheron.com/jobs/online-tutor-jobs-in-kenya",
    mode: "manual"
  },
  {
    name: "TutorBee · Online tutoring requests",
    category: "online_tuition",
    url: "https://tutorbee.co.ke/jobs/online",
    mode: "manual"
  },
  {
    name: "Upwork · Mathematics tutor jobs",
    category: "online_tuition",
    url: "https://www.upwork.com/nx/search/jobs/?q=online%20math%20tutor",
    mode: "manual"
  },
  {
    name: "Upwork · Algebra and GCSE tutor jobs",
    category: "online_tuition",
    url: "https://www.upwork.com/nx/search/jobs/?q=Algebra%20GCSE%20math%20tutor",
    mode: "manual"
  },
  {
    name: "Upwork · IGCSE and SAT Mathematics",
    category: "online_tuition",
    url: "https://www.upwork.com/nx/search/jobs/?q=IGCSE%20SAT%20math%20tutor",
    mode: "manual"
  },
  {
    name: "Reddit · Maths tutor requests",
    category: "online_tuition",
    url: "https://www.reddit.com/search/?q=%22math%20tutor%22%20OR%20%22maths%20tutor%22&sort=new",
    mode: "manual"
  },
  {
    name: "Reddit · Online tutor requests",
    category: "online_tuition",
    url: "https://www.reddit.com/search/?q=%22need%20a%20tutor%22%20OR%20%22looking%20for%20a%20tutor%22&sort=new",
    mode: "manual"
  },
  {
    name: "LinkedIn · Tutoring opportunities",
    category: "online_tuition",
    url: "https://www.linkedin.com/jobs/search/?keywords=online%20math%20tutor",
    mode: "manual"
  },

  // =====================================================
  // WEBSITE DEVELOPMENT — CLIENT PROJECTS
  // =====================================================

  {
    name: "Upwork · Website development projects",
    category: "web_dev",
    url: "https://www.upwork.com/nx/search/jobs/?q=website%20development",
    mode: "manual"
  },
  {
    name: "Upwork · WordPress projects",
    category: "web_dev",
    url: "https://www.upwork.com/nx/search/jobs/?q=WordPress%20developer",
    mode: "manual"
  },
  {
    name: "Upwork · Web application projects",
    category: "web_dev",
    url: "https://www.upwork.com/nx/search/jobs/?q=web%20application%20development",
    mode: "manual"
  },
  {
    name: "Freelancer · Website design projects",
    category: "web_dev",
    url: "https://www.freelancer.com/jobs/website-design/",
    mode: "manual"
  },
  {
    name: "PeoplePerHour · Freelance projects",
    category: "web_dev",
    url: "https://www.peopleperhour.com/freelance-jobs",
    mode: "manual"
  },
  {
    name: "LinkedIn · Website development jobs",
    category: "web_dev",
    url: "https://www.linkedin.com/jobs/search/?keywords=website%20developer",
    mode: "manual"
  },
  {
    name: "Reddit · Website developer requests",
    category: "web_dev",
    url: "https://www.reddit.com/search/?q=%22need%20a%20website%22%20OR%20%22looking%20for%20a%20web%20developer%22&sort=new",
    mode: "manual"
  },
  {
    name: "Reddit · Hire a web developer",
    category: "web_dev",
    url: "https://www.reddit.com/r/forhire/",
    mode: "manual"
  },
  {
    name: "Hacker News · Who is hiring?",
    category: "web_dev",
    url: "https://hnrss.org/whoishiring/jobs",
    mode: "manual"
  },

  // =====================================================
  // AUTOMATIC PUBLIC FEEDS — WEBSITE DEVELOPMENT
  // =====================================================

  {
    name: "Freelancer · All new projects RSS",
    category: "web_dev",
    url: "https://www.freelancer.com/rss.xml",
    mode: "feed",
    format: "rss"
  },
  {
    name: "Freelancer · Website design RSS",
    category: "web_dev",
    url: "https://www.freelancer.com/rss/job_Website-Design.xml",
    mode: "feed",
    format: "rss"
  },
  {
    name: "WordPress Jobs · RSS",
    category: "web_dev",
    url: "https://jobs.wordpress.net/feed/",
    mode: "feed",
    format: "rss"
  },
  {
    name: "Hacker News · Who is hiring RSS",
    category: "web_dev",
    url: "https://hnrss.org/whoishiring/jobs",
    mode: "feed",
    format: "rss"
  },

  // =====================================================
  // EXISTING REMOTE DEVELOPER JOB FEEDS
  // Keep these as supplementary sources.
  // They mainly contain employment vacancies.
  // =====================================================

  {
    name: "Dev Remotely · Developer jobs",
    category: "web_dev",
    url: "https://devremotely.com/feed/jobs.xml",
    mode: "feed",
    format: "rss"
  },
  {
    name: "We Work Remotely · Remote jobs",
    category: "web_dev",
    url: "https://weworkremotely.com/remote-jobs.rss",
    mode: "feed",
    format: "rss"
  },
  {
    name: "RemoteOK · Remote jobs API",
    category: "web_dev",
    url: "https://remoteok.com/api",
    mode: "feed",
    format: "json",
    api: "remoteok"
  },
  {
    name: "Jobicy · Remote jobs API",
    category: "web_dev",
    url: "https://jobicy.com/api/v2/remote-jobs",
    mode: "feed",
    format: "json",
    api: "jobicy"
  },
  {
    name: "Arbeitnow · Job board API",
    category: "web_dev",
    url: "https://www.arbeitnow.com/api/job-board-api",
    mode: "feed",
    format: "json",
    api: "arbeitnow"
  },

  // =====================================================
  // OPTIONAL MANUAL SOURCES
  // Add your own saved search URLs when available.
  // =====================================================

  {
    name: "Facebook · Tutoring groups and requests",
    category: "online_tuition",
    url: "https://www.facebook.com/search/groups/?q=online%20math%20tutoring",
    mode: "manual"
  },
  {
    name: "Facebook · Website development requests",
    category: "web_dev",
    url: "https://www.facebook.com/search/groups/?q=website%20development",
    mode: "manual"
  }
];
