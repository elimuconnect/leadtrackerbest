
import Parser from "rss-parser";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error(
    "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY GitHub secrets."
  );
}

const supabase = createClient(supabaseUrl, serviceKey);

const parser = new Parser({
  timeout: 25000,
  headers: {
    "User-Agent": "LeadFinder/2.0 (client project discovery)"
  }
});

/*
 * Only public sources that can contain project requests belong here.
 *
 * General employment boards have deliberately been removed.
 * Login-required sites and tutoring searches remain available
 * through the dashboard for manual review.
 */
const feeds = [
  {
    name: "Freelancer.com · All projects",
    url: "https://www.freelancer.com/rss.xml",
    type: "rss",
    niche: "web_dev"
  },
  {
    name: "Freelancer.com · Website design projects",
    url: "https://www.freelancer.com/rss/job_Website-Design.xml",
    type: "rss",
    niche: "web_dev"
  }
];

/* -------------------- INTENT DETECTION -------------------- */

const tutorIntent = [
  /\bneed(?:ing)?\s+(?:an?\s+)?(?:online\s+)?tutor\b/i,
  /\blooking for\s+(?:an?\s+)?(?:online\s+)?tutor\b/i,
  /\b(?:math|maths|mathematics|algebra|geometry|calculus)\s+tutor\b/i,
  /\btutor\s+wanted\b/i,
  /\bseeking\s+(?:an?\s+)?tutor\b/i,
  /\bhire\s+(?:an?\s+)?tutor\b/i,
  /\bneed help with\s+(?:math|maths|mathematics|algebra|geometry|calculus)\b/i,
  /\blooking for help with\s+(?:math|maths|mathematics|algebra|geometry|calculus)\b/i,
  /\bonline tutoring\b/i,
  /\bGCSE\b.*\b(tutor|tuition|math|maths)\b/i,
  /\bIGCSE\b.*\b(tutor|tuition|math|maths)\b/i,
  /\bSAT math\b/i,
  /\bhomework help\b/i
];

const webIntent = [
  /\bwebsite\s+(?:design|development|redesign|project|needed|required)\b/i,
  /\bweb(?:site)?\s+design\s+project\b/i,
  /\bbuild\s+(?:me\s+)?(?:a\s+)?(?:website|web\s+site|web app|online store)\b/i,
  /\bcreate\s+(?:me\s+)?(?:a\s+)?(?:website|web\s+site|web app|online store)\b/i,
  /\bdevelop\s+(?:me\s+)?(?:a\s+)?(?:website|web app|online store)\b/i,
  /\bneed\s+(?:a\s+)?(?:website|web developer|web designer|wordpress developer)\b/i,
  /\blooking for\s+(?:a\s+)?(?:web developer|web designer|website developer)\b/i,
  /\bwordpress\s+(?:website|development|design|developer|site)\b/i,
  /\bwordpress\s+(?:online store|ecommerce|e-commerce)\b/i,
  /\bshopify\s+(?:store|website|development|design)\b/i,
  /\bwebflow\s+(?:website|design|development)\b/i,
  /\be-commerce\s+(?:website|store|development|design)\b/i,
  /\becommerce\s+(?:website|store|development|design)\b/i,
  /\b(?:landing page|business website|company website)\b/i,
  /\bwebsite\s+(?:fix|repair|update|improvement|maintenance)\b/i,
  /\b(?:redesign|redesigning)\s+(?:my\s+)?(?:website|site|web page)\b/i,
  /\bweb app(?:lication)?\s+(?:development|design|project)\b/i,
  /\bwebsite\s+for\s+(?:my|our)\s+(?:business|company|shop|school)\b/i,
  /\bonline store\s+(?:development|design|website)\b/i
];

/*
 * Reject employment advertisements and unrelated content.
 * A direct client project should describe work to be delivered,
 * not recruitment for a permanent or ordinary staff position.
 */
