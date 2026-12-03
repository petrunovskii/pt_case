(() => {
  'use strict';
  const qs=(s,r=document)=>r.querySelector(s),qsa=(s,r=document)=>[...r.querySelectorAll(s)];
  qsa('[data-mobile-menu]').forEach(b=>b.addEventListener('click',()=>{const on=document.body.classList.toggle('nav-open');b.setAttribute('aria-expanded',String(on));}));
  const closeMobileMenu=()=>{document.body.classList.remove('nav-open');qsa('[data-mobile-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));};
  qsa('.side-nav a').forEach(link=>link.addEventListener('click',closeMobileMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMobileMenu();});
  const progress=qs('.reading-progress');
  if(progress){const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';};addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();}
  qsa('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
  qsa('.chip-tabs [role=tab]').forEach(b=>b.addEventListener('click',()=>{const root=b.closest('.audience-picker');qsa('[role=tab]',root).forEach(t=>t.setAttribute('aria-selected',String(t===b)));qsa('[role=tabpanel]',root).forEach(p=>p.hidden=p.id!==b.dataset.panel);}));
  qsa('.chip-tabs').forEach(list=>list.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;const tabs=qsa('[role=tab]',list);const current=tabs.indexOf(document.activeElement);let next=current;if(e.key==='ArrowRight')next=(current+1)%tabs.length;if(e.key==='ArrowLeft')next=(current-1+tabs.length)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;e.preventDefault();tabs[next].focus();tabs[next].click();}));
  qsa('[data-table-search]').forEach(input=>input.addEventListener('input',()=>{const root=input.closest('[data-filter-table]'),query=input.value.toLocaleLowerCase('ru').trim();let shown=0;qsa('tbody tr',root).forEach(r=>{r.hidden=!r.textContent.toLocaleLowerCase('ru').includes(query);if(!r.hidden)shown++;});const empty=qs('.no-results',root);if(empty)empty.hidden=shown>0;}));
  qsa('[data-qa-filter]').forEach(input=>input.addEventListener('input',()=>{const root=input.closest('[data-qa-search]'),query=input.value.toLocaleLowerCase('ru').trim();qsa('.qa-item',root).forEach(r=>{r.hidden=!r.textContent.toLocaleLowerCase('ru').includes(query);});}));
  qsa('[data-budget]').forEach(root=>{const totals=JSON.parse(qs('[data-budget-totals]',root).textContent);qsa('[data-budget-mode]',root).forEach(button=>button.addEventListener('click',()=>{const mode=Number(button.dataset.budgetMode);qsa('[data-budget-mode]',root).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));qs('.budget-total',root).textContent=new Intl.NumberFormat('ru-RU').format(totals[mode])+' ₽';qsa('.budget-row',root).forEach(row=>{const amount=JSON.parse(row.dataset.values)[mode];qs('[data-budget-value]',row).textContent=new Intl.NumberFormat('ru-RU').format(amount)+' ₽';qs('.budget-track span',row).style.width=(amount/totals[mode]*100)+'%';});}));});
  qsa('[data-quarter]').forEach(button=>button.addEventListener('click',()=>{const quarter=button.dataset.quarter;qsa('[data-quarter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));qsa('.gantt-row').forEach(r=>{const show=quarter==='all'||Number(r.dataset.qStart)<=Number(quarter)&&Number(r.dataset.qEnd)>=Number(quarter);r.hidden=!show;});}));
  qsa('[data-remote-media]').forEach(img=>{const fail=()=>img.closest('figure').classList.add('failed');img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();});
  qsa('[data-channel-avatar]').forEach(img=>{const fail=()=>img.hidden=true;img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();});
  const dialog=qs('#search-dialog'),search=qs('#site-search');
  if(dialog&&search){
    const open=()=>{dialog.showModal();search.focus();};
    qsa('[data-open-search]').forEach(b=>b.addEventListener('click',open));qs('[data-close-search]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});
    const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    search.addEventListener('input',()=>{const query=search.value.toLocaleLowerCase('ru').trim();const results=qs('.search-results');if(query.length<2){results.innerHTML='<p>Введите название активности или тему.</p>';return;}const words=query.split(/\s+/);const hits=(window.PT_SEARCH??[]).filter(item=>words.every(w=>(item.title+' '+item.text).toLocaleLowerCase('ru').includes(w))).map(item=>({item,score:words.reduce((n,w)=>n+(item.title.toLocaleLowerCase('ru').includes(w)?5:0)+(item.text.toLocaleLowerCase('ru').includes(w)?1:0),0)})).sort((a,b)=>b.score-a.score).slice(0,12);results.innerHTML=hits.length?hits.map(({item})=>'<a href="'+safe((document.body.dataset.base||'../')+item.path)+'"><strong>'+safe(item.title)+'</strong><small>'+safe(item.case)+'</small></a>').join(''):'<p>Ничего не найдено.</p>';});
  }
  const telegram=qs('.telegram-app');
  if(telegram){
    const rows=qsa('[data-channel]'),views=qsa('[data-channel-view]');
    const activate=(id,updateHash=true,mobile=true)=>{if(!rows.some(r=>r.dataset.channel===id))id=rows[0].dataset.channel;rows.forEach(r=>{const on=r.dataset.channel===id;r.classList.toggle('active',on);r.setAttribute('aria-pressed',String(on));});views.forEach(v=>v.hidden=v.dataset.channelView!==id);if(mobile)document.body.classList.add('tg-chat-open');if(updateHash)history.replaceState(null,'','#'+id);const active=views.find(v=>!v.hidden);if(active)document.title=qs('h1',active).textContent+'. Посты для Telegram';};
    rows.forEach(r=>r.addEventListener('click',()=>activate(r.dataset.channel)));
    const hash=location.hash.slice(1);activate(hash||'banksta',false,Boolean(hash));
    addEventListener('hashchange',()=>activate(location.hash.slice(1),false,true));
    qsa('[data-tg-back]').forEach(b=>b.addEventListener('click',()=>document.body.classList.remove('tg-chat-open')));
    const info=qs('.tg-info-panel');qsa('[data-tg-info]').forEach(b=>b.addEventListener('click',()=>{info.hidden=!info.hidden;}));
    qs('[data-channel-search]').addEventListener('input',e=>{const query=e.target.value.toLocaleLowerCase('ru');rows.forEach(r=>r.hidden=!r.textContent.toLocaleLowerCase('ru').includes(query));});
    const toast=(text)=>{const box=qs('.toast');box.textContent=text;box.classList.add('visible');setTimeout(()=>box.classList.remove('visible'),2200);};
    qsa('[data-copy-message]').forEach(button=>button.addEventListener('click',async()=>{const text=qs('[data-copy-content]',button.closest('.tg-message')).innerText;try{if(navigator.clipboard&&isSecureContext)await navigator.clipboard.writeText(text);else{const field=document.createElement('textarea');field.value=text;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();const copied=document.execCommand('copy');field.remove();if(!copied)throw new Error('Copy unavailable');}toast('Текст скопирован');}catch{const range=document.createRange();range.selectNodeContents(qs('[data-copy-content]',button.closest('.tg-message')));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);toast('Текст выделен. Нажмите Ctrl+C');}}));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){info.hidden=true;document.body.classList.remove('tg-chat-open');}});
  }
})();

/* Форматы-баблы: описание в окне, листание стрелками */
{
  const dlg = document.getElementById('fmt-dialog');
  if (dlg) {
    const panels = [...dlg.querySelectorAll('.fmt-panel')];
    const count = dlg.querySelector('.fmt-count');
    let cur = 0;
    const show = (k, push = true) => {
      cur = (k + panels.length) % panels.length;
      panels.forEach((p, i) => { p.hidden = i !== cur; });
      count.textContent = (cur + 1) + ' из ' + panels.length;
      dlg.querySelector('.fmt-scroll').scrollTop = 0;
      if (!dlg.open) { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
      if (push) { try { history.replaceState(null, '', '#format-' + (cur + 1)); } catch (e) {} }
    };
    const close = () => { dlg.close(); try { history.replaceState(null, '', location.pathname); } catch (e) {} };
    document.querySelectorAll('.bubble[data-k]').forEach(b => b.addEventListener('click', () => show(+b.dataset.k)));
    dlg.querySelectorAll('[data-fmt-prev]').forEach(b => b.addEventListener('click', () => show(cur - 1)));
    dlg.querySelectorAll('[data-fmt-next]').forEach(b => b.addEventListener('click', () => show(cur + 1)));
    dlg.querySelector('[data-fmt-close]').addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
    const m = location.hash.match(/^#format-(\d+)$/);
    if (m) show(+m[1] - 1, false);
  }
}
