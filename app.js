const heroes = [
  { id: 'rogue', name: 'Каэль', role: 'Плут', hp: 32, max: 38, ac: 16, scores: [10,18,14,12,12,10], round: 1 },
  { id: 'mage', name: 'Лира', role: 'Волшебница', hp: 24, max: 27, ac: 12, scores: [8,14,12,18,14,10], round: 1 }
];
const abilities = ['Сила','Ловкость','Телосложение','Интеллект','Мудрость','Харизма'];
const themes = { system:'Системная', light:'Светлая', dark:'Тёмная', amoled:'AMOLED' };
const paths = {
  lore:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M15 15l6 6',
  hero:'M5 21v-2a7 5 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  fight:'M3 3l4 1 13 16M14 19l5-5M21 3l-4 1-6 7M8 15l-5 6M4 14l6 6',
  bag:'M8 6V5a4 3 0 0 1 8 0v1M4 21V10a8 5 0 0 1 16 0v11ZM8 20v-6h8v6M10 10h4',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  more:'M4 12h1m6 0h1m6 0h1',
  star:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
  shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5Z',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
  speed:'M2 7h12M2 12h18l-5-5m0 10 5-5M4 17h5',
  next:'M9 6l6 6-6 6', close:'M6 6l12 12M6 18 18 6', check:'M4 12l5 5L20 6',
  die:'M12 2l10 6v9l-10 5-10-5V8ZM2 8h20L12 22ZM2 17 12 2l10 15Z',
  themes:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18M15 7v10M18 10v4'
};
const svg = key => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
const main = document.querySelector('#main');
const tabs = document.querySelector('.tabs');
const sheet = document.querySelector('.sheet');


