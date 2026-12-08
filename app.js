window.LEAD_FINDER_APP_LOADED = true;
(() => {



const cfg = window.LEAD_FINDER_CONFIG || {};

const client = supabase.createClient(
  cfg.SUPABASE_URL || "",
  cfg.SUPABASE_ANON_KEY || "",
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "lead-finder-app"
    }
  }
);
 
 const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let data=[],niche="all",status="all",page=1; const size=15;
 const label=s=>({web_dev:"Website development",online_tuition:"Online tutoring",new:"New",contacted:"Contacted",won:"Won",dismissed:"Dismissed"}[s]||s);

 /* ---------------- MARKETPLACE DIRECTORY ---------------- */

 const marketplaceGroups=[
  {
   title:"ONLINE TUTORING · MATHS & CHEMISTRY",
   links:[
    {name:"Upwork · Tutoring jobs",url:"https://www.upwork.com/freelance-jobs/",note:"Public job listings"},
    {name:"Preply · Student requests",url:"https://preply.com/en/online/tutoring-jobs",note:"Public student requests"},
    {name:"WantATutor · Tutoring requests",url:"https://wantatutor.com/tutoring-requests",note:"Public student and parent requests"},
    {name:"Microskills · Open requests",url:"https://microskills.io/open-requests",note:"Public request summaries"},
    {name:"Freelancer · Tutoring jobs",url:"https://www.freelancer.com/jobs/tutoring/",note:"Tutoring projects"}
   ]
  },
  {
   title:"WEBSITE DEVELOPMENT",
   links:[
    {name:"Upwork · Website development jobs",url:"https://www.upwork.com/freelance-jobs/",note:"Public job listings"},
    {name:"Freelancer · Website design",url:"https://www.freelancer.com/jobs/website-design/",note:"Website projects"},
    {name:"PeoplePerHour",url:"https://www.peopleperhour.com/",note:"Freelance marketplace"},
    {name:"Guru · Freelance jobs",url:"https://www.guru.com/d/jobs/",note:"Public job listings"},
    {name:"Contra · Freelance jobs",url:"https://contra.com/features/find-freelance-jobs",note:"Public job discovery page"},
    {name:"Fiverr · Seller marketplace",url:"https://www.fiverr.com/",note:"Matched briefs are account-based"}
   ]
  }
 ];

 function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2400)}

 function sourceDirectory(){
  const groups=marketplaceGroups.map(group=>`
   <div class="source-group" style="width:100%;margin-bottom:14px">
    <h3 style="font-size:12px;margin:8px 0;color:#64748b">${esc(group.title)}</h3>
    <div class="source-links">
     ${group.links.map(s=>`
      <a class="source-chip" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.note)}">
       ${esc(s.name)} <span>↗</span>
      </a>
     `).join("")}
    </div>
   </div>
  `).join("");

  const saved=(window.LEAD_FINDER_SOURCES||[])
   .filter(s=>s.url&&!s.url.startsWith("PASTE_"));

  const savedHtml=saved.length?`
   <div class="source-group" style="width:100%;margin-top:8px">
    <h3 style="font-size:12px;margin:8px 0;color:#64748b">YOUR EXISTING SAVED SEARCHES</h3>
    <div class="source-links">
     ${saved.map(s=>`
      <a class="source-chip" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
       ${esc(s.name)} <span>↗</span>
      </a>
     `).join("")}
    </div>
   </div>
  `:"";

  $("sourceLinks").innerHTML=groups+savedHtml;
 }

 async function start(){
  if(!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY){
   $("leads").innerHTML='<div class="empty error">Set your Supabase URL and publishable key in config.js.</div>';
   return;
  }
  $("authScreen")?.classList.add("hidden");
  $("app").classList.remove("hidden");
  sourceDirectory();
  await load();
 }

 $("reloadBtn").onclick=load;

