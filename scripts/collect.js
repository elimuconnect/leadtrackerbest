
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
    "User-Agent": "LeadFinder/3.0 (direct client opportunities)"
  }
});

// Public project feeds only.
// Tutoring classification is supported, but no unverified
// automatic tutoring feed is enabled.
const feeds = [
  {
    name: "Freelancer.com · All projects",
    url: "https://www.freelancer.com/rss.xml",
    niche: "web_dev"
  },
  {
    name: "Freelancer.com · Website design projects",
    url: "https://www.freelancer.com/rss/job_Website-Design.xml",
    niche: "web_dev"
  }
];

/* ---------------- CLASSIFICATION RULES ---------------- */

const employmentPatterns = [
  /\bfull[\s-]?time\b/i,
  /\bpart[\s-]?time employee\b/i,
  /\bpermanent position\b/i,
  /\bsalaried position\b/i,
  /\bannual salary\b/i,
  /\bmonthly salary\b/i,
  /\bjob vacancy\b/i,
  /\bvacancies\b/i,
  /\bcareer opportunity\b/i,
  /\bjoin our team\b/i,
  /\bwe are recruiting\b/i,
  /\bwe are hiring\b/i,
  /\bjob opening\b/i,
  /\bemployment opportunity\b/i,
  /\bemployee benefits\b/i,
  /\bapply for this position\b/i,
  /\bwork for our company\b/i,
  /\bapplicants must\b/i,
  /\brelocation required\b/i,
  /\bvisa sponsorship\b/i
];

const irrelevantPatterns = [
  /\bresearch interview\b/i,
  /\bparticipate in (?:a )?research\b/i,
  /\bsurvey participants?\b/i,
  /\bmarket research\b/i,
  /\bcareer advice\b/i,
  /\bsalary guide\b/i,
  /\bhow to become\b/i,
  /\bwhat is a\b/i,
  /\bdefinition of\b/i,
  /\bfree course\b/i,
  /\btraining course\b/i
];

const specialistOnlyPatterns = [
  /\bAI (?:platform )?architecture consultation\b/i,
  /\bAI strategy consultation\b/i,
  /\bmachine learning research\b/i,
  /\bdata scientist\b/i,
  /\bSEO strategy\b/i,
  /\bdigital marketing strategy\b/i,
  /\bFacebook Ads\b/i,
  /\bGoogle Ads\b/i,
  /\blead generation strategy\b/i
];

const tutorPatterns = [
  /\bneed(?:ing)?\s+(?:an?\s+)?(?:online\s+)?tutor\b/i,
  /\blooking for\s+(?:an?\s+)?(?:online\s+)?tutor\b/i,
  /\btutor wanted\b/i,
  /\bseeking\s+(?:an?\s+)?tutor\b/i,
  /\bhire\s+(?:an?\s+)?tutor\b/i,
  /\bmath(?:s|ematics)? tutor\b/i,
  /\balgebra tutor\b/i,
  /\bgeometry tutor\b/i,
  /\bcalculus tutor\b/i,
  /\bonline tutoring\b/i,
  /\bhomework help\b/i,
  /\bneed help with (?:math|maths|mathematics|algebra|geometry|calculus)\b/i,
  /\blooking for help with (?:math|maths|mathematics|algebra|geometry|calculus)\b/i,
  /\bGCSE\b.*\b(tutor|tuition|math|maths)\b/i,
  /\bIGCSE\b.*\b(tutor|tuition|math|maths)\b/i,
  /\bSAT math\b/i
];

const websitePatterns = [
  /\bwebsite\b/i,
  /\bweb site\b/i,
  /\bwordpress\b/i,
  /\bshopify\b/i,
  /\bwebflow\b/i,
  /\blanding page\b/i,
  /\bonline store\b/i,
  /\be-commerce\b/i,
  /\becommerce\b/i,
  /\bwoocommerce\b/i,
  /\bweb application\b/i,
  /\bweb app\b/i
];

const appOnlyPatterns = [
  /\bmobile app(?:lication)?\b/i,
  /\bandroid app\b/i,
  /\bios app\b/i,
  /\biphone app\b/i,
  /\bapp store\b/i,
  /\bmobile game\b/i
];