document.querySelectorAll('.topbar button').forEach(button => button.innerHTML = svg(button.dataset.do==='dice'?'die':'themes'));
const labels = { hero:'Герой', fight:'Бой', bag:'Вещи', star:'Магия', book:'Дневник', lore:'Справка', more:'Ещё' };
const titles = { ...labels, lore:'Энциклопедия', star:'Книга заклинаний' };
const defaults = h => ['hero','fight',h.id==='mage'?'star':'bag','book','more'];
for (const h of heroes) {
  Object.assign(h, { tabs: defaults(h), theme:'dark', history:[], searches:{}, die:20 });
}
const systemLight = matchMedia('(prefers-color-scheme: light)');
function applyTheme() {
  document.body.dataset.theme = hero.theme==='system' ? (systemLight.matches?'light':'dark') : hero.theme;
}
systemLight.addEventListener('change', applyTheme);
let dirty = false, toastTimer;
function notify(message) {
  const toast = document.querySelector('.toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidden = true, 1800);
}
window.addEventListener('beforeunload', event => {
  if (dirty || heroes.some(h=>h.amount)) {
    event.preventDefault();
    event.returnValue = true;
  }
});
let hero = heroes[0], page = 'hero';
const signed = n => n >= 0 ? '+' + n : String(n);
const mod = i => Math.floor((hero.scores[i]-10)/2);
const list = rows => `<section class="card list">${rows.map(([icon,title,sub,action,active]) =>
  `<button class="item${active?' active':''}" data-do="${action}"${active?' aria-current="true"':''}>${svg(icon)}<div><strong>${title}</strong>${sub?`<p>${sub}</p>`:''}</div>${svg(active?'check':'next')}</button>`).join('')}</section>`;
const primary = (label, action, icon='die') => `<button class="primary" data-do="${action}">${svg(icon)} ${label}</button>`;
function modal(title,content) {
  document.querySelector('.toast').hidden = true;
  sheet.innerHTML = `<div class="row"><h2 id="sheet-title">${title}</h2><button class="icon-btn" data-do="close" aria-label="Закрыть">${svg('close')}</button></div>${content}`;
  if (!sheet.open) sheet.showModal();
  else sheet.querySelector('[data-do="close"]').focus({preventScroll:true});
  sheet.scrollTop = 0;
}
function health() {
  return `<section class="health card"><div class="row"><h2>Здоровье</h2><strong role="status">${hero.hp} / ${hero.max}</strong></div>
    <div class="track"><i style="width:${100*hero.hp/hero.max}%"></i></div>
    <div class="row"><button class="adjust" data-do="minus" aria-label="Получить урон">−</button><button data-do="health" aria-label="Изменить здоровье"><span>${hero.hp?'Изменить хиты':'Без сознания'}</span></button><button class="adjust" data-do="plus" aria-label="Восстановить хит">+</button></div></section>`;
}

const entries = {
  star: [
    ['Свет','Заговор','Магический свет озаряет выбранный предмет.','Light'],
    ['Щит','1-й круг · Реакция','Магический барьер защищает от атаки.','Shield'],
    ['Туманный шаг','2-й круг · Бонусное действие','Лира исчезает в тумане и появляется поблизости.','Misty Step']
  ],
  book: [
    ['Старый маяк','Задание · В пути','Добраться до маяка до заката и найти смотрителя.','Old lighthouse'],
    ['Мира','Персонаж · Гавань','Хозяйка таверны. Хранит запасной ключ от маяка.','Mira']
  ],
  lore: [
    ['Инициатива','Initiative · Бой','Определяет порядок ходов в бою. На экране боя нажмите «Инициатива», чтобы бросить d20 с модификатором Ловкости.'],
    ['Проверка характеристики','Ability check · Кубики','Когда исход действия неясен, выберите характеристику на листе. К броску d20 прибавится её модификатор.'],
    ['Хиты','Hit points · Здоровье','Текущее здоровье героя. На листе и в бою кнопки − и + меняют его на единицу.']
  ]
};
function records() {
  return page==='bag' ? [
    ['Зелье лечения','В рюкзаке · 2 шт.','Красная жидкость в двух стеклянных флаконах.','Potion of healing'],
    hero.id==='mage' ? ['Гримуар','В рюкзаке · 1 шт.','На полях Лира зарисовала созвездия.','Spellbook'] :
      ['Фонарь','В рюкзаке · 1 шт.','На медной крышке выгравирован знак гильдии.','Lantern']
  ] : entries[page];
}
function results() {
  const query = hero.searches[page]?.trim().toLowerCase() || '';
  const rows = records().flatMap(([name,sub,note,en],i) =>
    [name,sub,note,en].join(' ').toLowerCase().includes(query) ? [[page,name,sub,'detail:'+i]] : []);
  document.querySelector('#results').innerHTML = rows.length ? list(rows) :
    '<p>Ничего не найдено. Попробуйте другое название.</p>'+primary('Очистить поиск','clear','close');
}
function currentTab() {
  return hero.tabs.includes(page) ? page : 'more';
}
function render() {
  const magic = hero.id==='mage';
  document.body.dataset.class = hero.id;
  applyTheme();
  document.title = 'Tavern · '+(page==='hero'?hero.name:titles[page]);
  tabs.innerHTML = hero.tabs.map(id =>
    `<button class="tab${currentTab()===id?' active':''}" aria-current="${currentTab()===id?'page':'false'}" data-do="page:${id}">${svg(id)}<span>${labels[id]}</span></button>`).join('');
  const title = (currentTab()!==page?'<button data-do="back" aria-label="Назад в раздел Ещё">‹ Ещё</button>':'') + `<div class="row"><h1>${page==='star'?labels.star:titles[page]}</h1><button data-do="heroes">${hero.name} ▾</button></div>`;
  if(page==='hero') {
    main.innerHTML = `<button class="hero" data-do="heroes" aria-haspopup="dialog" aria-label="${hero.name}, ${hero.role}, уровень 5. Сменить героя">
      <img class="portrait" src="${hero.id}.webp" alt=""><div class="identity"><small>Уровень 5</small><h1>${hero.name}</h1><p>${hero.role}</p></div>${svg('next')}</button>
      ${health()}<div class="stats">${[['shield',hero.ac,'Класс доспеха'],['bolt',signed(mod(1)),'Инициатива'],['speed','30 фт','Скорость']].map(([icon,value,label]) =>
        `<div class="stat card">${svg(icon)}<strong>${value}</strong><small>${label}</small></div>`).join('')}</div>
      <h2>Характеристики</h2><div class="abilities">${abilities.map((name,i) =>
        `<button class="ability card" data-do="check:${i}" aria-label="${name} ${hero.scores[i]}, модификатор ${signed(mod(i))}. Бросить d20"><small>${i===2?'Телослож.':name}</small><strong>${signed(mod(i))}</strong><span>${hero.scores[i]}</span></button>`).join('')}</div>
      ${primary('Бросить кубик','dice')}`;
  } else if(page==='fight') {
    main.innerHTML = title+health()+`<h2>Раунд ${hero.round}</h2>`+list([
      ['bolt','Инициатива',signed(mod(1)),'initiative'],
      magic ? ['star','Заклинания','Открыть книгу','page:star'] : ['fight','Рапира','Атака · +7','roll:7']
    ])+primary('Следующий раунд','round','next');
  } else if(page==='more') {
    const sections = Object.keys(labels).filter(id => !hero.tabs.includes(id) && (magic || id!=='star'));
    main.innerHTML = '<h1>Ещё</h1>'+list([
      ['hero','Сменить героя',hero.name,'heroes'],
      ...sections.map(id => [id,titles[id],'','page:'+id]),
      ['die','Бросить кубик','d4 – d100','dice'],
      ['themes','Оформление',themes[hero.theme],'themes'],
      ['more','Настроить вкладки','Порядок и состав','navigation'],
      ['star','О прототипе','Изменения до перезагрузки','about']
    ]);
  } else {
    main.innerHTML = title+(magic && page==='star'?'<h2>Книга заклинаний</h2>':'')+'<input class="field" id="search" type="search" aria-label="Поиск по разделу" placeholder="Поиск на русском или английском" maxlength="80"><div id="results"></div>';
    main.querySelector('#search').value = hero.searches[page] || '';
    results();
  }
}
function navigate(id) {
  document.querySelector('.toast').hidden = true;
  page = id;
  render();
  window.scrollTo(0,0);
  const target = main.querySelector('.hero, h1');
  if (target.tagName==='H1') target.tabIndex = -1;
  target.focus({preventScroll:true});
}
function navigation() {
  modal('Настроить вкладки','<p>Выберите место, затем раздел. Изменения действуют для текущего героя до перезагрузки.</p>'+
    list(hero.tabs.slice(1,4).map((id,i)=>[id,(i+2)+'. '+titles[id],'','slot:'+(i+1)]))+
    primary('Вернуть исходный порядок','reset','more'));
}
function slot(index) {
  const options = ['fight','bag','book','lore'];
  if (hero.id==='mage') options.push('star');
  modal('Вкладка '+(+index+1),list(options.map(id=>{
    const pos = hero.tabs.indexOf(id);
    return [id,titles[id],pos<0?'Добавить из «Ещё»':pos===+index?'Выбрано':'Поменять местами с № '+(pos+1),
      'assign:'+index+':'+id,pos===+index];
  }))+primary('Назад','navigation','more'));
}
function dice() {
  modal('Кубики',`<div class="abilities">${[4,6,8,10,12,20,100].map(n=>
    `<button class="ability card" data-do="die:${n}" aria-pressed="${hero.die===n}">${hero.die===n?svg('check'):''}d${n}</button>`).join('')}</div>`+
    primary('Бросить d'+hero.die,'roll:0')+'<h2>Последние броски</h2>'+
    (hero.history.length?hero.history.map(line=>'<p>'+line+'</p>').join(''):'<p>Здесь появятся результаты бросков и проверок.</p>'));
}
function roll(action,arg,repeat) {
  const sides = action==='roll' && arg==='0' ? hero.die : 20;
  const bonus = action==='check'?mod(+arg):action==='initiative'?mod(1):Number(arg);
  const title = action==='check'?abilities[arg]:action==='initiative'?'Инициатива':bonus?'Рапира':'Бросок';
  const die = 1+Math.floor(Math.random()*sides);
  const total = die+bonus;
  hero.history.unshift(`${title} · d${sides} → ${total}`);
  hero.history.length = Math.min(hero.history.length,5);
  modal(title+' · d'+sides,`<h1 id="total" aria-live="polite">${total}</h1><p>${die} на кубике · модификатор ${signed(bonus)}</p>`+
    primary('Ещё раз',repeat)+list([['die','Выбрать кубик','История бросков','dice']]));
}
function adjust(delta) {
  const hp = Math.max(0, Math.min(hero.max,hero.hp+delta));
  if (hp===hero.hp) return notify(hp?'Здоровье уже полное':'Хитов не осталось');
  dirty = true;
  hero.hp = hp;
  main.querySelector('.health strong').textContent = hp+' / '+hero.max;
  main.querySelector('.health .track i').style.width = (100*hp/hero.max)+'%';
  main.querySelector('.health span').textContent = hp?'Изменить хиты':'Без сознания';
}
function closeSheet() {
  // Keep the draft even when the panel closes via Escape or a swipe.
  sheet.close();
  sheet.replaceChildren();
}
sheet.addEventListener('cancel', event => {
  event.preventDefault();
  closeSheet();
});
sheet.addEventListener('click', event => {
  if (event.target===sheet && event.clientY<sheet.getBoundingClientRect().top) closeSheet();
});
document.addEventListener('input', ({target})=>{
  if (target.id==='search') {
    hero.searches[page] = target.value;
    results();
  }
  if (target.id==='amount') {
    hero.amount = target.value;
    target.setCustomValidity('');
  }
});
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-do]');
  if (!button) return;
  const [action,arg,id] = button.dataset.do.split(':');
  if (action==='heroes') return modal('Выбрать героя',list(heroes.map((h,i)=>
    ['hero',h.name,h.role+' · Уровень 5 · '+h.hp+'/'+h.max+' хитов','choose:'+i,h===hero])));
  if (action==='themes') return modal('Оформление',list(Object.entries(themes).map(([key,label])=>
    ['themes',label,'','theme:'+key,key===hero.theme]))+'<p>Для текущего героя до перезагрузки.</p>');
  if (action==='about') return modal('Tavern · Прототип','<p>Герои и записи демонстрационные. При перезагрузке изменения сбросятся.</p>');
  if (action==='detail') {
    const [name,sub,note] = records()[arg];
    return modal(name,`<p>${sub}</p><br><p>${note}</p>`);
  }
  if (action==='clear') {
    const search = main.querySelector('#search');
    search.value = hero.searches[page] = '';
    results();
    return search.focus();
  }
  if (action==='navigation') return navigation();
  if (action==='slot') return slot(arg);
  if (action==='dice') return dice();
  if (action==='die') {
    hero.die = Number(arg);
    return dice();
  }
  if (['roll','initiative','check'].includes(action)) return roll(action,arg,button.dataset.do);
  if (action==='health') {
    modal('Изменить здоровье',`<label for="amount">Количество хитов от 1 до 999</label>
      <input class="field" id="amount" type="text" inputmode="numeric" autocomplete="off" required>
      ${primary('Получить урон','apply:minus','fight')}${primary('Лечение','apply:plus','star')}`);
    sheet.querySelector('#amount').value = hero.amount || '';
    return;
  }
  if (action==='apply') {
    const field = sheet.querySelector('#amount');
    if (!/^[1-9]\d{0,2}$/.test(field.value.trim())) {
      field.setCustomValidity('Введите целое число от 1 до 999');
      return field.reportValidity();
    }
    hero.amount = '';
    adjust((arg==='plus'?1:-1)*Number(field.value));
    return closeSheet();
  }
  if (action==='minus' || action==='plus') return adjust(action==='plus'?1:-1);
  if (sheet.open) closeSheet();
  if (action==='choose') {
    hero = heroes[arg];
    return navigate('hero');
  }
  if (action==='page') return navigate(arg);
  if (action==='back') {
    const previous = page;
    navigate('more');
    return main.querySelector('[data-do="page:'+previous+'"]').focus();
  }
  if (action==='round') {
    dirty = true;
    hero.round++;
    main.querySelector(':scope > h2').textContent = 'Раунд '+hero.round;
    return notify('Раунд '+hero.round);
  }
  if (action==='theme') {
    dirty ||= hero.theme!==arg;
    hero.theme = arg;
    applyTheme();
    const subtitle = main.querySelector('[data-do="themes"] p');
    if (subtitle) subtitle.textContent = themes[arg];
    return notify('Тема · '+themes[arg]);
  }
  if (action==='assign' || action==='reset') {
    const old = hero.tabs.indexOf(id);
    if (action==='reset') hero.tabs = defaults(hero);
    else {
      if (old>=0) hero.tabs[old] = hero.tabs[arg];
      hero.tabs[arg] = id;
    }
    dirty = true;
    render();
    main.querySelector('[data-do="navigation"]').focus({preventScroll:true});
    notify(action==='reset'?'Исходный порядок восстановлен':'Вкладка '+(+arg+1)+' · '+titles[id]);
  }
});

