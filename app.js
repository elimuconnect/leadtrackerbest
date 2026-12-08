(() => {
 const cfg=window.LEAD_FINDER_CONFIG||{}, client=supabase.createClient(cfg.SUPABASE_URL||"",cfg.SUPABASE_ANON_KEY||"");
 const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let data=[],niche="all",status="all",page=1; const size=15;
 const label=s=>({web_dev:"Website development",online_tuition:"Online tutoring",new:"New",contacted:"Contacted",won:"Won",dismissed:"Dismissed"}[s]||s);
 function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2400)}
 function sourceDirectory(){const list=(window.LEAD_FINDER_SOURCES||[]).filter(s=>s.url&&!s.url.startsWith("PASTE_"));$("sourceLinks").innerHTML=list.map(s=>`<a class="source-chip" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} <span>↗</span></a>`).join("")}
 async function start(){
  if(!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY){$("authMessage").textContent="Set your Supabase URL and publishable key in config.js.";return}
  const {data:{session}}=await client.auth.getSession();session?showApp():showAuth();
  client.auth.onAuthStateChange((_e,s)=>s?showApp():showAuth());
 }
 function showAuth(){$("authScreen").classList.remove("hidden");$("app").classList.add("hidden")}
 async function showApp(){$("authScreen").classList.add("hidden");$("app").classList.remove("hidden");sourceDirectory();await load()}
 $("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("authMessage").textContent="Signing in…";const {error}=await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});$("authMessage").textContent=error?.message||""});
 $("logoutBtn").onclick=()=>client.auth.signOut();$("reloadBtn").onclick=load;
 async function load(){
  $("leads").innerHTML='<div class="empty">Loading opportunities…</div>';
  const {data:rows,error}=await client.from("leads").select("*").order("created_at",{ascending:false}).limit(1500);
  if(error){$("leads").innerHTML=`<div class="empty error">${esc(error.message)}<br>Run supabase/setup.sql and sign in with your Supabase user.</div>`;return}
  data=rows||[];$("updatedAt").textContent="Updated "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});render()
 }
 function render(){
  $("total").textContent=data.length;$("newTotal").textContent=data.filter(x=>x.status==="new").length;$("contactedTotal").textContent=data.filter(x=>x.status==="contacted").length;$("wonTotal").textContent=data.filter(x=>x.status==="won").length;
  let rows=data.filter(x=>(niche==="all"||x.niche===niche)&&(status==="all"||x.status===status));
  const q=$("query").value.trim().toLowerCase();if(q)rows=rows.filter(x=>[x.title,x.description,x.source,x.country,x.budget].join(" ").toLowerCase().includes(q));
  if($("sort").value==="score")rows.sort((a,b)=>(b.score||0)-(a.score||0));
  const pages=Math.max(1,Math.ceil(rows.length/size));page=Math.min(page,pages);const visible=rows.slice((page-1)*size,page*size);
  $("leads").innerHTML=visible.length?visible.map(card).join(""):'<div class="empty"><b>No leads match these filters.</b><br>Run the GitHub Actions collector or open the source directory to review live opportunities.</div>';
  $("pagination").innerHTML=rows.length?`<span>${rows.length} leads · page ${page}/${pages}</span><div><button id="prev" ${page===1?"disabled":""}>Previous</button><button id="next" ${page===pages?"disabled":""}>Next</button></div>`:"";
  $("prev")?.addEventListener("click",()=>{page--;render()});$("next")?.addEventListener("click",()=>{page++;render()});
  document.querySelectorAll("[data-status]").forEach(el=>el.addEventListener("change",()=>changeStatus(el.dataset.id,el.value)));
 }
 function card(x){return `<article class="lead-card"><div class="lead-meta"><span class="pill ${esc(x.niche)}">${label(x.niche)}</span><span class="state ${esc(x.status)}">${label(x.status)}</span><span class="date">${x.published_at?new Date(x.published_at).toLocaleDateString():"Saved "+new Date(x.created_at).toLocaleDateString()}</span></div><h3>${esc(x.title)}</h3><p>${esc(x.description||"No description supplied. Open the original post for details.")}</p><div class="lead-info">${x.source?`<span>◈ ${esc(x.source)}</span>`:""}${x.country?`<span>⌖ ${esc(x.country)}</span>`:""}${x.budget?`<span>Budget: ${esc(x.budget)}</span>`:""}<b>Match score ${Number(x.score||0)}/15</b></div><div class="card-actions"><a href="${esc(x.link)}" target="_blank" rel="noopener">Open original opportunity ↗</a><select data-status data-id="${esc(x.id)}" aria-label="Change lead status"><option value="new" ${x.status==="new"?"selected":""}>New</option><option value="contacted" ${x.status==="contacted"?"selected":""}>Contacted</option><option value="won" ${x.status==="won"?"selected":""}>Won</option><option value="dismissed" ${x.status==="dismissed"?"selected":""}>Dismissed</option></select></div></article>`}
 async function changeStatus(id,value){const {error}=await client.from("leads").update({status:value}).eq("id",id);if(error){toast(error.message);return}const row=data.find(x=>x.id===id);if(row)row.status=value;render();toast("Lead status saved")}
 document.querySelectorAll("[data-niche]").forEach(b=>b.onclick=()=>{niche=b.dataset.niche;status="all";$("statusSelect").value="all";page=1;document.querySelectorAll("[data-niche]").forEach(x=>x.classList.toggle("active",x===b));render()});
 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{niche=b.dataset.view;status="all";$("statusSelect").value="all";page=1;$("heading").textContent=b.textContent.trim();document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll("[data-niche]").forEach(x=>x.classList.toggle("active",x.dataset.niche===niche));render()});
 document.querySelectorAll("[data-status-filter]").forEach(b=>b.addEventListener("click",()=>{status=b.dataset.statusFilter;niche="all";$("statusSelect").value=status;page=1;render()}));
 $("statusSelect").onchange=e=>{status=e.target.value;page=1;render()};$("query").oninput=()=>{page=1;render()};$("sort").onchange=render;
 $("manualAddBtn").onclick=()=>$("addDialog").showModal();$("closeDialog").onclick=()=>$("addDialog").close();
 $("addForm").addEventListener("submit",async e=>{e.preventDefault();$("addMessage").textContent="Saving…";const row={title:$("fTitle").value.trim(),niche:$("fNiche").value,link:$("fLink").value.trim(),description:$("fDesc").value.trim(),country:$("fCountry").value.trim()||null,budget:$("fBudget").value.trim()||null,status:"new",source:"Manually added",score:0};const {error}=await client.from("leads").insert(row);if(error){$("addMessage").textContent=error.message;return}$("addForm").reset();$("addDialog").close();toast("Lead saved");await load()});
 start();
})();