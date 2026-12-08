
import Parser from "rss-parser";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY GitHub secrets.");
}

const supabase = createClient(supabaseUrl, serviceKey);

const parser = new Parser({
  timeout: 25000,
  headers: {
    "User-Agent": "LeadFinder/1.0 (personal lead research)"
  }
});

// Public feeds only. Login-required platforms stay in the dashboard
// for manual review or official email notifications.
const feeds = [
  // WEBSITE DEVELOPMENT
  {
    name: "Freelancer.com · All projects",
    url: "https://www.freelancer.com/rss.xml",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "Freelancer.com · Website design",
    url: "https://www.freelancer.com/rss/job_Website-Design.xml",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "WordPress Jobs",
    url: "https://jobs.wordpress.net/feed/",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "Hacker News · Who is hiring",
    url: "https://hnrss.org/whoishiring/jobs",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "Dev Remotely",
    url: "https://devremotely.com/feed/jobs.xml",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "We Work Remotely",
    url: "https://weworkremotely.com/remote-jobs.rss",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "RemoteOK",
    url: "https://remoteok.com/api",
    type: "remoteok",
    niche: "web_dev"
  },
  {
    name: "Jobicy",
    url: "https://jobicy.com/api/v2/remote-jobs",
    type: "jobicy",
    niche: "web_dev"
  },
  {
    name: "Arbeitnow",
    url: "https://www.arbeitnow.com/api/job-board-api",
    type: "arbeitnow",
    niche: "web_dev"
  },

  // ONLINE TUTORING
  {
    name: "Reddit · Tutor requests",
    url: "https://www.reddit.com/search.rss?q=%22looking+for+a+tutor%22+OR+%22need+a+tutor%22&sort=new",
    type: "rss",
    niche: "online_tuition"
  },
  {
    name: "Reddit · Mathematics tutor requests",
    url: "https://www.reddit.com/search.rss?q=%22math+tutor%22+OR+%22maths+tutor%22+OR+%22algebra+tutor%22&sort=new",
    type: "rss",
    niche: "online_tuition"
  }
];

const tutorIntent = [
  /\bneed(?:ing)?\s+(?:an?\s+)?(?:online\s+)?tutor\b/i,
  /\blooking for\s+(?:an?\s+)?(?:online\s+)?tutor\b/i,
  /\b(?:math|maths|mathematics|algebra|geometry|calculus)\s+tutor\b/i,
  /\btutor\s+wanted\b/i,
  /\bseeking\s+(?:an?\s+)?tutor\b/i,
  /\bhire\s+(?:a\s+)?tutor\b/i,
  /\blooking for help with\b/i,
  /\bneed help with\b/i,
  /\bonline tutoring\b/i,
  /\bGCSE\b.*\b(tutor|tuition|math|maths)\b/i,
  /\bIGCSE\b.*\b(tutor|tuition|math|maths)\b/i,
  /\bSAT math\b/i,
  /\bhomework help\b/i
];

const webIntent = [
  /\bneed\s+(?:a\s+)?(?:website|web developer|web designer)\b/i,
  /\blooking for\s+(?:a\s+)?(?:web developer|web designer|website developer)\b/i,
  /\bhire\s+(?:a\s+)?(?:web developer|developer|web designer)\b/i,
  /\bwebsite\s+(?:redesign|development|needed|required)\b/i,
  /\bbuild\s+(?:me\s+)?(?:a\s+)?website\b/i,
  /\bcreate\s+(?:me\s+)?(?:a\s+)?website\b/i,
  /\bwordpress\s+(?:developer|website|development)\b/i,
  /\bweb app development\b/i,
  /\bwebsite design project\b/i,
  /\blooking for.*(?:wordpress|website|web app)\b/i,
  /\be-commerce website\b/i,
  /\bschool management system\b/i,
  /\bfreelance website\b/i
];

const noise = [
  /\bhow to become\b/i,
  /\bcareer advice\b/i,
  /\bsalary guide\b/i,
  /\bcourse review\b/i,
  /\btutorial for\b/i,
  /\bwhat is a\b/i
];

function clean(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 5000);
}

function validDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString();
}

function matchesIntent(text, niche) {
  const patterns = niche === "online_tuition"
    ? tutorIntent
    : webIntent;

  return patterns.some(pattern => pattern.test(text))
    && !noise.some(pattern => pattern.test(text));
}