// A held button repeats in place. Cancel the click after a hold or a drag outside.
let holdTimer, repeatTimer, held;
function stopHold() {
  clearTimeout(holdTimer);
  clearInterval(repeatTimer);
}
main.addEventListener('pointerdown', event => {
  const button = event.target.closest('.adjust');
  if (!button || !event.isPrimary || event.button!==0) return;
  held = null;
  button.setPointerCapture(event.pointerId);
  holdTimer = setTimeout(()=>{
    held = button;
    const step = () => {
      adjust(button.dataset.do==='plus'?1:-1);
      if (!hero.hp || hero.hp===hero.max) stopHold();
    };
    repeatTimer = setInterval(step,160);
    step();
  },450);
});
main.addEventListener('pointermove', event=>{
  const button = event.target.closest('.adjust');
  if (button?.hasPointerCapture(event.pointerId) && !button.contains(document.elementFromPoint(event.clientX,event.clientY))) {
    stopHold();
    held = button;
    button.releasePointerCapture(event.pointerId);
  }
});
for (const type of ['pointerup','pointercancel','lostpointercapture']) main.addEventListener(type,stopHold);
window.addEventListener('blur',stopHold);
main.addEventListener('click',event=>{
  if (held && held.contains(event.target) && event.detail) event.stopPropagation();
  held = null;
},true);

