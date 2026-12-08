import Parser from "rss-parser";
import { createClient } from "@supabase/supabase-js";

const supabase=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
const ownerId=process.env.SUPABASE_OWNER_ID;
if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY||!ownerId) throw new Error("Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_OWNER_ID GitHub secrets.");
const parser=new Parser({timeout:25000,headers:{"User-Agent":"LeadFinder/1.0 (personal lead research; contact: admin)"}});
const feeds=[
 {name:"Dev Remotely",url:"https://devremotely.com/feed/jobs.xml",type:"rss",niche:"web_dev"},
 {name:"We Work Remotely",url:"https://weworkremotely.com/remote-jobs.rss",type:"rss",niche:"web_dev"},
 {name:"RemoteOK",url:"https://remoteok.com/api",type:"remoteok",niche:"web_dev"},
 {name:"Jobicy",url:"https://jobicy.com/api/v2/remote-jobs",type:"jobicy",niche:"web_dev"},
 {name:"Arbeitnow",url:"https://www.arbeitnow.com/api/job-board-api",type:"arbeitnow",niche:"web_dev"},
 // Public Reddit RSS search results are discussions, not guaranteed client requests.
 {name:"Reddit · tutor requests",url:"https://www.reddit.com/search.rss?q=%22looking+for+a+tutor%22+OR+%22need+a+tutor%22&sort=new",type:"rss",niche:"online_tuition"},
 {name:"Reddit · maths tutor",url:"https://www.reddit.com/search.rss?q=%22math+tutor%22+OR+%22maths+tutor%22&sort=new",type:"rss",niche:"online_tuition"},
 {name:"Reddit · website developer requests",url:"https://www.reddit.com/search.rss?q=%22need+a+website%22+OR+%22looking+for+a+web+developer%22&sort=new",type:"rss",niche:"web_dev"}
];
const tutorIntent=[/need.{0,25}tutor/i,/looking for.{0,30}tutor/i,/tutor wanted/i,/seeking.{0,20}tutor/i,/hire.{0,20}tutor/i,/online tuition/i,/math(s)? tutor/i,/gcse.{0,20}tutor/i,/igcse.{0,20}tutor/i];
const webIntent=[/need.{0,25}(website|web developer|developer)/i,/looking for.{0,35}(developer|website)/i,/hire.{0,25}(developer|freelancer)/i,/website (redesign|development|needed|required)/i,/build (me )?(a )?website/i,/web app development/i,/school management system/i,/e-?commerce website/i];
const noise=/how to become|career advice|salary guide|course review|tutorial for|news article|what is a/i;
const clean=s=>String(s??"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,5000);
function score(text,niche){let s=0;const intent=niche==="online_tuition"?tutorIntent:webIntent;if(intent.some(r=>r.test(text)))s+=7;if(/budget|paid|paying|hourly|rate|\$|£|€|contract|hire/i.test(text))s+=2;if(/urgent|asap|immediately|this week/i.test(text))s+=2;if(/online|remote|zoom|google meet/i.test(text))s+=2;if(noise.test(text))s-=6;return Math.max(0,Math.min(15,s))}
function likely(text,niche){return (niche==="online_tuition"?tutorIntent:webIntent).some(r=>r.test(text))&&!noise.test(text)}
function normalize(item,feed){
 const title=clean(item.title||item.position||item.name);
 const desc=clean(item.contentSnippet||item.summary||item.description||item.content||item.jobDescription||"");
 const link=item.link||item.url||item.apply_url||item.jobUrl;
 const text=title+" "+desc;
 return {title,description:desc,link,niche:feed.niche,source:feed.name,score:score(text,feed.niche),published_at:item.isoDate||item.pubDate||item.date||item.publication_date||item.created_at||item.datePublished||null,country:item.location||item.jobGeo||item.country||item.candidate_required_location||null,budget:item.salary||item.salaryRange||null};
}
async function itemsFor(f){
 if(f.type==="rss"){const feed=await parser.parseURL(f.url);return (feed.items||[]).slice(0,60)}
 const r=await fetch(f.url,{headers:{"User-Agent":"LeadFinder/1.0","Accept":"application/json"}});if(!r.ok)throw new Error(`HTTP ${r.status}`);const j=await r.json();
 if(f.type==="remoteok")return Array.isArray(j)?j.filter(x=>x.position||x.url):[];
 if(f.type==="jobicy")return j.jobs||[];
 if(f.type==="arbeitnow")return j.data||[];
 return [];
}
async function run(){
 let inserted=0,ignored=0,errors=0;
 for(const f of feeds){try{const items=await itemsFor(f);for(const raw of items){const x=normalize(raw,f);if(!x.title||!x.link||!likely(x.title+" "+x.description,x.niche)){ignored++;continue}
 const row={...x,owner_id:ownerId,status:"new"};
 const {error}=await supabase.from("leads").upsert(row,{onConflict:"owner_id,link",ignoreDuplicates:true});
 if(error){console.error("DB",error.message);errors++}else inserted++;
 }}catch(e){console.error(f.name,e.message);errors++}}
 console.log({inserted,ignored,errors,at:new Date().toISOString()});
}
run().catch(e=>{console.error(e);process.exit(1)});