(() => {
  async function authClient(){ return window.verboCloud.client(); }
  const element=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
  function setMessage(container,message){container.replaceChildren(element('p','profile-message',message))}
  function updateWelcome(user){
    const heading=document.querySelector('.welcome h1');
    if(!heading)return;
    const meta=user?.user_metadata||{};
    const fullName=typeof meta.full_name==='string'?meta.full_name:typeof meta.name==='string'?meta.name:'';
    const firstName=fullName.trim().split(/\s+/)[0];
    heading.textContent=firstName?firstName+', que bom te ver por aqui':'Bom te ver por aqui';
    const dot=document.createElement('span');dot.textContent='.';heading.appendChild(dot);
  }
  function updateNavAvatar(user){
    updateWelcome(user);
    const icon=document.querySelector('[data-nav="perfil"] span');
    if(!icon)return;
    icon.replaceChildren(document.createTextNode('☺'));
    icon.classList.remove('nav-profile-photo');
    const photo=user?.user_metadata?.avatar_url||user?.user_metadata?.picture;
    if(!photo)return;
    try{
      const url=new URL(photo);
      if(url.protocol!=='https:')return;
      const img=document.createElement('img');
      img.alt='';img.referrerPolicy='no-referrer';
      img.onerror=()=>{img.remove();icon.textContent='☺';icon.classList.remove('nav-profile-photo')};
      img.onload=()=>{icon.replaceChildren(img);icon.classList.add('nav-profile-photo')};
      img.src=url.href;
    }catch{}
  }
  authClient().then(client=>{
    if(!client)return;
    client.auth.onAuthStateChange((_event,session)=>updateNavAvatar(session?.user));
  }).catch(()=>updateNavAvatar(null));
  window.openProfile=async function(){
    openSheet('Seu perfil','<div id="profile-body"><p>Carregando seu perfil...</p></div>');
    const body=document.querySelector('#profile-body');
    let client;try{client=await authClient()}catch(error){setMessage(body,error.message||'Não foi possível carregar o perfil.');return}
    if(!client){
      body.innerHTML='<div class="profile-hero"><div class="profile-avatar placeholder">☺</div><h3>Seu cantinho no Verbo</h3><p>Entre na sua conta para exibir seu nome e sua foto de perfil.</p></div><div class="profile-notice">O login está em preparação e ainda precisa ser configurado.</div><button class="social-button" disabled><span class="google-mark">G</span> Continuar com Google</button>';
      return;
    }
    try{
      const {data:{user},error}=await client.auth.getUser();if(error&&error.name!=='AuthSessionMissingError')throw error;
      if(!user){
        body.innerHTML='<div class="profile-hero"><div class="profile-avatar placeholder">☺</div><h3>Que bom ter você aqui</h3><p>Entre para deixar este espaço com a sua cara.</p></div><div class="profile-feedback" role="status"></div><button class="social-button" data-provider="google"><span class="google-mark">G</span> Continuar com Google</button>';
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