function swipe(surface, onEnd) {
  let start;
  surface.addEventListener('touchstart',event=>{
    start = null;
    if (event.touches.length!==1 || event.target.closest('input,.adjust')) return;
    if (surface===document && (sheet.open || sheet.contains(event.target))) return;
    const {clientX,clientY,identifier} = event.touches[0];
    start = {clientX,clientY,identifier};
  },{passive:true});
  surface.addEventListener('touchcancel',()=>start=null);
  surface.addEventListener('touchend',event=>{
    if (!start) return;
    const end = event.changedTouches[0];
    if (event.touches.length || end.identifier!==start.identifier) {
      start = null;
      return;
    }
    const x = end.clientX-start.clientX, y = end.clientY-start.clientY;
    start = null;
    if (onEnd(x,y) && event.cancelable) event.preventDefault();
  },{passive:false});
}
swipe(document,(x,y)=>{
  if (sheet.open) return;
  if (Math.abs(x)<70 || Math.abs(x)<2*Math.abs(y)) return;
  const next = hero.tabs[hero.tabs.indexOf(currentTab())-Math.sign(x)];
  if (next) navigate(next);
  return true;
});
swipe(sheet,(x,y)=>{
  if (sheet.scrollTop<=0 && y>85 && y>2*Math.abs(x)) {
    closeSheet();
    return true;
  }
});
render();




