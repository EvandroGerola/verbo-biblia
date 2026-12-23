(() => {
  let clientPromise;
  const info=()=>window.VERBO_AUTH_CONFIG||{};
  async function client(){const {supabaseUrl,supabasePublicKey}=info();if(!supabaseUrl||!supabasePublicKey)throw Error('O login ainda está sendo configurado.');if(!clientPromise)clientPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({createClient})=>createClient(supabaseUrl,supabasePublicKey)).catch(e=>{clientPromise=null;throw e});return clientPromise}
  async function user(){const api=await client();const {data,error}=await api.auth.getUser();if(error&&error.name!=='AuthSessionMissingError')throw error;return data.user}
  async function requireUser(){const person=await user();if(!person){toast('Entre no perfil para continuar');throw Error('LOGIN_REQUIRED')}return person}
  function check(result){if(result.error)throw result.error;return result.data}
  async function stats(keys){if(!keys.length)return [];return check(await (await client()).rpc('verbo_stats',{keys}))||[]}
  async function toggleLike(key,currentlyLiked){const person=await requireUser(),api=await client();if(currentlyLiked)check(await api.from('verbo_likes').delete().eq('post_key',key).eq('user_id',person.id));else check(await api.from('verbo_likes').insert({post_key:key,user_id:person.id}));}
  async function comments(key){const api=await client(),rows=[];for(let offset=0;;offset+=100){const page=check(await api.rpc('verbo_list_comments_with_avatars',{key}).range(offset,offset+99))||[];rows.push(...page);if(page.length<100)return rows}}
  async function addComment(key,body){const person=await requireUser(),meta=person.user_metadata||{},author=String(meta.full_name||meta.name||'Leitor').slice(0,80);check(await (await client()).from('verbo_comments').insert({post_key:key,user_id:person.id,author,body}));}
  async function bookmarks(){const person=await requireUser(),api=await client();let rows=check(await api.from('verbo_bookmarks').select('post_key').eq('user_id',person.id))||[];const migrationKey='verbo-saved-migrated-'+person.id;if(!localStorage.getItem(migrationKey)){let oldReader={},oldDaily=[];try{oldReader=JSON.parse(localStorage.getItem('verbo-reading-saved')||'{}')||{};oldDaily=JSON.parse(localStorage.getItem('verbo-saved')||'[]')||[]}catch{}const keys=[...Object.keys(oldReader),...oldDaily.map(id=>typeof id==='number'?'legacy-'+id:String(id))].filter(key=>/^(\d+-\d+-\d+|daily-\d+-\d+-\d+|legacy-[1-3])$/.test(key));const existing=new Set(rows.map(row=>row.post_key));for(const key of new Set(keys)){if(!existing.has(key)){check(await api.from('verbo_bookmarks').insert({user_id:person.id,post_key:key}));rows.push({post_key:key});existing.add(key)}}localStorage.setItem(migrationKey,'1')}return rows}
  async function toggleBookmark(key,isSaved){const person=await requireUser(),api=await client();if(isSaved)check(await api.from('verbo_bookmarks').delete().eq('post_key',key).eq('user_id',person.id));else check(await api.from('verbo_bookmarks').insert({post_key:key,user_id:person.id}));}
  function fail(e){if(e.message!=='LOGIN_REQUIRED')toast('Não foi possível sincronizar. Tente novamente.')}
  window.verboCloud={client,user,stats,toggleLike,comments,addComment,bookmarks,toggleBookmark,fail};
  if(info().supabaseUrl && location.protocol!=='file:') client().catch(()=>{});
})();