function calculateScore(text, niche) {
  let score = 0;

  if (matchesIntent(text, niche)) score += 7;

  if (/\bbudget\b|\bpaid\b|\bpaying\b|\bhourly\b|\brate\b|\$\s?\d/i.test(text)) {
    score += 2;
  }

  if (/\burgent\b|\basap\b|\bimmediately\b|\bthis week\b/i.test(text)) {
    score += 2;
  }

  if (/\bonline\b|\bremote\b|\bzoom\b|\bgoogle meet\b/i.test(text)) {
    score += 2;
  }

  if (/\bcontract\b|\bproject\b|\bfreelance\b/i.test(text)) {
    score += 1;
  }

  return Math.max(0, Math.min(15, score));
}

function normalize(item, feed) {
  const title = clean(
    item.title ||
    item.position ||
    item.name ||
    item.job_title
  );

  const description = clean(
    item.contentSnippet ||
    item.summary ||
    item.description ||
    item.content ||
    item.jobDescription ||
    item.text ||
    ""
  );

  const link =
    item.link ||
    item.url ||
    item.apply_url ||
    item.jobUrl ||
    item.guid;

  const text = `${title} ${description}`;

  return {
    title,
    description,
    link: typeof link === "string" ? link : "",
    niche: feed.niche,
    source: feed.name,
    score: calculateScore(text, feed.niche),
    published_at: validDate(
      item.isoDate ||
      item.pubDate ||
      item.date ||
      item.publication_date ||
      item.created_at ||
      item.datePublished
    ),
    country: clean(
      item.location ||
      item.jobGeo ||
      item.country ||
      item.candidate_required_location ||
      ""
    ) || null,
    budget: clean(
      item.salary ||
      item.salaryRange ||
      item.budget ||
      ""
    ) || null
  };
}

async function getItems(feed) {
  if (feed.type === "rss") {
    const result = await parser.parseURL(feed.url);
    return (result.items || []).slice(0, 100);
  }

  const response = await fetch(feed.url, {
    headers: {
      "User-Agent": "LeadFinder/1.0",
      "Accept": "application/json"
    },
    signal: AbortSignal.timeout(25000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const json = await response.json();

  if (feed.type === "remoteok") {
    return Array.isArray(json)
      ? json.filter(item => item.position || item.url)
      : [];
  }

  if (feed.type === "jobicy") {
    return json.jobs || [];
  }

  if (feed.type === "arbeitnow") {
    return json.data || [];
  }

  return [];
}

async function collectFromFeed(feed) {
  const result = {
    source: feed.name,
    fetched: 0,
    matched: 0,
    inserted: 0,
    duplicates: 0,
    errors: 0
  };

  try {
    const items = await getItems(feed);
    result.fetched = items.length;

    for (const raw of items) {
      const lead = normalize(raw, feed);

      if (
        !lead.title ||
        !lead.link ||
        !matchesIntent(
          `${lead.title} ${lead.description}`,
          lead.niche
        )
      ) {
        continue;
      }

      result.matched++;

      const row = {
        ...lead,
        owner_id: null,
        status: "new"
      };

      const { data, error } = await supabase
        .from("leads")
        .upsert(row, {
          onConflict: "link",
          ignoreDuplicates: true
        })
        .select("id");

      if (error) {
        console.error(`${feed.name} database error:`, error.message);
        result.errors++;
      } else if (data && data.length > 0) {
        result.inserted++;
      } else {
        result.duplicates++;
      }
    }
  } catch (error) {
    console.error(`${feed.name} failed:`, error.message);
    result.errors++;
  }

  return result;
}

async function run() {
  console.log("LEAD FINDER COLLECTION STARTED");
  console.log(`Sources: ${feeds.length}`);
  console.log("");

  const results = [];

  for (const feed of feeds) {
    console.log(`Checking ${feed.name}...`);

    const result = await collectFromFeed(feed);
    results.push(result);

    console.log(
      `${feed.name}: fetched ${result.fetched}, ` +
      `matched ${result.matched}, ` +
      `inserted ${result.inserted}, ` +
      `duplicates ${result.duplicates}, ` +
      `errors ${result.errors}`
    );
  }

  const totals = results.reduce((sum, item) => {
    for (const key of [
      "fetched",
      "matched",
      "inserted",
      "duplicates",
      "errors"
    ]) {
      sum[key] += item[key];
    }

    return sum;
  }, {
    fetched: 0,
    matched: 0,
    inserted: 0,
    duplicates: 0,
    errors: 0
  });

  console.log("");
  console.log("========== COLLECTION SUMMARY ==========");
  console.log(JSON.stringify({
    ...totals,
    sources: results,
    at: new Date().toISOString()
  }, null, 2));
}

run().catch(error => {
  console.error("COLLECTION FAILED:", error);
  process.exitCode = 1;
});