const employmentNoise = [
  /\bfull[\s-]?time\b/i,
  /\bpart[\s-]?time employee\b/i,
  /\bpermanent position\b/i,
  /\bsalaried position\b/i,
  /\bannual salary\b/i,
  /\bmonthly salary\b/i,
  /\bjob vacancy\b/i,
  /\bvacancies\b/i,
  /\bcareer opportunity\b/i,
  /\bcareer progression\b/i,
  /\bjoin our team\b/i,
  /\bwe are recruiting\b/i,
  /\bwe are hiring\b/i,
  /\bjob opening\b/i,
  /\bemployment opportunity\b/i,
  /\bemployee benefits\b/i,
  /\bapply for this position\b/i,
  /\bwork for our company\b/i,
  /\bapplicants must\b/i,
  /\bmust have \d+ years of experience\b/i,
  /\brelocation required\b/i,
  /\bvisa sponsorship\b/i
];

const generalNoise = [
  /\bhow to become\b/i,
  /\bcareer advice\b/i,
  /\bsalary guide\b/i,
  /\bcourse review\b/i,
  /\btutorial for\b/i,
  /\bwhat is a\b/i,
  /\bdefinition of\b/i,
  /\bfree course\b/i,
  /\btraining course\b/i
];

/* -------------------- TEXT AND DATE HELPERS -------------------- */

function clean(value) {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    value =
      value.name ||
      value.label ||
      value.value ||
      value.location ||
      "";
  }

  return String(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 5000);
}

function firstValue(...values) {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }

  return null;
}

/*
 * Supports:
 * - ISO date strings
 * - Unix timestamps in seconds
 * - Unix timestamps in milliseconds
 * - Numeric timestamp strings
 *
 * Invalid dates are rejected instead of becoming misleading
 * dates in January 1970.
 */
