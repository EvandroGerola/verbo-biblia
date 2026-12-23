(() => {
  const days = document.querySelector('.days');
  const count = document.querySelector('.journey-count');
  const note = document.querySelector('.journey-note');
  const names = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
  const key = 'verbo-reading-days';
  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  function readDays(){try {const dates=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(dates)?dates:[]} catch {return []}}
  function render(){
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
    const today = dateKey(now), completed = new Set(readDays());
    let total = 0;days.replaceChildren();
    names.forEach((name,index)=>{
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate()+index);
      const dayKey=dateKey(date), isToday=dayKey===today, isDone=completed.has(dayKey);
      if(isDone)total++;
      const item=document.createElement('div');item.className='day'+(isDone?' done':'')+(isToday?' today':'');
      item.setAttribute('aria-label',`${name}, ${date.toLocaleDateString('pt-BR')}${isToday?', hoje':''}${isDone?', leitura realizada':''}`);
      if(isToday)item.setAttribute('aria-current','date');
      const circle=document.createElement('span');circle.textContent=isDone?'✓':date.getDate();
      const label=document.createElement('small');label.textContent=name;
      item.append(circle,label);days.appendChild(item);
    });
    count.textContent=`${total} ${total===1?'dia':'dias'} de 7`;
    note.textContent='✧  Pequenos momentos, grandes transformações.';
  }
  window.addEventListener('verbo-reading-opened',()=>{const dates=readDays(),today=dateKey(new Date());if(!dates.includes(today)){dates.push(today);localStorage.setItem(key,JSON.stringify(dates))}render()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  render();
})();