const websiteDeliverablePatterns = [
  /\b(?:build|create|develop|design|redesign|fix|update|improve|maintain)\b/i,
  /\bwebsite (?:for|that|where|with|to)\b/i,
  /\bweb app(?:lication)?\b/i,
  /\bwordpress\b/i,
  /\bshopify\b/i,
  /\bwoocommerce\b/i,
  /\bonline store\b/i,
  /\blanding page\b/i,
  /\be-commerce\b/i,
  /\becommerce\b/i
];

/* ---------------- TEXT HELPERS ---------------- */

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
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 5000);
}

function firstValue(...values) {
  return values.find(
    value => value !== null &&
      value !== undefined &&
      value !== ""
  ) ?? null;
}

/*
 * Freelancer descriptions sometimes append skill tags after
 * "Jobs:". Those tags must not determine whether a project
 * is a genuine website or tutoring request.
 */
function removeSkillTags(text) {
  return text
    .replace(/\bJobs\s*:\s*[\s\S]*$/i, "")
    .trim();
}

/* ---------------- DATE HANDLING ---------------- */

function validDate(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  let date;

  if (
    typeof value === "number" ||
    (typeof value === "string" && /^\d{9,16}$/.test(value.trim()))
  ) {
    let timestamp = Number(value);

    if (!Number.isFinite(timestamp)) return null;

    if (Math.abs(timestamp) < 100000000000) {
      timestamp *= 1000;
    }

    date = new Date(timestamp);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return null;

  const year = date.getUTCFullYear();
  const currentYear = new Date().getUTCFullYear();

  if (year < 2000 || year > currentYear + 1) {
    return null;
  }

  return date.toISOString();
}

/* ---------------- THREE-WAY CLASSIFICATION ---------------- */

function hasAny(patterns, text) {
  return patterns.some(pattern => pattern.test(text));
}

function classifyLead(title, description) {
  const titleText = clean(title);
  const bodyText = removeSkillTags(clean(description));

  const combined = `${titleText} ${bodyText}`.trim();

  if (!combined) {
    return {
      type: "rejected",
      reason: "empty_content"
    };
  }

  if (hasAny(employmentPatterns, combined)) {
    return {
      type: "rejected",
      reason: "employment_listing"
    };
  }

  if (hasAny(irrelevantPatterns, combined)) {
    return {
      type: "rejected",
      reason: "research_or_information"
    };
  }

  if (hasAny(specialistOnlyPatterns, combined)) {
    return {
      type: "rejected",
      reason: "unrelated_specialist_service"
    };
  }

  // Tutoring must express a genuine request for teaching/help.
  if (hasAny(tutorPatterns, combined)) {
    return {
      type: "direct_tutoring_client",
      reason: null
    };
  }

  // Reject mobile-app-only projects.
  if (
    hasAny(appOnlyPatterns, titleText) &&
    !hasAny(websitePatterns, titleText)
  ) {
    return {
      type: "rejected",
      reason: "mobile_app_only"
    };
  }

  /*
   * Website projects must have website-related wording in
   * the title or actual description, plus a deliverable.
   * Skill tags are excluded from this decision.
   */
  const hasWebsiteSubject =
    hasAny(websitePatterns, titleText) ||
    hasAny(websitePatterns, bodyText);

  const hasDeliverable =
    hasAny(websiteDeliverablePatterns, titleText) ||
    hasAny(websiteDeliverablePatterns, bodyText);

  if (hasWebsiteSubject && hasDeliverable) {
    return {
      type: "direct_website_client",
      reason: null
    };
  }

  return {
    type: "rejected",
    reason: "no_clear_client_deliverable"
  };
}

/* ---------------- SCORING ---------------- */

function calculateScore(text, leadType, publishedAt) {
  let score = 7;

  if (
    /\bbudget\b|\bpaid\b|\bpaying\b|\bhourly\b|\brate\b|\$\s?\d|\bUSD\b|\bGBP\b|\bEUR\b|\bKES\b|\bINR\b/i.test(text)
  ) {
    score += 2;
  }

  if (
    /\burgent\b|\basap\b|\bimmediately\b|\bthis week\b|\bstart today\b/i.test(text)
  ) {
    score += 1;
  }

  if (
    /\bonline\b|\bremote\b|\bzoom\b|\bgoogle meet\b|\bvirtual\b/i.test(text)
  ) {
    score += 1;
  }

  if (
    leadType === "direct_tutoring_client"
      ? /\bGCSE\b|\bIGCSE\b|\bSAT\b|\balgebra\b|\bcalculus\b|\bmathematics\b|\bmaths\b|\bmath\b/i.test(text)
      : /\bwordpress\b|\bshopify\b|\bwoocommerce\b|\be-commerce\b|\becommerce\b|\blanding page\b|\bredesign\b/i.test(text)
  ) {
    score += 2;
  }

  if (/\bproject\b|\bfreelance\b|\bdeliverable\b/i.test(text)) {
    score += 1;
  }

  if (publishedAt) {
    const ageDays =
      (Date.now() - new Date(publishedAt).getTime()) /
      (1000 * 60 * 60 * 24);

    if (ageDays >= 0 && ageDays <= 2) {
      score += 1;
    }
  }

  return Math.max(0, Math.min(15, score));
}

/* ---------------- NORMALIZATION ---------------- */

function normalize(item, feed) {
  const title = clean(firstValue(
    item.title,
    item.position,
    item.name,
    item.job_title
  ));

  const rawDescription = clean(firstValue(
    item.contentSnippet,
    item.summary,
    item.description,
    item.content,
    item.jobDescription,
    item.text,
    ""
  ));

  const description = removeSkillTags(rawDescription);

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

      if (
        parsed.protocol === "http:" ||
        parsed.protocol === "https:"
      ) {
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

  const classification = classifyLead(title, description);

  const leadType = classification.type;

  const niche =
    leadType === "direct_tutoring_client"
      ? "online_tuition"
      : "web_dev";

  const text = `${title} ${description}`;

  return {
    title,
    description,
    link,
    niche,
    lead_type: leadType,
    classification_reason: classification.reason,
    source: feed.name,
    score: leadType === "rejected"
      ? 0
      : calculateScore(text, leadType, publishedAt),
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

/* ---------------- FETCHING ---------------- */

async function getItems(feed) {
  const result = await parser.parseURL(feed.url);
  return (result.items || []).slice(0, 100);
}

/* ---------------- COLLECTION ---------------- */

async function collectFromFeed(feed) {
  const result = {
    source: feed.name,
    fetched: 0,
    websiteClients: 0,
    tutoringClients: 0,
    rejected: 0,
    inserted: 0,
    duplicates: 0,
    errors: 0,
    rejectionReasons: {}
  };

  try {
    const items = await getItems(feed);
    result.fetched = items.length;

    for (const raw of items) {
      const lead = normalize(raw, feed);

      if (!lead.title || !lead.link) {
        result.rejected++;
        result.rejectionReasons.invalid_record =
          (result.rejectionReasons.invalid_record || 0) + 1;
        continue;
      }

      if (lead.lead_type === "rejected") {
        result.rejected++;

        const reason = lead.classification_reason;

        result.rejectionReasons[reason] =
          (result.rejectionReasons[reason] || 0) + 1;

        continue;
      }

      if (lead.lead_type === "direct_website_client") {
        result.websiteClients++;
      }

      if (lead.lead_type === "direct_tutoring_client") {
        result.tutoringClients++;
      }

      const row = {
        title: lead.title,
        description: lead.description,
        link: lead.link,
        niche: lead.niche,
        lead_type: lead.lead_type,
        score: lead.score,
        source: lead.source,
        published_at: lead.published_at,
        country: lead.country,
        budget: lead.budget,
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

/* ---------------- MAIN ---------------- */

async function run() {
  console.log("========================================");
  console.log("LEAD FINDER — THREE-WAY CLASSIFICATION");
  console.log("========================================");
  console.log(`Sources: ${feeds.length}`);
  console.log("Accepted: direct website clients");
  console.log("Accepted: direct tutoring clients");
  console.log("Rejected: unrelated and employment listings");
  console.log("");

  const results = [];

  for (const feed of feeds) {
    console.log(`Checking ${feed.name}...`);

    const result = await collectFromFeed(feed);
    results.push(result);

    console.log(JSON.stringify(result, null, 2));
  }

  const totals = results.reduce((sum, item) => {
    for (const key of [
      "fetched",
      "websiteClients",
      "tutoringClients",
      "rejected",
      "inserted",
      "duplicates",
      "errors"
    ]) {
      sum[key] += item[key];
    }

    return sum;
  }, {
    fetched: 0,
    websiteClients: 0,
    tutoringClients: 0,
    rejected: 0,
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