function validDate(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  let date;

  if (typeof value === "number" ||
      (typeof value === "string" && /^\d{9,16}$/.test(value.trim()))) {
    let timestamp = Number(value);

    if (!Number.isFinite(timestamp)) return null;

    // Unix seconds are normally around 1 billion;
    // milliseconds are normally around 1 trillion.
    if (Math.abs(timestamp) < 100000000000) {
      timestamp *= 1000;
    }

    date = new Date(timestamp);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return null;

  // Reject dates outside a sensible publishing window.
  const year = date.getUTCFullYear();

  if (year < 2000 || year > new Date().getUTCFullYear() + 1) {
    return null;
  }

  return date.toISOString();
}

/* -------------------- LEAD CLASSIFICATION -------------------- */

function hasEmploymentNoise(text) {
  return employmentNoise.some(pattern => pattern.test(text));
}

function hasGeneralNoise(text) {
  return generalNoise.some(pattern => pattern.test(text));
}

function matchesIntent(text, niche) {
  if (!text || hasGeneralNoise(text)) return false;

  /*
   * Employment exclusion applies to both categories.
   * This prevents ordinary vacancies from being saved
   * as direct client opportunities.
   */
  if (hasEmploymentNoise(text)) return false;

  const patterns =
    niche === "online_tuition" ? tutorIntent : webIntent;

  return patterns.some(pattern => pattern.test(text));
}

/* -------------------- LEAD SCORING -------------------- */

function calculateScore(text, niche, publishedAt) {
  let score = 0;

  const isTutor = niche === "online_tuition";

  const hasIntent = matchesIntent(text, niche);

  if (hasIntent) score += 7;

  // Evidence of a paying client.
  if (
    /\bbudget\b|\bpaid\b|\bpaying\b|\bhourly\b|\brate\b|\$\s?\d|\bUSD\b|\bGBP\b|\bEUR\b|\bKES\b|\bINR\b/i.test(text)
  ) {
    score += 2;
  }

  // Clear urgency.
  if (
    /\burgent\b|\basap\b|\bimmediately\b|\bthis week\b|\bstart today\b/i.test(text)
  ) {
    score += 1;
  }

  // Online delivery is suitable for the user's services.
  if (
    /\bonline\b|\bremote\b|\bzoom\b|\bgoogle meet\b|\bvirtual\b/i.test(text)
  ) {
    score += 1;
  }

  // A specific deliverable or learning requirement.
  if (
    isTutor
      ? /\bGCSE\b|\bIGCSE\b|\bSAT\b|\balgebra\b|\bcalculus\b|\bmathematics\b|\bmaths\b|\bmath\b/i.test(text)
      : /\bwordpress\b|\bshopify\b|\be-commerce\b|\becommerce\b|\blanding page\b|\bweb app\b|\bredesign\b/i.test(text)
  ) {
    score += 2;
  }

  if (/\bproject\b|\bfreelance\b|\bdeliverable\b|\bwebsite for my\b/i.test(text)) {
    score += 1;
  }

  // Recent opportunities receive a small priority bonus.
  if (publishedAt) {
    const ageDays =
      (Date.now() - new Date(publishedAt).getTime()) /
      (1000 * 60 * 60 * 24);

    if (ageDays >= 0 && ageDays <= 2) score += 1;
  }

  return Math.max(0, Math.min(15, score));
}

/* -------------------- NORMALIZATION -------------------- */

function normalize(item, feed) {
  const title = clean(firstValue(
    item.title,
    item.position,
    item.name,
    item.job_title
  ));

  const description = clean(firstValue(
    item.contentSnippet,
    item.summary,
    item.description,
    item.content,
    item.jobDescription,
    item.text,
    ""
  ));

  const rawLink = firstValue(
    item.link,
    item.url,
    item.apply_url,
    item.jobUrl,
    item.guid
  );

  let link = "";

  if (typeof rawLink === "string") {
    try {
      const parsed = new URL(rawLink.trim());

      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        link = parsed.toString();
      }
    } catch {
      link = "";
    }
  }

  const publishedAt = validDate(firstValue(
    item.isoDate,
    item.pubDate,
    item.date,
    item.publication_date,
    item.created_at,
    item.datePublished,
    item.created
  ));

  const text = `${title} ${description}`;

  return {
    title,
    description,
    link,
    niche: feed.niche,
    source: feed.name,
    score: calculateScore(text, feed.niche, publishedAt),
    published_at: publishedAt,
    country: clean(firstValue(
      item.location,
      item.jobGeo,
      item.country,
      item.candidate_required_location,
      ""
    )) || null,
    budget: clean(firstValue(
      item.salary,
      item.salaryRange,
      item.budget,
      ""
    )) || null
  };
}

/* -------------------- SOURCE FETCHING -------------------- */

async function getItems(feed) {
  if (feed.type === "rss") {
    const result = await parser.parseURL(feed.url);
    return (result.items || []).slice(0, 100);
  }

  throw new Error(`Unsupported feed type: ${feed.type}`);
}

/* -------------------- DATABASE COLLECTION -------------------- */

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

      const leadText = `${lead.title} ${lead.description}`;

      if (
        !lead.title ||
        !lead.link ||
        !matchesIntent(leadText, lead.niche)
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
        console.error(
          `${feed.name} database error:`,
          error.message
        );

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

/* -------------------- MAIN RUN -------------------- */

async function run() {
  console.log("========================================");
  console.log("LEAD FINDER — DIRECT CLIENT COLLECTION");
  console.log("========================================");
  console.log(`Sources: ${feeds.length}`);
  console.log("Employment listings: excluded");
  console.log("Automatic tutoring feeds: not enabled");
  console.log("");

  const results = [];

  for (const feed of feeds) {
    console.log(`Checking ${feed.name}...`);

    const result = await collectFromFeed(feed);
    results.push(result);

    console.log(
      `${feed.name}: ` +
      `fetched ${result.fetched}, ` +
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
