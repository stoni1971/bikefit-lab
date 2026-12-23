// BikeFit Lab V1.1 — client-only authenticated sync. Publishable key, never service role.
const url='https://tbukycjplzftimjcbrjk.supabase.co';
const publishableKey='sb_publishable_ET7Esp5UjjsevDjFzV0k7w_ti6lMSTq';
const table='bikefit_lab_items', prefix='bikefit-account-v1:';
const uid=()=>crypto.randomUUID();
const empty=()=>({items:{},pending:{}});
export function visibleItems(cache){return Object.fromEntries(Object.entries(cache.items).filter(([,v])=>!v.deleted).map(([k,v])=>[k,v.payload]))}
export function queueItem(cache,key,payload,deleted=false){const prev=cache.items[key],existing=cache.pending[key];cache.pending[key]={base:existing?.base??prev?.revision??0,payload,deleted,token:uid()};cache.items[key]={payload,deleted,revision:prev?.revision??0};return cache}
export function mergeRemote(cache,rows){for(const row of rows){if(!cache.pending[row.item_key])cache.items[row.item_key]={payload:row.payload,deleted:row.deleted,revision:Number(row.revision)}}return cache}
export function acknowledge(cache,key,row,token){if(cache.pending[key]?.token===token){delete cache.pending[key];cache.items[key]={payload:row.payload,deleted:row.deleted,revision:Number(row.revision)}}else if(cache.pending[key]){cache.pending[key].base=Number(row.revision);cache.items[key].revision=Number(row.revision)}return cache}
export async function createSync({changed,state}){
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 const client=createClient(url,publishableKey,{auth:{storageKey:'bikefit-supabase-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 let user=null,cache=empty(),working=false,again=false,conflicts=[],timer,ready=false,epoch=0;
 function store(){if(user)localStorage.setItem(prefix+user.id,JSON.stringify(cache))}
 function publish(){changed(visibleItems(cache),user);state({user,working,ready,pending:Object.keys(cache.pending).length,conflicts})}
 function error(e){state({user,working:false,ready,pending:Object.keys(cache.pending).length,conflicts,error:e?.message||String(e)})}
 function load(id){try{const x=JSON.parse(localStorage.getItem(prefix+id)||'null');return x?.items&&x?.pending?x:empty()}catch{return empty()}}
 async function fetchAll(id){let rows=[];for(let offset=0;;offset+=500){const {data,error}=await client.from(table).select('item_key,payload,revision,deleted').eq('user_id',id).order('item_key').range(offset,offset+499);if(error)throw error;rows.push(...data);if(data.length<500)return rows}}
 async function sync(){
  if(!user)return;if(working){again=true;return}working=true;const id=user.id,at=epoch;conflicts=[];state({user,working,ready,pending:Object.keys(cache.pending).length,conflicts});
  try{
   let rows=await fetchAll(id);if(at!==epoch)return;const byKey=new Map(rows.map(r=>[r.item_key,r]));
   mergeRemote(cache,rows);
   for(const [key,p] of Object.entries(cache.pending)){
    if(at!==epoch)return;const remote=byKey.get(key),rev=Number(remote?.revision||0);
    if(rev!==p.base){conflicts.push({key,remote:remote||null});continue}
    const body={user_id:id,item_key:key,payload:p.payload,deleted:p.deleted};
    const res=rev===0?await client.from(table).insert(body).select('item_key,payload,revision,deleted').single():await client.from(table).update({payload:p.payload,deleted:p.deleted}).eq('user_id',id).eq('item_key',key).eq('revision',rev).select('item_key,payload,revision,deleted').maybeSingle();
    if(at!==epoch)return;
    if(res.error){if(res.error.code==='23505'){again=true;continue}throw res.error}
    if(!res.data){again=true;continue}
    acknowledge(cache,key,res.data,p.token);store();
   }
   if(at!==epoch)return;ready=true;store();working=false;publish();
  }catch(e){if(at===epoch){working=false;try{store()}catch{}error(e)}}
  finally{if(at===epoch){working=false;if(again){again=false;clearTimeout(timer);timer=setTimeout(sync,400)}}}
 }
 function setUser(next){if(next?.id===user?.id)return;epoch++;clearTimeout(timer);working=false;again=false;conflicts=[];ready=false;user=next||null;cache=user?load(user.id):empty();publish();if(user)sync()}
 function change(key,payload,deleted=false){if(!user)throw Error('Nicht angemeldet.');const before=JSON.stringify(cache);queueItem(cache,key,payload,deleted);try{store()}catch(e){cache=JSON.parse(before);throw e}publish();clearTimeout(timer);timer=setTimeout(sync,300)}
 function resolve(key,useLocal){const c=conflicts.find(x=>x.key===key);if(!c)return;const p=cache.pending[key];if(!p)return;if(useLocal){p.base=Number(c.remote?.revision||0);p.token=uid()}else{delete cache.pending[key];if(c.remote)cache.items[key]={payload:c.remote.payload,deleted:c.remote.deleted,revision:Number(c.remote.revision)};else delete cache.items[key]}store();conflicts=conflicts.filter(x=>x.key!==key);publish();sync()}
 const {data,error:sessionError}=await client.auth.getSession();if(sessionError)error(sessionError);setUser(data?.session?.user);
 client.auth.onAuthStateChange((event,session)=>{setTimeout(()=>setUser(session?.user),0)});
 window.addEventListener('online',sync);window.addEventListener('focus',sync);setInterval(()=>{if(user&&document.visibilityState==='visible')sync()},30000);
 return {sync,change,resolve,get user(){return user},get items(){return visibleItems(cache)},get ready(){return ready},async signIn(email,password){const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;setUser(data.user)},async signUp(email,password){const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:'https://stoni1971.github.io/bikefit-lab/'}});if(error)throw error;if(data.session)setUser(data.user);return Boolean(data.session)},async signOut(){const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;setUser(null)}}
}
