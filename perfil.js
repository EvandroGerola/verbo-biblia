(() => {
  let clientPromise;
  async function authClient(){
    const {supabaseUrl,supabasePublicKey}=window.VERBO_AUTH_CONFIG||{};
    if(!supabaseUrl||!supabasePublicKey)return null;
    if(location.protocol!=='https:'&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1')throw new Error('Abra o aplicativo em HTTPS ou localhost para usar o login.');
    if(!clientPromise)clientPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({createClient})=>createClient(supabaseUrl,supabasePublicKey)).catch(error=>{clientPromise=null;throw error});
    return clientPromise;
  }
  const element=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
  function setMessage(container,message){container.replaceChildren(element('p','profile-message',message))}
  window.openProfile=async function(){
    openSheet('Seu perfil','<div id="profile-body"><p>Carregando seu perfil...</p></div>');
    const body=document.querySelector('#profile-body');
    let client;try{client=await authClient()}catch(error){setMessage(body,error.message||'Não foi possível carregar o perfil.');return}
    if(!client){
      body.innerHTML='<div class="profile-hero"><div class="profile-avatar placeholder">☺</div><h3>Seu cantinho no Verbo</h3><p>Entre na sua conta para exibir seu nome e sua foto de perfil.</p></div><div class="profile-notice">O login está em preparação e ainda precisa ser configurado.</div><button class="social-button" disabled><span class="google-mark">G</span> Continuar com Google</button><button class="social-button" disabled><span>◈</span> Continuar com outra conta</button>';
      return;
    }
    try{
      const {data:{user},error}=await client.auth.getUser();if(error&&error.name!=='AuthSessionMissingError')throw error;
      if(!user){
        body.innerHTML='<div class="profile-hero"><div class="profile-avatar placeholder">☺</div><h3>Que bom ter você aqui</h3><p>Entre para deixar este espaço com a sua cara.</p></div><div class="profile-feedback" role="status"></div><button class="social-button" data-provider="google"><span class="google-mark">G</span> Continuar com Google</button><button class="social-button" disabled><span>◈</span> Outras contas em breve</button>';
        body.querySelectorAll('[data-provider]').forEach(button=>button.onclick=async()=>{button.disabled=true;try{const redirectTo=location.origin+location.pathname;const {error}=await client.auth.signInWithOAuth({provider:button.dataset.provider,options:{redirectTo}});if(error)throw error}catch(error){body.querySelector('.profile-feedback').textContent='Não foi possível entrar. Confira se o provedor está habilitado e tente novamente.';button.disabled=false}});
        return;
      }
      const meta=user.user_metadata||{},name=meta.full_name||meta.name||user.email||'Seu perfil';
      body.replaceChildren();const hero=element('div','profile-hero');const avatar=element('div','profile-avatar placeholder','☺');const photo=meta.avatar_url||meta.picture;
      if(photo){try{const url=new URL(photo);if(url.protocol==='https:'){const img=element('img');img.src=url.href;img.alt='Foto de perfil';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();avatar.appendChild(img)}}catch{}}
      hero.append(avatar,element('h3','',name));if(user.email)hero.appendChild(element('p','',user.email));body.appendChild(hero);
      const note=element('p','profile-note','Sua foto é exibida a partir da conta conectada, quando disponível.');body.appendChild(note);
      const logout=element('button','social-button','Sair da conta');logout.onclick=async()=>{logout.disabled=true;const {error}=await client.auth.signOut();if(error){note.textContent='Não foi possível sair. Tente novamente.';logout.disabled=false}else window.openProfile()};body.appendChild(logout);
    }catch(error){setMessage(body,'Não foi possível carregar sua conta. Verifique a conexão e tente novamente.')}
  };
})();
