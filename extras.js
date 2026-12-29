const isEnglish = new URLSearchParams(location.search).get('lang') === 'en';
const tLang = (pt, en) => isEnglish ? en : pt;
(() => {
  const t = tLang, $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const email = $('.contact-link-value').textContent.trim();
  const icon = id => '<img class="tech-icon" alt="" src="assets/icons/'+id+'.svg">';
  const add = (target, html) => $(target).insertAdjacentHTML('beforeend', html);
  if (isEnglish) {
    document.documentElement.lang = 'en';
    document.title = 'João Pedro Gonzaga — Data Analysis & IT';
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      node.data = node.data.split('\n').map(line => {
        const key = line.trim();
        return Object.hasOwn(english,key) ? line.replace(key,english[key]) : line;
      }).join('\n');
    }
    all('[aria-label],img').forEach(el => {
      for (const attr of ['aria-label','alt']) {
        const label = el.getAttribute(attr);
        if (english[label]) el.setAttribute(attr,english[label]);
      }
    });
    $('#lang').textContent = 'PT';
    $('#lang').lang = 'pt-BR';
  }
  const root=document.documentElement;
  if(root.classList.contains('language-entry')){
    const anchor=sessionStorage.getItem('languageSection');
    const offset=Number(sessionStorage.getItem('languageOffset'));
    sessionStorage.removeItem('languageTarget');
    sessionStorage.removeItem('languageSection');
    sessionStorage.removeItem('languageOffset');
    window.addEventListener('load',()=>{
      const section=document.getElementById(anchor);
      if(section)window.scrollTo({top:section.offsetTop+section.offsetHeight*offset,behavior:'instant'});
    },{once:true});
  }
  window.addEventListener('pageshow',()=>root.classList.remove('language-exit'));
  $('#lang').onclick = () => {
    if(root.classList.contains('language-exit'))return;
    const url = new URL(location.href);
    if (isEnglish) url.searchParams.delete('lang');
    else url.searchParams.set('lang','en');
    const section=all('main > section[id]').reverse().find(s=>s.offsetTop<=scrollY+2);
    try {
      sessionStorage.setItem('languageTarget',url.href);
      sessionStorage.setItem('languageSection',section?.id || 'top');
      sessionStorage.setItem('languageOffset',section?(scrollY-section.offsetTop)/section.offsetHeight:0);
    } catch {}
    root.classList.add('language-exit');
    setTimeout(()=>location.assign(url),motion?180:0);
  };

  const modal = $('#viewer');
  function show(title,content,mode='') {
    modal.className = mode;
    modal.innerHTML = `<header><h2 id="viewer-title"></h2><button aria-label="${t('Fechar','Close')}" autofocus>×</button></header>${content}`;
    $('#viewer-title').textContent = title;
    $('#viewer header button').onclick = () => modal.close();
    if (!modal.open) modal.showModal();
  }
  modal.onclose = () => modal.replaceChildren();
  modal.onclick = e => {
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
  };
  const cv = t('Currículo','Résumé');
  function documentView(title,file) {
    show(title,`<a class="project-link" target="_blank" rel="noopener">${t('Abrir arquivo','Open file')} ↗</a>`,'document-view');
    $('#viewer a').href = file;
    const pdf = /\.pdf$/i.test(file);
    const media = document.createElement(pdf?'iframe':'img');
    media.title = media.alt = title;
    media.src = file;
    modal.append(media);
  }
  add('.about-actions','<button id="resume" class="btn btn-ghost">'+cv+' ↗</button>');
  $('#resume').onclick = () => {
    show(cv, '', 'cv-view');
    const download = document.createElement('a');
    download.href = t('assets/curriculo.pdf','assets/resume.pdf');
    download.download = t('Curriculo_Joao_Pedro_PT.pdf','Resume_Joao_Pedro_EN.pdf');
    download.textContent = t('Baixar PDF','Download PDF') + ' ↓';
    $('#viewer header button').before(download);
    modal.append($(t('#cv-pt-BR','#cv-en')).content.cloneNode(true));
    modal.scrollTop = 0;
  };
  add('.contact-cta-row', '<button class="btn btn-ghost" aria-live="polite" id="copy"></button>');
  const copy = $('#copy'), copyLabel = t('Copiar e-mail','Copy email');
  copy.textContent = copyLabel;
  let reset;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = t('✓ Copiado','✓ Copied');
      clearTimeout(reset);
      reset = setTimeout(()=>copy.textContent=copyLabel,1800);
    } catch {
      show(copyLabel,'<input readonly aria-label="Email">','compact');
      const box=$('#viewer input');
      box.value=email; box.select();
    }
  };

  const skills = [
    ['python','Python',t('Pandas, NumPy e Matplotlib para explorar dados','Explore data with Pandas, NumPy and Matplotlib')],
    ['sqlite','SQL','NovaLoja · JOIN, CTE, GROUP BY'],
    ['powerbi','Power BI',t('Segur Pro · Extração e conferência de dados','Segur Pro · Data exports and validation')],
    ['sqlite','SQLite',t('Clar IA · Dados de agendamento','Clar IA · Appointment data')],
    ['nodedotjs','Node.js','Clar IA · Express, WhatsApp'],
    ['javascript','JavaScript',t('Este portfólio · HTML, CSS e animações','This site · HTML, CSS and animations')],
    ['twilio','APIs','Clar IA · Twilio, OpenAI, Google Calendar'],
    ['github','Git & GitHub',t('Versões deste site e do projeto SQL','Version control for this site and the SQL project')],
    ['postgresql','PostgreSQL','Contaae · Prisma'],
    ['react','React','Contaae · Vite, TypeScript']
  ];
  for(const [id,name,detail] of skills) add('.skills-list',`<button class="skill tile" aria-expanded="false">${icon(id)}<strong>${name}</strong><small>${detail}</small></button>`);
  add('.skills-list',`<p>${t('Inglês intermediário · Lógica de programação','Intermediate English · Programming logic')}</p>`);
  all('.skill').forEach(el=>el.onclick=()=>el.setAttribute('aria-expanded',String(el.getAttribute('aria-expanded')!=='true')));

  const cases = [
    {
      name:'Clar IA', logos:['nodedotjs','sqlite','twilio','html5','render'],
      summary:t('Uma conversa no WhatsApp vira uma consulta agendada. A equipe acompanha os horários no painel da clínica e no Google Agenda.','A WhatsApp conversation becomes a booked appointment. Clinic staff track bookings in the dashboard and Google Calendar.'),
      problem:t('Como marcar uma consulta sem uma longa troca de mensagens?','How can patients book an appointment without a long message thread?'),
      work:t('Desenvolvi o fluxo de atendimento por linguagem natural, a sincronização da agenda e o painel de gestão.','I built the natural language booking flow, calendar sync and management dashboard.'),
      architecture:'WhatsApp → Twilio → Node.js / Express → SQLite + Google Calendar',
      challenge:t('Manter a conversa do paciente e os horários da equipe em sincronia.','Keeping the patient conversation and the team calendar in sync.'),
      lesson:t('Uma confirmação precisa indicar o dia e a hora com clareza, tanto na conversa quanto no painel.','A confirmation needs to show the date and time clearly in both the chat and the dashboard.'),
      focus:t('Agendamento','Booking'), origin:'73% 33%',
      phone:`<b>Clar IA</b><span>${t('Olá! Tem horário amanhã?','Hi! Any openings tomorrow?')}</span><span>${t('Sim, às 14h. Posso marcar?','Yes, at 2 pm. Book it?')}</span><span>${t('Pode sim!','Yes, please!')}</span><strong>✓ ${t('Agendado','Booked')}</strong>`
    },
    {
      name:'Contaae', logos:['typescript','nodedotjs','postgresql','react','stripe','vercel'],
      summary:t('Um painel para acompanhar o saldo, prever despesas recorrentes e ver quanto falta para alcançar cada meta de economia.','A dashboard to track balances, plan for recurring expenses and check progress toward savings goals.'),
      problem:t('Como entender o efeito das contas recorrentes sobre o dinheiro disponível no mês?','How do recurring bills affect the money available this month?'),
      work:t('Desenvolvi a plataforma de controle financeiro e integrei as assinaturas pelo Stripe.','I built the personal finance platform and integrated Stripe subscriptions.'),
      architecture:'React / Vite → Node.js / Express → Prisma → PostgreSQL · Stripe',
      challenge:t('Separar os lançamentos pessoais das cobranças da assinatura do próprio serviço.','Keeping personal transactions separate from payments for the service itself.'),
      lesson:t('Mostrar o progresso de uma meta junto ao saldo dá contexto aos lançamentos do mês.','Showing savings progress alongside the balance gives context to monthly transactions.'),
      focus:t('Funcionalidades','Features'),origin:'35% 76%',
      phone:`<b>Contaae</b><small>${t('Meta do mês','Monthly goal')}</small><strong>68%</strong><i class="goal-track"></i><span>${t('Entradas','Income')} ↗</span><span>${t('Despesas','Expenses')} ↘</span>`
    },
    {
      name:t('Análise com SQL','SQL analysis'), code:'SQL',logos:['sqlite','python','github'],
      summary:t('Do pedido ao faturamento por categoria. Consultas em SQLite exploram as vendas da NovaLoja, uma loja virtual simulada.','From orders to revenue by category. SQLite queries explore sales for NovaLoja, a simulated online store.'),
      problem:t('Quais produtos, categorias e clientes mais contribuem para as vendas?','Which products, categories and customers drive sales?'),
      work:t('Escrevi consultas para limpar os dados, relacionar pedidos e produtos e agrupar o faturamento por categoria.','I wrote queries to clean data, join orders to products and group revenue by category.'),
      architecture:t('Dados simulados → SQLite → Consultas SQL → Indicadores de vendas','Simulated data → SQLite → SQL queries → Sales metrics'),
      challenge:t('Relacionar itens e pedidos sem contar a mesma venda mais de uma vez.','Joining line items to orders without counting a sale twice.'),
      lesson:t('Conferir o que cada linha representa antes de somar valores ajuda a evitar totais duplicados.','Checking what each row represents before summing values helps prevent duplicate totals.'),
      focus:t('Consulta SQL','SQL query'),origin:'7% 34%',
      phone:`<b>NovaLoja</b><small>${t('Vendas por categoria','Sales by category')}</small><span class="sales-bars"><i></i><i></i><i></i><i></i><i></i></span><span>GROUP BY</span>`
    }
  ];
  const cards=all('.project');
  const deck=$('.projects');
  const number=n=>String(n).padStart(2,'0');
  const counter=i=>number(i+1)+' / '+number(cards.length);
  const projectNav=document.createElement('nav');
  projectNav.className='project-nav';
  projectNav.ariaLabel=t('Escolher projeto','Choose a project');
  $('#projetos .section-head').append(projectNav);
  const phoneMarkup=item=>`<span class="case-phone" aria-hidden="true">${item.phone}</span>`;
  const canTilt=motion && matchMedia('(pointer:fine)').matches;
  let activeCase=0;
  const chip=$('#cursorChip');
  if(chip)chip.firstChild.textContent=t('Explorar ','Explore ');

  function openCase(i,source){
    activeCase=i;
    const item=cases[i],card=cards[i];
    const shot=card.querySelector('.window-shot img');
    const fields=[
      [t('Problema','Problem'),item.problem],
      [t('Solução','Solution'),item.summary],
      [t('Minha contribuição','My contribution'),item.work],
      [t('Arquitetura','Architecture'),item.architecture],
      [t('Desafio','Challenge'),item.challenge],
      [t('Aprendizado','Takeaway'),item.lesson]
    ];
    const src=shot.getAttribute('src');
    show(item.name,`
      <nav class="case-switch" aria-label="${projectNav.ariaLabel}">
        <button data-step="-1">← ${t('Anterior','Previous')}</button>
        <span>${counter(i)}</span>
        <button data-step="1">${t('Próximo','Next')} →</button>
      </nav>
      <div class="case-grid">
        <div class="gallery">
          <div class="media-stage"></div>
          <div class="gallery-tools">
            ${[t('Visão geral','Overview'),item.focus,t('Celular','Phone'),t('▷ Vídeo','▷ Video')].map((name,n)=>`<button data-view="${n}">${name}</button>`).join('')}
          </div>
          <p class="media-caption" aria-live="polite"></p>
          <a href="${src}" target="_blank" rel="noopener">${t('Abrir imagem original','Open original image')} ↗</a>
        </div>
        <div class="case-copy">
          ${fields.map(([label,value])=>`<h3>${label}</h3><p>${value}</p>`).join('')}
          <h3>${t('Tecnologias','Technologies')}</h3>
          ${card.querySelector('.project-stack').outerHTML}
          ${i<2?`<p class="availability">${t('A demonstração externa pode estar indisponível.','The external demo may be unavailable.')}</p>`:''}
          ${card.querySelector('.project-link').outerHTML}
        </div>
      </div>`,'expanded');
    modal.dataset.case=i;
    modal.scrollTop=0;
    const stage=$('.media-stage');
    const views=all('.gallery-tools button');
    const captions=[
      t('Clique na imagem para ampliar.','Select the image to zoom in.'),
      t('Detalhe da captura original.','Detail of the original screenshot.'),
      t('Ilustração da interface móvel com dados de exemplo.','Illustrative mobile interface with sample data.'),
      t('Prévia animada da captura original.','Animated preview of the original screenshot.')
    ];
    function selectView(n){
      views.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(n===k)));
      $('.media-caption').textContent=captions[n];
      stage.replaceChildren();
      if(n===3){
        stage.innerHTML=`<video src="assets/tour${i}.mp4" controls autoplay muted playsinline></video>`;
        return;
      }
      if(n===2){
        stage.innerHTML=phoneMarkup(item);
        return;
      }
      stage.innerHTML=`<button class="magnifier" aria-label="${t('Alternar zoom','Toggle zoom')}" aria-pressed="${n===1}"><img src="${src}" alt="${item.name}"></button>`;
      const zoom=$('.magnifier');
      zoom.style.setProperty('--origin',item.origin);
      const aim=e=>{
        const r=zoom.getBoundingClientRect();
        zoom.style.setProperty('--origin',100*(e.clientX-r.left)/r.width+'% '+100*(e.clientY-r.top)/r.height+'%');
      };
      zoom.onclick=e=>{
        if(e.detail)aim(e);
        zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'));
      };
      zoom.onpointermove=e=>{if(e.pointerType==='mouse' && zoom.getAttribute('aria-pressed')==='true')aim(e)};
    }
    views.forEach((b,n)=>b.onclick=()=>selectView(n));
    selectView(0);
    all('.case-switch button').forEach(b=>b.onclick=()=>changeCase(Number(b.dataset.step)));
    if(motion && source){
      const from=source.getBoundingClientRect(),to=stage.getBoundingClientRect();
      stage.animate([{transformOrigin:'0 0',transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width})`,opacity:.35},{transformOrigin:'0 0',transform:'none',opacity:1}],{duration:460,easing:'cubic-bezier(.2,.8,.25,1)'});
    }
  }
  function changeCase(step){
    openCase((activeCase+step+cards.length)%cards.length);
    $('.case-switch button[data-step="'+step+'"]').focus({preventScroll:true});
  }
  modal.addEventListener('keydown',e=>{
    if(!modal.classList.contains('expanded')||e.target.closest('video')||!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    changeCase(e.key==='ArrowRight'?1:-1);
  });

  cards.forEach((card,i)=>{
    const item=cases[i],link=card.querySelector('.window'),shot=link.querySelector('img');
    card.id='case-'+i;
    card.dataset.case=i;
    card.dataset.sequence=i+1;
    card.style.setProperty('--order',i);
    card.classList.add('tile');
    card.classList.remove('reveal');
    card.removeAttribute('data-reveal');
    const jump=document.createElement('button');
    jump.ariaLabel=item.name;
    jump.textContent=number(i+1);
    const jumpToCard=()=>{
      if(!deck.classList.contains('stackable'))return card.scrollIntoView({block:'start'});
      const stride=card.offsetHeight+parseFloat(getComputedStyle(deck).rowGap);
      const top=scrollY+deck.getBoundingClientRect().top+i*stride-parseFloat(getComputedStyle(card).top);
      window.scrollTo({top});
    };
    jump.onclick=jumpToCard;
    card.addEventListener('focusin',e=>{
      if(e.target.matches(':focus-visible') && Number(card.style.getPropertyValue('--covered'))>.1)jumpToCard();
    });
    projectNav.append(jump);
    shot.alt=item.name;
    link.removeAttribute('target');
    link.href='#viewer';
    link.ariaLabel=t('Explorar ','Explore ')+item.name;
    link.insertAdjacentHTML('beforeend',phoneMarkup(item)+`<span class="float-tech" aria-hidden="true">${icon(item.logos[0])} ${['Node.js','TypeScript','SQLite'][i]}</span>`);
    card.querySelector('h3').textContent=item.name;
    card.querySelector('.project-body p').textContent=item.summary;
    const stack=card.querySelector('.project-stack');
    if(i===2)stack.innerHTML='<li>SQLite</li><li>Python</li><li>GitHub</li>';
    stack.querySelectorAll('li').forEach((li,n)=>li.insertAdjacentHTML('afterbegin',icon(item.logos[n])));
    const external=card.querySelector('.project-link');
    external.firstChild.textContent=i===2?t('Ver código','Source code'):t('Site externo','External site');
    const details=document.createElement('button');
    details.className='details';
    details.textContent=t('Explorar projeto ↗','Explore project ↗');
    const actions=document.createElement('div');
    actions.className='case-actions';
    external.before(actions);
    actions.append(details,external);
    link.onclick=details.onclick=e=>{e.preventDefault();openCase(i,link)};
    if(canTilt){
      link.onpointermove=e=>{
        const r=link.getBoundingClientRect();
        link.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*10+'deg');
        link.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*14+'deg');
      };
    }
  });
  function updateStack(){
    const tops=cards.map(card=>card.getBoundingClientRect().top);
    let current=0;
    cards.forEach((card,i)=>{
      const covered=deck.classList.contains('stackable')?Math.max(0,Math.min(1,1-((tops[i+1]??Infinity)-tops[i])/card.offsetHeight)):0;
      if(tops[i]<innerHeight*.52)current=i;
      const value=covered.toFixed(3);
      if(card.style.getPropertyValue('--covered')!==value)card.style.setProperty('--covered',value);
    });
    if(projectNav.dataset.current!==String(current)){
      projectNav.dataset.current=current;
      Array.from(projectNav.children).forEach((button,i)=>button.setAttribute('aria-current',String(i===current)));
    }
  }
  function sizeStack(){
    deck.classList.toggle('stackable',motion && innerWidth>900 && cards.every(c=>c.offsetHeight+178<innerHeight));
    updateStack();
  }
  let pending=false;
  addEventListener('scroll',()=>{
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{pending=false;updateStack()});
  },{passive:true});
  addEventListener('resize',sizeStack);
  new ResizeObserver(sizeStack).observe(deck);
  sizeStack();

  const commands = all('#sdList a').map(a=>[a.ariaLabel,()=>$(a.hash).scrollIntoView()]);
  commands.push([cv,()=>$('#resume').click()],[copyLabel,()=>copy.click()],['Terminal',()=>$('#shell input').focus()],[t('Trocar tema','Toggle theme'),()=>$('#themeToggle').click()]);
  function palette(){
    show(t('Ir para','Jump to'),'<input type="search" autocomplete="off"><div class="options"></div>','compact');
    const input=$('#viewer input');
    input.placeholder=input.ariaLabel=t('Buscar comando…','Find a command…');
    input.oninput=()=>{
      $('.options').replaceChildren();
      for(const [name,run] of commands){
        if(!name.toLowerCase().includes(input.value.toLowerCase()))continue;
        const item=document.createElement('button');
        item.textContent=name;
        item.onclick=()=>{modal.close();setTimeout(run,40)};
        $('.options').append(item);
      }
    };
    input.oninput(); input.focus();
    input.onkeydown=e=>{if(e.key==='Enter')$('.options button')?.click()};
    modal.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const items=all('#viewer input,.options button');
      items[(items.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus();
    };
    modal.addEventListener('close',()=>modal.onkeydown=null,{once:true});
  }
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette()}
  });
  const help='help · skills · projects · github · contact · clear';
  add('.code-window',`<form id="shell"><output aria-live="polite">${help}</output><div class="prompt"><button type="button" class="jp-secret" aria-label="${t('JP · Surpresa','JP · Surprise')}">jp</button> ~ $ <input aria-label="Terminal" placeholder="help" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"></div><button aria-label="${t('Executar','Run')}">↵</button></form>`);
  const output=$('#shell output');
  const secrets='whoami · jiu-jitsu · oss · matrix · vasco · 404 · '+t('perdido','lost')+' · tema vasco · tema bjj · tema reset';
  console.info(t('Achou uma pista! Digite vasco no terminal da seção Skills.','You found a clue! Type vasco in the Skills terminal.'));

  const celebration = $('#celebration');
  const stadiumLabel = 'São Januário · 1898';
  const beltLabel = 'Faixa azul · 2 graus';
  let endCelebration, frame;
  function dismissCelebration(){
    clearTimeout(endCelebration);
    cancelAnimationFrame(frame);
    celebration.hidden=true;
  }
  celebration.onclick=dismissCelebration;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')dismissCelebration();
  });

  function celebrate(sport){
    dismissCelebration();
    const football=sport==='vasco';
    celebration.className=sport;
    $('#celebration strong').textContent=football?'VASCO DA GAMA':'GUARDEIRO BRABO';
    $('#celebration small').textContent=football?stadiumLabel:beltLabel;
    const confetti=$('#celebration .confetti');
    confetti.replaceChildren();
    if(motion && football){
      for(let i=0;i<54;i++){
        const piece=document.createElement('i');
        piece.style.left=Math.random()*100+'%';
        piece.style.background=['#ffe09c','#fff','#ff3949','#141821'][i%4];
        piece.style.animationDelay=(.95+Math.random()*1.6)+'s';
        confetti.append(piece);
      }
    }
    celebration.hidden=false;
    if(football){
      const cup=$('#cup');
      const arms=all('#celebration .arm');
      const sleeves=all('#celebration .sleeve');
      const start=performance.now();
      function lift(now){
        const progress=motion?Math.min(1,Math.max(0,(now-start-240)/880)):1;
        const rise=(1-Math.cos(progress*Math.PI))/2;
        const y=195-145*rise;
        cup.setAttribute('transform','translate(0 '+(y-50)+')');
        // Os punhos seguem as alças, com cotovelos flexionados para fora.
        arms.forEach((arm,i)=>{
          const side=i===0?-1:1;
          const elbow=154+(y-154)*.5+24*(1-rise);
          const x=160+side*(68+32*Math.sin(Math.PI*rise));
          const shoulder=160+side*38;
          const angle=Math.atan2(elbow-177,x-shoulder)*180/Math.PI;
          sleeves[i].setAttribute('transform',`translate(${shoulder} 177) rotate(${angle})`);
          arm.setAttribute('d',`M${shoulder} 177 L${x} ${elbow} L${160+side*52} ${y}`);
        });
        if(progress<1)frame=requestAnimationFrame(lift);
      }
      lift(start);
    }
    endCelebration=setTimeout(dismissCelebration,4400);
  }

  function vasco(){
    celebrate('vasco');
    output.innerHTML=`<span class="vasco-flag" lang="pt-BR" translate="no">
      <svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true"><path fill="#ed243b" d="M17 3H47L40 24L61 17V47L40 40L47 61H17L24 40L3 47V17L24 24Z"/></svg>
      <span><strong>VASCO DA GAMA</strong><small>${stadiumLabel}</small></span>
    </span>`;
  }
  function tatame(){
    celebrate('bjj');
    output.innerHTML=`<span class="dojo" lang="pt-BR" translate="no">
      <svg viewBox="0 0 96 96" width="78" height="78" stroke-linejoin="round" aria-hidden="true">
        <defs>
          <linearGradient id="mini-gi" x2=".35" y2="1">
            <stop stop-color="#303742"/><stop offset=".6" stop-color="#101319"/><stop offset="1" stop-color="#07090e"/>
          </linearGradient>
        </defs>
        <path fill="url(#mini-gi)" stroke="#73818b" stroke-width="1.3" d="M35 7h26l17 9q4 2 5 7l11 34-18 7-6-22-1 13 6 31-26 3-3-5-3 5-22-3 6-31-1-13-6 22-18-7 11-34q1-5 5-7Z"/>
        <path fill="#06090d" d="M35 7h26L48 34Z"/>
        <path fill="none" stroke="#404955" stroke-width="7" d="M33 9l15 29M63 9 37 56l-4 29"/>
        <path fill="none" stroke="#78838f" stroke-width="1.3" d="M30 10l15 28m15-28L34 56l-4 29M5 52l16 6m54 0 16-6M23 81l19 2m10 0 21-2"/>
        <path fill="none" stroke="#080a0f" stroke-width="2" d="M26 42l-2-14m46 14 2-14"/>
        <g fill="#286ae7" stroke="#0e306d" stroke-width="1.3">
          <path d="M25 51q23 3 46 0v10q-23 3-46 0ZM44 58 30 79l8 4 11-22Z"/>
          <g transform="translate(47 60) rotate(-26)" stroke="none">
            <rect width="9" height="27"/>
            <rect y="9" width="9" height="16" fill="#080910"/>
            <path d="M0 15h9M0 21h9" stroke="white" stroke-width="2.5"/>
          </g>
          <path d="M41 51h14l-2 12H43Z"/>
          <path d="M44 53l7 8" stroke="#90baff"/>
        </g>
      </svg>
      <span><strong>Guardeiro Brabo</strong><small>${beltLabel}</small></span>
    </span>`;
  }
  function matrix(){
    output.textContent=t('Acesso liberado. Olá, João Pedro!','Access granted. Hello, João Pedro!');
    if(!motion)return;
    const rain=document.createElement('span');
    rain.className='binary-rain';
    rain.ariaHidden='true';
    for(let i=0;i<32;i++){
      const column=document.createElement('i');
      column.textContent=Array.from({length:14},()=>Math.random()<.5?'0':'1').join('');
      column.style.animationDelay=Math.random()*.8+'s';
      rain.append(column);
    }
    output.prepend(rain);
    rain.onanimationend=event=>{if(event.target===rain)rain.remove()};
  }
  $('#shell .jp-secret').onclick=vasco;
  $('#shell').onsubmit=e=>{
    e.preventDefault();
    const input=$('#shell input'),cmd=input.value.trim().toLowerCase();
    const responses={
      help:help+' · '+t('Clique em jp para uma surpresa.','Click jp for a surprise.'),
      skills:skills.map(s=>s[1]).join(' · '),
      projects:all('.project h3').map(h=>h.textContent).join(' · '),
      github:'github.com/Jotap87k',contact:email,clear:'',secrets,
      whoami:t('João Pedro · Estudante de ADS em Salvador. Transformo dados em relatórios e automações com Python, SQL e Power BI.','João Pedro · Systems student in Salvador. I build reports and automate workflows with Python, SQL and Power BI.')
    };
    dismissCelebration();
    const skinCommand=cmd.match(/^(?:tema|theme)\s+(vasco|bjj|jiu[ -]?jitsu|reset)$/);
    if(['404','perdido','lost'].includes(cmd)){
      input.value='';
      location.assign(t('404.html','404.html?lang=en'));
      return;
    }else if(skinCommand){
      const skin=skinCommand[1].startsWith('jiu')?'bjj':skinCommand[1];
      document.dispatchEvent(new CustomEvent('portfolio-skin',{detail:skin}));
      globe(0);
      const name=skin==='vasco'?'Vasco':'Jiu-Jitsu';
      output.textContent=skin==='reset'?t('Paleta original restaurada.','Original theme restored.'):
        t(`Tema ${name} ativado. Para voltar, digite tema reset.`,`${name} theme enabled. Type theme reset to go back.`);
    }
    else if(['vasco','vasco da gama','crvg','1898'].includes(cmd))vasco();
    else if(cmd==='matrix')matrix();
    else if(['jiu-jitsu','jiujitsu','jiu jitsu','bjj','tatame','guardeiro','jiu'].includes(cmd))tatame();
    else if(cmd==='oss')output.textContent=t('🥋 OSS! No tatame eu puxo pra guarda. No Git, eu dou pull.','🥋 OSS! On the mat I pull guard. In Git I pull code.');
    else output.textContent=Object.hasOwn(responses,cmd)?responses[cmd]:'? '+help;
    input.value='';
    if(celebration.hidden)input.focus({preventScroll:true});
    else input.blur();
  };

  const certificates=portfolioSettings.certificates;
  if(certificates.length){
    add('.exp-head',`<h3 class="cert-title">${t('Certificados','Certificates')}</h3><div id="certs"></div>`);
    for(const cert of certificates){
      const b=document.createElement('button');
      b.className='tile';
      const title=t(cert.title,cert.en||cert.title);
      b.textContent=title+' ↗';
      b.onclick=()=>documentView(title,cert.file);
      $('#certs').append(b);
    }
  }
  add('.about-visual',`<div class="place tile"><canvas width="320" height="320" aria-hidden="true"></canvas><div>
    <strong>Salvador, BA</strong><div class="local-clock"><time></time><span>UTC−3</span></div><small>${t('Estudante de ADS','Systems student')}<br>${t('Dados e automação','Data & automation')}</small>
    <small><i class="status-dot"></i> ${t('Disponível para estágio','Open to internships')}</small></div></div>`);
  const clock=new Intl.DateTimeFormat(t('pt-BR','en-GB'),{timeZone:'America/Bahia',timeStyle:'medium'});
  const display=$('.place time');
  function tick(){
    display.dateTime=display.textContent=clock.format(new Date());
  }
  tick(); setInterval(tick,1000);

  const canvas=$('.place canvas'),ctx=canvas.getContext('2d'),rad=Math.PI/180;
  function globe(time){
    const center=-46+Math.sin(time/4900)*22;
    function point(lon,lat){
      const a=(lon-center)*rad, b=lat*rad;
      return [160+148*Math.sin(a)*Math.cos(b),160-148*Math.sin(b),Math.cos(a)*Math.cos(b)>0];
    }
    ctx.clearRect(0,0,320,320);
    ctx.strokeStyle=getComputedStyle(display).color;
    ctx.beginPath(); ctx.arc(160,160,148,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=.24;
    ctx.beginPath();
    for(let k=-75;k<=75;k+=15){
      ctx.moveTo(160+148*Math.abs(Math.sin(k*rad)),160);
      ctx.ellipse(160,160,148*Math.abs(Math.sin(k*rad)),148,0,0,2*Math.PI);
      ctx.moveTo(...point(center-90,k));ctx.lineTo(...point(center+90,k));

    }
    ctx.stroke();
    ctx.globalAlpha=.92;ctx.lineWidth=1.5;ctx.beginPath();
    for(const ring of coastlines){
      let visible=false;
      for(const [lon,lat] of ring){
        const [x,y,front]=point(lon,lat);
        if(front){if(visible)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
        visible=front;
      }
    }
    ctx.stroke();
    const [x,y]=point(-38.5,-12.97);
    ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
  }
  globe(0);
  if(motion){
    let timer;
    new IntersectionObserver(([entry])=>{
      clearInterval(timer);
      if(entry.isIntersecting)timer=setInterval(()=>{if(!document.hidden)globe(performance.now())},66);
    }).observe(canvas);
  }

  async function json(url){
    const res=await fetch(url,{signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error(res.status);
    return res.json();
  }
  if(portfolioSettings.nowPlaying){
    add('.about-visual',`<a id="music" class="tile" target="_blank" rel="noopener" hidden>${icon('spotify')}<span></span></a>`);
    async function refreshMusic(){
      const el=$('#music');
      try{
        const song=await json(portfolioSettings.nowPlaying);
        if(!song || !/^https:\/\/open\.spotify\.com\/track\//.test(song.url))throw Error();
        el.href=song.url;
        el.querySelector('span').textContent=t('Ouvindo agora','Now playing')+' · '+song.title+' — '+song.artist;
        el.hidden=false;
      }catch{el.hidden=true}
    }
    refreshMusic();setInterval(()=>{if(!document.hidden)refreshMusic()},60000);
  }

  if(!motion)return;
  all('.hero-title,.section-title,.contact-title').forEach(title=>{
    const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT),nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    let i=0;
    nodes.forEach(node=>{
      if(node.parentElement.matches('.accent'))return;
      node.replaceWith(...node.data.split(/(\s+)/).map(word=>{
        if(!word.trim())return word;
        const span=document.createElement('span');
        span.className='word';span.style.setProperty('--i',i++);span.textContent=word;
        return span;
      }));
    });
  });
  const timeline=$('.timeline');
  function scrollEffects(){
    const r=timeline.getBoundingClientRect();
    timeline.style.setProperty('--fill',Math.min(1,Math.max(0,(innerHeight*.78-r.top)/r.height)));
    $('.hero').style.setProperty('--shift',Math.min(scrollY*.16,144)+'px');
  }
  scrollEffects();addEventListener('scroll',scrollEffects,{passive:true});
  if(matchMedia('(pointer:fine)').matches){
    all('.tile,.float-card,.code-window').forEach(el=>{
      el.classList.add('lit');
      el.onpointermove=e=>{
        const r=el.getBoundingClientRect();
        el.style.setProperty('--x',e.clientX-r.left+'px');
        el.style.setProperty('--y',e.clientY-r.top+'px');
      };
    });
    all('.skill').forEach(el=>{
      const label=el.querySelector('strong'),text=label.textContent;
      let id;
      el.onpointerenter=()=>{
        clearInterval(id);
        let n=0;
        id=setInterval(()=>{
          label.textContent=text.slice(0,n)+text.slice(n).replace(/./g,()=> '01#+'[Math.floor(Math.random()*4)]);
          if(n++>=text.length)clearInterval(id);
        },32);
      };
      el.onpointerleave=()=>{clearInterval(id);label.textContent=text};
    });
  }
})();