async function load(){
  $("leads").innerHTML='<div class="empty">Checking Supabase connection…</div>';

  try {
    const result = await client
      .from("leads")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(1500);

    if(result.error){
      $("leads").innerHTML =
        `<div class="empty error">Supabase error: ${esc(result.error.message)}</div>`;
      return;
    }

    data = result.data || [];

    $("updatedAt").textContent =
      `Supabase returned ${data.length} records`;

    render();

    if(data.length === 0){
      $("leads").innerHTML =
        `<div class="empty error">
          Supabase count: ${result.count ?? "unknown"}.
          Records received: 0.
          The website is receiving an empty response.
        </div>`;
    }

  } catch(error) {
    $("leads").innerHTML =
      `<div class="empty error">Connection error: ${esc(error.message)}</div>`;
  }
}

 function render(){
  $("total").textContent=data.length;
  $("newTotal").textContent=data.filter(x=>x.status==="new").length;
  $("contactedTotal").textContent=data.filter(x=>x.status==="contacted").length;
  $("wonTotal").textContent=data.filter(x=>x.status==="won").length;

  let rows=data.filter(x=>(niche==="all"||x.niche===niche)&&(status==="all"||x.status===status));
  const q=$("query").value.trim().toLowerCase();
  if(q)rows=rows.filter(x=>[x.title,x.description,x.source,x.country,x.budget].join(" ").toLowerCase().includes(q));
  if($("sort").value==="score")rows.sort((a,b)=>(b.score||0)-(a.score||0));

  const pages=Math.max(1,Math.ceil(rows.length/size));
  page=Math.min(page,pages);
  const visible=rows.slice((page-1)*size,page*size);

  $("leads").innerHTML=visible.length?visible.map(card).join(""):'<div class="empty"><b>No leads match these filters.</b><br>Run the GitHub Actions collector or open the source directory to review live opportunities.</div>';

  $("pagination").innerHTML=rows.length?`<span>${rows.length} leads · page ${page}/${pages}</span><div><button id="prev" ${page===1?"disabled":""}>Previous</button><button id="next" ${page===pages?"disabled":""}>Next</button></div>`:"";

  $("prev")?.addEventListener("click",()=>{page--;render()});
  $("next")?.addEventListener("click",()=>{page++;render()});

  document.querySelectorAll("[data-status]").forEach(el=>el.addEventListener("change",()=>changeStatus(el.dataset.id,el.value)));
 }

 function card(x){
  return `<article class="lead-card">
   <div class="lead-meta">
    <span class="pill ${esc(x.niche)}">${label(x.niche)}</span>
    <span class="state ${esc(x.status)}">${label(x.status)}</span>
    <span class="date">${x.published_at?new Date(x.published_at).toLocaleDateString():"Saved "+new Date(x.created_at).toLocaleDateString()}</span>
   </div>
   <h3>${esc(x.title)}</h3>
   <p>${esc(x.description||"No description supplied. Open the original post for details.")}</p>
   <div class="lead-info">
    ${x.source?`<span>◈ ${esc(x.source)}</span>`:""}
    ${x.country?`<span>⌖ ${esc(x.country)}</span>`:""}
    ${x.budget?`<span>Budget: ${esc(x.budget)}</span>`:""}
    <b>Match score ${Number(x.score||0)}/15</b>
   </div>
   <div class="card-actions">
    <a href="${esc(x.link)}" target="_blank" rel="noopener">Open original opportunity ↗</a>
    <select data-status data-id="${esc(x.id)}" aria-label="Change lead status">
     <option value="new" ${x.status==="new"?"selected":""}>New</option>
     <option value="contacted" ${x.status==="contacted"?"selected":""}>Contacted</option>
     <option value="won" ${x.status==="won"?"selected":""}>Won</option>
     <option value="dismissed" ${x.status==="dismissed"?"selected":""}>Dismissed</option>
    </select>
   </div>
  </article>`;
 }

 async function changeStatus(id,value){
  const {error}=await client.from("leads").update({status:value}).eq("id",id);
  if(error){toast(error.message);return}
  const row=data.find(x=>x.id===id);
  if(row)row.status=value;
  render();
  toast("Lead status saved");
 }

 document.querySelectorAll("[data-niche]").forEach(b=>b.onclick=()=>{
  niche=b.dataset.niche;
  status="all";
  $("statusSelect").value="all";
  page=1;
  document.querySelectorAll("[data-niche]").forEach(x=>x.classList.toggle("active",x===b));
  render();
 });

 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{
  niche=b.dataset.view;
  status="all";
  $("statusSelect").value="all";
  page=1;
  $("heading").textContent=b.textContent.trim();
  document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x===b));
  document.querySelectorAll("[data-niche]").forEach(x=>x.classList.toggle("active",x.dataset.niche===niche));
  render();
 });

 document.querySelectorAll("[data-status-filter]").forEach(b=>b.addEventListener("click",()=>{
  status=b.dataset.statusFilter;
  niche="all";
  $("statusSelect").value=status;
  page=1;
  render();
 }));

 $("statusSelect").onchange=e=>{status=e.target.value;page=1;render()};
 $("query").oninput=()=>{page=1;render()};
 $("sort").onchange=render;

 $("manualAddBtn").onclick=()=>$("addDialog").showModal();
 $("closeDialog").onclick=()=>$("addDialog").close();

 $("addForm").addEventListener("submit",async e=>{
  e.preventDefault();
  $("addMessage").textContent="Saving…";
  const row={
   title:$("fTitle").value.trim(),
   niche:$("fNiche").value,
   link:$("fLink").value.trim(),
   description:$("fDesc").value.trim(),
   country:$("fCountry").value.trim()||null,
   budget:$("fBudget").value.trim()||null,
   status:"new",
   source:"Manually added",
   score:0
  };
  const {error}=await client.from("leads").insert(row);
  if(error){$("addMessage").textContent=error.message;return}
  $("addForm").reset();
  $("addDialog").close();
  toast("Lead saved");
  await load();
 });

 start();
})();
