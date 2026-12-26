/* storriss.com: стрічка гороскопу над меню, банер передплати в історіях, «Читайте також» */
(function(){
// теги «яке сьогодні свято» ведуть на сторінку сьогоднішнього дня, а не на список старих дописів
function sviato(){
var T='/pages/yake-sogodni-svyato';
if(/^\/tags\/iake-syogodni-sviato/.test(location.pathname)){location.replace(T);return true}
[].forEach.call(document.querySelectorAll('a[href*="/tags/iake-syogodni-sviato"]'),function(a){a.setAttribute('href',T)});
return false
}
// маленький банер передплати замість великого жовтого блоку
function paywall(){
var links=[].slice.call(document.querySelectorAll('a,button'));
function byText(re){return links.filter(function(a){return re.test(a.textContent)})[0]}
var sub=byText(/^\s*Передплатіть онлайн\s*$/i),auth=byText(/^\s*Авторизуйтесь\s*$/i);
if(!sub||!auth)return;
var box=sub.parentElement;
while(box&&box!==document.body&&!(box.contains(auth)&&/Ви вже є передплатником/i.test(box.textContent)))box=box.parentElement;
if(!box||box===document.body||box.querySelector('h1,article p'))return;
if(/^\/posts\/goroskop-2027/.test(location.pathname)){box.style.display='none';return}
var ny=Date.now()>=Date.parse('2027-01-01T00:00:00+02:00');
var el=document.createElement('div');el.className='pw';
el.innerHTML="<style>.pw{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;max-width:600px;margin:18px auto;padding:22px 18px 18px;border-radius:22px;background:linear-gradient(180deg,#96213f,#560f26);border:1.5px solid #f4c553;box-shadow:0 3px 0 #2a0713;color:#fff;font-family:Montserrat,Arial,sans-serif;clear:both}.pw-h{font:700 21px/1.35 Lora,Georgia,serif;color:#ffe9a8}.pw-s{font-size:14px;line-height:1.5}.pw-l{font-size:13px}.pw .pw-l .pw-auth{font-size:13px!important;font-weight:700!important;margin-left:6px!important}.pw .pw-btn{display:inline-block!important;width:auto!important;height:auto!important;margin:0!important;background:linear-gradient(#ffe59a,#f0a92c)!important;color:#3a1d05!important;border:0!important;border-radius:30px!important;padding:13px 34px!important;line-height:1.2!important;font:700 15px Montserrat,Arial,sans-serif!important;text-transform:uppercase;text-decoration:none!important}.pw .pw-auth{color:#fff!important;font-size:12px!important;text-decoration:underline!important;display:inline!important;margin:0!important}</style><span class=\"pw-h\">Щоб дочитати історію, оформіть передплату</span><span class=\"pw-s\">Від 39 грн на місяць. Відмовитися можна будь-коли.</span>";
box.parentNode.insertBefore(el,box);
sub.textContent='Читати далі';auth.textContent='Увійти';
sub.classList.add('pw-btn');auth.classList.add('pw-auth');
var l=document.createElement('span');l.className='pw-l';l.textContent='Уже передплатили?';l.appendChild(auth);
el.appendChild(sub);el.appendChild(l);
box.style.display='none';
}
// сторінки гороскопу 2027: знаки одразу вгорі, без великих банерів
// пояснення астрологічних слів простими словами, по одному реченню
var G=[
[/Юпітер входить у ваш знак/,'Юпітер входить у ваш знак','планета, яку астрологи пов’язують з удачею й зростанням, переходить у ваше сузір’я, тому для вас це час нових шансів, який буває приблизно раз на 12 років.'],
[/Юпітер у вашому знаку/,'Юпітер у вашому знаку','поки «планета удачі» перебуває у вашому знаку, астрологи радять сміливіше починати нове й заявляти про себе.'],
[/Юпітер/,'Юпітер','в астрології це планета удачі й зростання: там, куди вона переходить, чекають на розширення можливостей.'],
[/Сатурн і Нептун/,'Сатурн і Нептун','Сатурн в астрології відповідає за дисципліну й відповідальність, а Нептун — за мрії, натхнення та ілюзії.'],
[/Сатурн/,'Сатурн','це «планета-вчитель»: вона перевіряє на терпіння й винагороджує за послідовну працю.'],
[/Нептун/,'Нептун','планета мрій та інтуїції: надихає, але може затуманювати тверезий погляд.'],
[/Уран/,'Уран','планета несподіванок: приносить різкі повороти, нові ідеї та бажання свободи.'],
[/Плутон/,'Плутон','планета глибоких змін: діє повільно, поступово перебудовуючи ту сферу життя, якої торкається.'],
[/(?=.*Меркурі)(?=.*(назад|ретроград))/,'Меркурій рухається назад','із Землі здається, ніби планета йде у зворотний бік, і астрологи пов’язують це з плутаниною в листах, договорах і планах.'],
[/(?=.*Марс)(?=.*(назад|ретроград))/,'Марс рухається назад','видимий зворотний рух «планети дії», коли справи йдуть повільніше, тож краще не тиснути й не сваритися.'],
[/покровител/i,'Планета-покровитель','планета, яку астрологи вважають «господарем» знака, тому її рух цей знак відчуває найсильніше.'],
[/(вогнян|земн(а|у|ій|ої|ий|ому) )/i,'Вогняний чи земний знак','астрологи ділять знаки на чотири стихії (вогонь, земля, повітря, вода) і вважають, що знаки однієї стихії легко порозуміються.'],
[/затемнен/i,'Затемнення','коли Місяць чи Земля закриває світло, астрологи бачать у цьому поворотний момент: щось завершується і щось починається.'],
[/сектор/i,'Сектор (кар’єри, грошей, партнерства)','астрологи ділять небо на 12 частин, і кожна з них відповідає за свою сферу життя.'],
[/навпроти вашого знака/,'Навпроти вашого знака','планета в протилежній точці зодіаку, що, за астрологією, найбільше впливає на партнерів і стосунки.']
];
function explain(root,used){
[].forEach.call(root.querySelectorAll('p'),function(pp){
var t=pp.textContent,found=[];
G.forEach(function(g){
if(!g[0].test(t))return;
var key=g[1].split(' ')[0];
if(used[key])return;
used[key]=1;
if(key==='Сатурн'&&/Нептун/.test(g[1]))used['Нептун']=1;
found.push(g)});
if(!found.length)return;
var n=document.createElement('div');n.className='hz-n';
found.forEach(function(g){var d=document.createElement('div'),b=document.createElement('b');b.textContent=g[1]+' — ';d.appendChild(b);d.appendChild(document.createTextNode(g[2]));n.appendChild(d)});
pp.parentNode.insertBefore(n,pp.nextSibling)})}
function horoscope(){
var m=location.pathname.match(/^\/posts\/goroskop-2027(-[a-z]+)?$/);if(!m)return;
var IMG='https://balabony.com/promo/horoskop-2027/horoskop-2027-';
var Z=[['oven','aries','Овен','21.03 – 19.04'],['telec','taurus','Телець','20.04 – 20.05'],['bliznyuki','gemini','Близнюки','21.05 – 20.06'],['rak','cancer','Рак','21.06 – 22.07'],['lev','leo','Лев','23.07 – 22.08'],['diva','virgo','Діва','23.08 – 22.09'],['terezi','libra','Терези','23.09 – 22.10'],['skorpion','scorpio','Скорпіон','23.10 – 21.11'],['strilec','sagittarius','Стрілець','22.11 – 21.12'],['kozorig','capricorn','Козоріг','22.12 – 19.01'],['vodolij','aquarius','Водолій','20.01 – 18.02'],['ribi','pisces','Риби','19.02 – 20.03']];
var over=!m[1];
var probe=[].filter.call(document.querySelectorAll(over?'p':'h2'),function(e){return over?/Яким буде 2027 рік/.test(e.textContent):/^\s*Кохання і стосунки\s*$/.test(e.textContent)})[0];
if(!probe)return;
var box=probe.parentElement;
if(probe.closest('.hz')||box.querySelector('.hz'))return;
function before(e){return !box.contains(e)&&!e.contains(box)&&(e.compareDocumentPosition(box)&4)}
function hide(e){var t=e.textContent.trim();while(e.parentElement&&!e.parentElement.contains(box)&&e.parentElement.textContent.trim()===t&&!e.parentElement.querySelector('h1'))e=e.parentElement;e.style.setProperty('display','none','important')}
var css=document.createElement('style');
css.textContent='.stx,.sbx{display:none!important}.hz{font-family:Montserrat,Arial,sans-serif;margin:0 0 22px}.hz-g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.hz-c{display:block;text-decoration:none!important;text-align:center;color:#fff!important;border-radius:14px;overflow:hidden;background:#0c3b2e;box-shadow:0 5px 14px #0003;transition:transform .2s}.hz-c:hover{transform:translateY(-4px)}.hz-c img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:9/10;object-fit:cover;object-position:12.5% 50%!important;margin:0!important}.hz .hz-g a.hz-c img{object-position:12.5% 50%!important}.hz-c b{display:block;font:700 16px Lora,Georgia,serif;color:#ffe9a8;padding-top:8px}.hz-c span{display:block;font-size:11px;padding:2px 4px 9px;color:#dfe4ff}.hz-r{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px}.hz-r a{padding:7px 12px;border-radius:30px;background:#0c3b2e;color:#ffe9a8!important;font:600 13px Montserrat,Arial,sans-serif;text-decoration:none!important}.hz-r a.on{background:#f0a92c;color:#3a1d05!important}.hz-d{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:14px 0}.hz-d div{background:#fff;border-left:4px solid #f0a92c;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.45;box-shadow:0 2px 8px #0000000f}.hz-d b{display:block}.hz h2{font:700 21px Lora,Georgia,serif;margin:24px 0 10px}.hz-t h2,.hz-b h2{font:700 21px Lora,Georgia,serif;color:#0c3b2e;border-bottom:3px solid #f0a92c;padding-bottom:6px;margin:24px 0 10px}@media(max-width:700px){.hz-g{grid-template-columns:repeat(3,1fr);gap:8px}.hz-c b{font-size:13.5px}.hz-c span{font-size:9.5px}.hz-d{grid-template-columns:1fr}}';
document.head.appendChild(css);
[].forEach.call(document.querySelectorAll('img'),function(i){if(over&&before(i)&&/Гороскоп на 2027/i.test(i.alt||''))i.style.setProperty('display','none','important')});
[].forEach.call(document.querySelectorAll('.stx,.sbx'),function(e){if(before(e))hide(e)});
if(over)[].forEach.call(document.querySelectorAll('figcaption,p,div,span'),function(e){if(before(e)&&!e.children.length&&e.textContent.trim()==='Гороскоп на 2027 рік'&&!e.closest('a,header,h1,.gk,.breadcrumbs__list'))hide(e)});
var el=document.createElement('div');
if(!over){
var key=m[1].slice(1),name=Z.filter(function(z){return z[0]===key})[0][2];
var V={"oven": "Рік загалом вдалий і дуже насичений: квітень, липень і грудень дають найбільше можливостей, а особисте життя в першому півріччі радує. Очікуйте визнання, якщо доведете одну важливу справу до кінця. Остерігайтеся поспіху, перевтоми й великих зобов’язань у січні–березні.", "telec": "Рік спокійний і сприятливий: спершу він просить подбати про дім і родину, а з серпня приносить більше радості, попиту на ваші вміння та теплих почуттів. Шукайте можливості в тому, що вмієте робити власними руками й талантом. Не поспішайте з дорогими покупками й не тримайтеся за звичне зі страху змін.", "bliznyuki": "Рік яскравий, але непередбачуваний: багато пропозицій, знайомств і шансів почати по-новому. Найкраще вдадуться навчання, тексти, перемовини та власні проєкти. Не розпорошуйтеся, а під час ретроградного Меркурія двічі перевіряйте дати, листи й договори.", "rak": "Рік вимогливий, проте результативний: те, що збудуєте в роботі, триматиметься довго. Можливі нова роль, краща оплата та нові знайомства в другому півріччі. Остерігайтеся позик на емоціях і не забувайте про власний відпочинок.", "lev": "Один із найвдаліших ваших років, особливо перші сім місяців: вас помічають, а сміливі кроки окупаються. Заявляйте про себе, починайте власну справу, а з літа беріться зміцнювати дохід. Не витрачайте більше, ніж заробляєте, і не форсуйте конфлікти з січня по квітень.", "diva": "Рік переламний і дуже перспективний: перше півріччя готує, а з 26 липня починається ваш великий підйом. Восени чекайте пропозицій, нових знайомств і кращих заробітків. Не чекайте досконалості, не працюйте безплатно й не поспішайте з рішеннями про почуття до квітня.", "terezi": "Рік серйозний: не найлегший, але корисний, бо показує, хто справді поруч. Друзі, однодумці та спільні проєкти відкривають добрі можливості до кінця липня. Фіксуйте домовленості на папері й не поступайтеся собою заради миру.", "skorpion": "Рік успішний: перша половина дає кар’єрний злет, друга — підтримку друзів і нові знайомства. Сміливо просіть про вищу роль чи кращі умови. Уникайте авралів, надмірного контролю та витрат на житло без запасу.", "strilec": "Рік щедрий і радісний: кохання, подорожі, навчання й публічні виступи складаються особливо добре. З кінця липня чекайте помітніших завдань і шансу піднятися в роботі. Обіцяйте лише те, що виконаєте, і залишайте близьким простір.", "kozorig": "Рік міцний і корисний: спершу зміцнюєте дім і фінанси, а з літа відкриваються ширші обрії. Добрі шанси дають навчання, поїздки та нові ринки. Уважно читайте договори, не беріть усе на себе й бережіть спину та близьких.", "vodolij": "Рік змін: партнерство в особистому житті й роботі стає головною темою, особливо в першому півріччі. Можливі заручини, вигідна співпраця та свіжі ідеї. Обережно зі спільними грошима й великими покупками з кінця липня.", "ribi": "Рік поступового піднесення: перше півріччя вчить рахувати й наводити лад, друге приносить важливі зустрічі та союзи. Можливі примирення, заручини, співавторство або наставник. Не домислюйте за інших і не витрачайте заощадження на емоціях."};
var st=document.createElement('style');
st.textContent='.hz-t .hz-x{position:relative;overflow:hidden;border-radius:16px;padding:22px 16px 14px;margin:0 0 18px;background:linear-gradient(180deg,#0c4a34,#06281c);border:1.5px solid #f4c553}.hz-x i{position:absolute;top:4px;width:8px;height:11px;border-radius:50%;background:var(--c);box-shadow:0 0 9px 2px var(--c);animation:hz-bl 1.5s ease-in-out infinite}.hz-x u{position:absolute;top:-8px;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.7;animation:hz-f 6s linear infinite}.hz-x .hz-r{margin:0!important;flex-wrap:nowrap;justify-content:space-between;gap:4px;position:relative;overflow-x:auto}.hz-x .hz-r a{flex:none;font-size:11.5px;padding:7px 8px;white-space:nowrap}@media(max-width:900px){.hz-x .hz-r{justify-content:flex-start;padding-bottom:6px}}.hz-x .hz-r a{background:#ffffff1c}.hz-x .hz-r a.on{background:#f0a92c}.hz-s{background:#fff;border-radius:16px;border-top:5px solid var(--k);box-shadow:0 6px 18px #0c3b2e14;padding:16px 18px 6px;margin:0 0 16px}.hz-t .hz-s h2{display:flex;align-items:center;gap:10px;margin:0 0 12px!important;border:0!important;padding:0!important}.hz-s h2 svg{flex:none}.hz-s p,.hz-s ul{margin:0 0 12px!important;line-height:1.75!important}.hz-v{position:relative;border-radius:16px;padding:20px 20px 8px;margin:0 0 18px;color:#fff;background:radial-gradient(circle at 90% 0,#b8324f,#6d1830 55%,#3d0a1c);border:1.5px solid #f4c553;box-shadow:0 5px 0 #2a0713,0 12px 22px #0003}.hz-t .hz-v h2{color:#ffe9a8!important;border:0!important;margin:0 0 10px!important;padding:0!important}.hz-v p{margin:0 0 12px!important;line-height:1.75!important}#st-x{}.hz-n{margin:-4px 0 14px;padding:9px 12px;border-radius:10px;background:#f3f0ff;border-left:3px solid #6a55c8;font-size:13px;line-height:1.6;color:#2b2457}.hz-n div+div{margin-top:5px}@keyframes hz-bl{50%{opacity:.35}}@keyframes hz-f{to{transform:translateY(150px)}}@media(prefers-reduced-motion:reduce){.hz-x i,.hz-x u{animation:none}}';
document.head.appendChild(st);
el.className='hz hz-r';
Z.forEach(function(z){var a=document.createElement('a');a.href='/posts/goroskop-2027-'+z[0];a.textContent=z[2];if(key===z[0])a.className='on';el.appendChild(a)});
var head=document.createElement('div');head.className='hz-x';
var c=['#ff5d5d','#ffd23f','#4fd1ff','#6ee07a','#ff8ad4'],i,deco='';
for(i=0;i<20;i++)deco+='<i style="left:'+(i*5+1)+'%;margin-top:'+[0,4,8,4][i%4]+'px;--c:'+c[i%5]+';animation-delay:-'+(i%3)*0.5+'s"></i>';
for(i=0;i<16;i++)deco+='<u style="left:'+((i*41)%100)+'%;animation-delay:-'+(i%6)+'s"></u>';
head.innerHTML=deco;head.appendChild(el);
var ICON={'Кохання і стосунки':['#e0456b','M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z'],'Робота і гроші':['#e0a018','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15v2h-2v-2c-2 0-3-1-3-3h2c0 1 1 1 2 1s2 0 2-1c0-2-5-1-5-4 0-2 1-3 2-3V5h2v2c2 0 3 1 3 3h-2c0-1-1-1-2-1s-1 0-1 1c0 2 5 1 5 4 0 2-1 3-3 3z'],'Сили й настрій':['#2a9a58','M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z'],'Читайте також':['#3d2775','M2 5c4-2 7-1 9 1v15c-2-2-5-3-9-1zm20 0c-4-2-7-1-9 1v15c2-2 5-3 9-1z']};
var kids=[].slice.call(box.children),frag=document.createDocumentFragment(),card=document.createElement('div');
card.className='hz-s';card.style.setProperty('--k','#f0a92c');frag.appendChild(card);
kids.forEach(function(k){
if(k.tagName==='H2'){var ic=ICON[k.textContent.trim()]||['#f0a92c',ICON['Сили й настрій'][1]];card=document.createElement('div');card.className='hz-s';card.style.setProperty('--k',ic[0]);frag.appendChild(card);
k.insertAdjacentHTML('afterbegin','<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="'+ic[1]+'" fill="'+ic[0]+'"/></svg>')}
card.appendChild(k)});
explain(frag,{});
var v=document.createElement('div');v.className='hz-v';
var vh=document.createElement('h2');vh.textContent='Висновок: 2027 рік для знаку '+name;var vp=document.createElement('p');vp.textContent=V[key];v.appendChild(vh);v.appendChild(vp);
var last=frag.lastChild;
if(last!==frag.firstChild&&/Читайте також/.test(last.textContent))frag.insertBefore(v,last);else frag.appendChild(v);
box.textContent='';box.classList.add('hz','hz-t');box.appendChild(head);box.appendChild(frag);return;
}
el.className='hz';
el.innerHTML='<div class="hz-g">'+Z.map(function(z){return '<a class="hz-c" href="/posts/goroskop-2027-'+z[0]+'"><img src="'+IMG+z[1]+'.jpg" alt="'+z[2]+': гороскоп на 2027 рік"><b>'+z[2]+'</b><span>'+z[3]+'</span></a>'}).join('')+'</div>'
+'<h2>Важливі дати 2027 року</h2><p>'+probe.textContent.replace(/[<>&]/g,'')+'</p>'
+'<div class="hz-d"><div><b>Затемнення</b>6 і 20 лютого, 18 липня, 2 і 17 серпня<br><small>Поворотні моменти: щось завершується і щось починається.</small></div><div><b>Меркурій рухається назад</b>9 лютого – 3 березня, 10 червня – 4 липня, 7–28 жовтня<br><small>Двічі перевіряйте листи, договори й дати.</small></div><div><b>Марс рухається назад</b>з 10 січня до 1 квітня<br><small>Справи йдуть повільніше, тож не тисніть і не сваріться.</small></div><div><b>Юпітер</b>26 липня переходить у Діву<br><small>«Планета удачі» змінює знак, і разом з нею зміщуються можливості.</small></div></div>'
+'<p><em>Гороскоп — це привід замислитися, а не порада для важливих рішень.</em></p>'
+'<div class="hz-r"><a href="/horoscope/today">На сьогодні</a><a href="/horoscope/week">На тиждень</a><a href="/categories/doli">Історії кохання</a><a href="https://balabony.com/znaky-zodiaku">Письменницький гороскоп</a><a href="https://balabony.com/kalendar">Календар 2027</a></div>';
box.textContent='';box.appendChild(el);
}
// «Читайте також»: шість інших історій з тієї самої рубрики
function related(){
if(!/^\/posts\//.test(location.pathname)||document.querySelector('.rl'))return;
var cats=[].filter.call(document.querySelectorAll('.breadcrumbs__list a[href*="/categories/"]'),function(a){return /istoriyi|seriali/.test(a.getAttribute('href'))});
if(!cats.length)return;
var cat=cats[cats.length-1],url=cat.pathname;
var after=[].filter.call(document.querySelectorAll('p,div,span'),function(e){return !e.children.length&&/Якщо ви знайшли помилку/.test(e.textContent)})[0];
if(!after)return;
// кожні 20 хвилин наступна сторінка рубрики по порядку, без повторів
var i,shift=0;for(i=0;i<location.pathname.length;i++)shift=(shift*31+location.pathname.charCodeAt(i))>>>0;
var turn=Math.floor(Date.now()/12e5)+shift;
function load(u){return fetch(u,{credentials:'omit'}).then(function(r){return r.ok?r.text():''}).then(function(h){return new DOMParser().parseFromString(h,'text/html')})}
function cards(d){return [].map.call(d.querySelectorAll('.post_2'),function(c){
var as=[].slice.call(c.querySelectorAll('a[href*="/posts/"]'));if(!as.length)return null;
var img=c.querySelector('img'),h=c.querySelector('h2,h3,h4,[class*="title"]');
var t=h?h.textContent:as.map(function(a){return a.textContent}).sort(function(a,b){return b.length-a.length})[0];
t=(t||(img&&img.alt)||'').replace(/\s+/g,' ').trim();
return t?{u:as[0].pathname,t:t,i:img?(img.getAttribute('data-src')||img.getAttribute('src')):''}:null}).filter(Boolean)}
load(url).then(function(first){
var last=1;[].forEach.call(first.querySelectorAll('.pagination a'),function(a){var n=parseInt(a.textContent,10);if(n>last)last=n});
var n=1+turn%last;
return (n===1?Promise.resolve(first):load(url+'?page='+n)).then(function(d){
var list=cards(d).concat(n===1?[]:cards(first)).filter(function(x){return x.u!==location.pathname});
var out=[],seen={},k;
for(k=0;k<list.length&&out.length<6;k++){var x=list[k];if(!seen[x.u]){seen[x.u]=1;out.push(x)}}
if(!out.length)return;
var el=document.createElement('nav');el.className='rl';
el.innerHTML="<style>.rl{margin:28px 0;font-family:Montserrat,Arial,sans-serif;clear:both}.rl-h{font:700 22px Lora,Georgia,serif;margin:0 0 14px;border-top:3px solid #12a150;padding-top:12px}.rl-g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.rl-c{display:block;color:#1d1d1d!important;text-decoration:none!important;font-size:14px;font-weight:600;line-height:1.35}.rl-c img{display:block;width:100%;height:auto;border-radius:8px;margin-bottom:8px;background:#eee}.rl-c:hover{color:#12a150!important}.rl-m{display:inline-block;margin-top:14px;color:#12a150!important;font-weight:700}@media(max-width:600px){.rl-g{grid-template-columns:repeat(2,1fr);gap:12px}.rl-c{font-size:12.5px}}</style><div class=\"rl-h\">Читайте також</div><div class=\"rl-g\"></div><a class=\"rl-m\"></a>";
var g=el.querySelector('.rl-g');
out.forEach(function(x){var a=document.createElement('a');a.className='rl-c';a.href=x.u;
if(x.i){var im=document.createElement('img');im.src=x.i;im.alt=x.t;im.loading='lazy';a.appendChild(im)}
a.appendChild(document.createTextNode(x.t));g.appendChild(a)});
var m=el.querySelector('.rl-m');m.href=url;m.textContent='Усі історії рубрики «'+cat.textContent.trim().replace(/[«»]/g,'"')+'»';
var tg=document.querySelector('.tg')||after;tg.parentNode.insertBefore(el,tg.nextSibling);
})}).catch(function(){});
}
// теги з пошуковими словами під історією та без великого банера над нею
function tags(){
if(!/^\/posts\//.test(location.pathname))return;
if(![].some.call(document.querySelectorAll('.breadcrumbs__list a[href*="/categories/"]'),function(a){return /istoriyi|seriali/.test(a.getAttribute('href'))}))return;
var after=[].filter.call(document.querySelectorAll('p,div,span'),function(e){return !e.children.length&&/Якщо ви знайшли помилку/.test(e.textContent)})[0];
if(!after)return;
[].forEach.call(document.querySelectorAll('.stx,.sbx'),function(e){
if(e.offsetWidth<420||!(e.compareDocumentPosition(after)&4))return;
var t=e.textContent.trim(),x=e;
while(x.parentElement&&!x.parentElement.contains(after)&&x.parentElement.textContent.trim()===t&&!x.parentElement.querySelector('h1,img'))x=x.parentElement;
x.style.setProperty('display','none','important')});
if(document.querySelector('.tg'))return;
var el=document.createElement('div');el.className='tg';
el.innerHTML='<style>.tg{display:flex;flex-wrap:nowrap;overflow-x:auto;align-items:center;gap:8px;margin:18px 0;font-family:Montserrat,Arial,sans-serif;font-size:13px;clear:both}.tg b{text-transform:uppercase;font-weight:600}.tg b,.tg a{flex:none;white-space:nowrap}.tg a{padding:6px 12px;border:1px solid #12a150;border-radius:30px;color:#0d7a3a!important;text-decoration:none!important}.tg a:hover{background:#12a150;color:#fff!important}</style><b>Теги:</b>';
var seen={};
function add(u,t){var k=t.toLowerCase();if(seen[k])return;seen[k]=1;var a=document.createElement('a');a.href=u;a.textContent=t;el.appendChild(a)}
var label=[].filter.call(document.querySelectorAll('span,div,p,b'),function(e){return !e.children.length&&/^\s*теги:?\s*$/i.test(e.textContent)&&!e.closest('.tg,header,nav')})[0];
if(label){var row=label.parentElement,own=row.querySelectorAll('a[href*="/tags/"]');
if(own.length&&!row.contains(after)){[].slice.call(own,0,1).forEach(function(a){add(a.getAttribute('href'),a.textContent.trim())});row.style.display='none'}}
add('/categories/gazeta-zhittyevi-istoriyi','Життєві історії');
add('/categories/gazeta-zhittya-istoriyi','Історії з життя');
add('/categories/gazeta-najkrashi-zhinochi-istoriyi','Жіночі історії');
add('/categories/doli','Історії про кохання');
after.parentNode.insertBefore(el,after.nextSibling);
}
// відбивки між абзацами та охайний текст
// «Дякуємо за вашу передплату» — крупно й помітно, поза «розмитим» краєм уривка
function thanks(){
if(!/^\/posts\//.test(location.pathname)||document.querySelector('.st-thx'))return;
var p=[].filter.call(document.querySelectorAll('.post-page__content p'),function(e){return /^\s*Дякуємо за вашу передплату/.test(e.textContent)}).pop();
if(!p)return;
var cut=p.closest('.post-page_hide');
if(cut){p.style.setProperty('display','none','important');return}
var d=document.createElement('div');d.className='st-thx';d.textContent=p.textContent.trim();
d.style.cssText='margin:18px 0;padding:18px 20px;text-align:center;font:700 22px/1.45 Lora,Georgia,serif;color:#7a1631;background:#fff6dc;border:2px solid #f0a82c;border-radius:14px;clear:both';
var at=cut||p;at.parentNode.insertBefore(d,at.nextSibling);
p.style.setProperty('display','none','important')}
function typo(){
if(!/^\/posts\//.test(location.pathname))return;
if(!document.getElementById('st-css')){var c=document.createElement('style');c.id='st-css';
c.textContent='.st-txt{font-family:Montserrat,Arial,sans-serif!important;font-size:17px!important;line-height:1.75!important}.st-txt p:not([style*="padding"]){padding:0!important}.st-txt p.lead{padding:16px 20px!important}.st-txt p{margin:0 0 1.05em!important;text-indent:0!important;text-align:left!important;font-size:17px!important;line-height:1.75!important}.st-txt p,.st-txt p *{font-family:Montserrat,Arial,sans-serif!important}.st-txt p *{font-size:inherit!important;line-height:inherit!important}.st-txt p.st-empty{display:none!important}.st-txt p.st-sep{text-align:center!important;letter-spacing:.3em;margin:1.4em 0!important}.st-txt .st-gap{display:block;height:1.05em}.st-txt>h2,.st-txt>h3{margin:1.5em 0 .7em!important;line-height:1.3!important}.st-txt>ul,.st-txt>ol{margin:0 0 1.2em!important;line-height:1.75!important}.hz h2{margin:30px 0 14px!important;line-height:1.3!important}.hz p{margin:0 0 16px!important;line-height:1.65!important}.hz .hz-d{margin:18px 0 22px!important}.hz .hz-r{margin:22px 0 10px!important}@media(max-width:600px){.st-txt,.st-txt p{font-size:16.5px!important;line-height:1.7!important}}';
document.head.appendChild(c)}
var boxes=[];
[].forEach.call(document.querySelectorAll('p'),function(p){var b=p.parentElement;if(boxes.indexOf(b)<0&&!b.closest('header,footer,nav,aside,.hz,.tg,.rl,.pw')&&[].filter.call(b.children,function(x){return x.tagName==='P'}).length>=4)boxes.push(b)});
[].forEach.call(document.querySelectorAll('.post-page__content .post-page__content'),function(b){if(boxes.indexOf(b)<0)boxes.push(b)});
boxes.forEach(function(b){b.classList.add('st-txt');[].forEach.call(b.querySelectorAll('p'),function(x){var t=x.textContent.trim();if(!t){if(!x.querySelector('img,iframe,video,audio'))x.classList.add('st-empty')}else if(/^[*\u2022\u00b7]([\s\u00a0]*[*\u2022\u00b7])*$/.test(t))x.classList.add('st-sep');else gaps(x)})});
}
// рядки, розділені <br>, читаються як окремі абзаци (вірші з короткими рядками не чіпаємо)
function gaps(p){
var brs=p.querySelectorAll('br');if(!brs.length||p.textContent.length/(brs.length+1)<70)return;
[].forEach.call(brs,function(br){var n=br.previousSibling;while(n&&n.nodeType===3&&!n.textContent.trim())n=n.previousSibling;
if(n&&n.className==='st-gap'){br.parentNode.removeChild(br);return}
var g=document.createElement('span');g.className='st-gap';br.parentNode.replaceChild(g,br)})}
// перелінковка внизу службових сторінок
function pagelinks(){
var path=location.pathname.replace(/\/$/,'');var sec=/^\/horoscope/.test(path)?'h':/^\/calendar/.test(path)?'c':path==='/categories/doli'?'d':'';if((!sec&&!/^\/pages\//.test(path))||document.querySelector('.st-pl'))return;
var box=document.querySelector('.post-page__content')||document.querySelector('.church-holidays__month')||document.querySelector('.section-calendar-2024')||document.querySelector('.page-horoscope__content'),own=false;if(!box){var ft=document.querySelector('footer');if(!sec||!ft)return;box=document.createElement('div');box.className='container';ft.parentNode.insertBefore(box,ft);own=true}
var all=[['/','Нові життєві історії'],['/posts/goroskop-2027','Гороскоп на 2027 рік'],['/pages/konkursi','Конкурси історій'],['/pages/spovid','Напишіть свою сповідь'],['/pages/yake-sogodni-svyato','Яке сьогодні свято'],['/subscription','Передплата'],['/pages/konkurs-virshiv','Конкурс віршів'],['/pages/znaki-zodiaku','Знаки зодіаку'],['/pages/cerkovni-svyata','Церковні свята'],['/pages/skoromovki','Скоромовки'],['/calendar','Календар-планер 2027'],['/pages/pro-nas','Про нас'],['https://balabony.com','Балабони: читайте й слухайте']];
var S={h:[['/horoscope/today','Гороскоп на сьогодні'],['/horoscope/tomorrow','Гороскоп на завтра'],['/horoscope/week','Гороскоп на тиждень'],['/posts/goroskop-2027','Гороскоп на 2027 рік'],['/pages/znaki-zodiaku','Знаки зодіаку'],['/dreams','Сонник'],['/calendar/sichen/2027','Календар свят 2027'],['/categories/doli','Історії кохання']],
c:[['/calendar/download','Роздрукувати календар 2027'],['/pages/yake-sogodni-svyato','Яке сьогодні свято'],['/pages/cerkovni-svyata','Церковні свята 2027'],['/calendar/sichen/2027','Свята січня 2027'],['/horoscope/today','Гороскоп на сьогодні'],['/posts/goroskop-2027','Гороскоп на 2027 рік'],['https://balabony.com/kalendar','Купити календар-планер'],['/categories/doli','Історії кохання']],
d:[['/categories/istoriyi','Життєві історії'],['/pages/konkursi','Конкурси історій'],['/horoscope','Гороскоп'],['/calendar/sichen/2027','Календар свят 2027'],['/subscription','Передплата'],['https://balabony.com','Балабони: читайте й слухайте']]};
if(sec)all=S[sec];
var n=0,i;for(i=0;i<path.length;i++)n+=path.charCodeAt(i);
var list=all.filter(function(l){return l[0]!==path});list=list.slice(n%list.length).concat(list.slice(0,n%list.length));
var d=document.createElement('nav');d.className='st-pl';d.style.cssText='clear:both;margin:30px 0 10px;padding-top:18px;border-top:2px solid #e3ddd3';
d.innerHTML='<div style="font:700 21px/1.3 Lora,Georgia,serif;margin-bottom:12px">Читайте також</div><div style="display:flex;flex-wrap:wrap;gap:10px">'+list.map(function(l){return '<a href="'+l[0]+'" style="padding:9px 16px;border:1px solid #d93a2b;border-radius:30px;color:#b02a1d;font-weight:600;font-size:15px;text-decoration:none">'+l[1]+'</a>'}).join('')+'</div>';
box.appendChild(d)}
function packs(){[].forEach.call(document.querySelectorAll(".plan-bonus__item,.subscr-main-bonuses__item"),function(e){if(e.textContent.indexOf("комерційн")>-1)e.remove()})}
function menu(){if(!document.getElementById('st-menu')){var m=document.createElement('style');m.id='st-menu';m.textContent='@media(min-width:992px){.header-menu__list>.header-menu__item>a{white-space:nowrap}}@media(min-width:992px) and (max-width:1500px){.header-menu__list>.header-menu__item{margin-left:0!important;margin-right:18px!important;padding-left:0!important;padding-right:0!important}}';document.head.appendChild(m)}
[].forEach.call(document.querySelectorAll("a.prepay-btn"),function(a){if(a.textContent.trim().toLowerCase()==="задонатити"){a.textContent="Передплата";a.href="/subscription"}});
[].forEach.call(document.querySelectorAll('a[href$="/donate"]'),function(a){if(!a.closest("header")&&a.textContent.trim()==="Задонатити")a.style.cssText="display:inline-block;background:#d93a2b;color:#fff;font-weight:700;padding:8px 22px;border-radius:30px;text-decoration:none"})}
function foot(){var f=document.querySelector('footer');if(!f)return;var w=document.createTreeWalker(f,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){var t=n.nodeValue;if(/Партнерські історії/.test(t)){n.parentNode.style.display='none'}else if(/©\s*2022/.test(t)){n.nodeValue=t.replace('2022','2022–'+new Date().getFullYear())}}}
function footstyle(){var f=document.querySelector('footer.footer');if(!f||document.getElementById('st-foot'))return;var c=document.createElement('style');c.id='st-foot';c.textContent="footer.footer{background:linear-gradient(180deg,#123526,#0b2118)!important;border-top:4px solid #e2b04a;margin-top:36px;padding:38px 0 18px!important}footer.footer .row{border:0!important}footer.footer .footer__l_1>div{margin-bottom:18px}footer.footer a,footer.footer p{color:#e8efe9!important}footer.footer .footer__logo a{color:#35c46a!important}footer.footer ul a{display:inline-block;transition:color .2s,transform .2s}footer.footer ul a:hover{color:#ffd577!important;transform:translateX(4px)}.st-fh{display:flex;margin:0 0 14px}.st-fh span{flex:1;font:700 13px/1.3 Montserrat,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#e2b04a}.st-fh span::after{content:'';display:block;width:34px;height:2px;margin-top:8px;background:#e2b04a}footer.footer .footer-social{display:flex;flex-wrap:wrap;gap:10px}footer.footer .footer-social li{margin:0!important}footer.footer .footer-social a{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(226,176,74,.55)}footer.footer .footer-social a:hover{background:#e2b04a;color:#10261c!important;transform:translateY(-3px)}footer.footer .footer-social svg,footer.footer .footer-social svg *{fill:currentColor}footer.footer .footer__l_2{border-top:1px solid rgba(255,255,255,.14)!important;padding-top:16px;margin-top:10px}footer.footer .footer__l_2 p{opacity:.65}footer.footer .dev img{filter:brightness(0) invert(1);opacity:.6}";document.head.appendChild(c);
function h(sel,a){var u=f.querySelector(sel);if(!u)return;var d=document.createElement('div');d.className='st-fh';a.forEach(function(t){var x=document.createElement('span');x.textContent=t;d.appendChild(x)});u.parentNode.insertBefore(d,u)}
h('.footer__main-menu',['Про сайт']);h('.footer__mnu-2',['Популярне','Читачам і авторам'])}
function photos(){if(!document.getElementById('st-photo')){var c=document.createElement('style');c.id='st-photo';c.textContent='img[src*="-241x241"],img[data-st-big]{object-fit:cover!important;object-position:50% 30%}';document.head.appendChild(c)}
[].forEach.call(document.querySelectorAll('img[src*="-241x241"]'),function(i){var w=i.clientWidth,h=i.clientHeight;if(!w||!h||(w<=260&&Math.abs(w/h-1)<.1))return;var small=i.getAttribute('src'),big=new Image();big.onload=function(){i.setAttribute('data-st-big','1');i.removeAttribute('srcset');i.src=big.src};big.src=small.replace('-241x241','-966x676')})}
function goro(){
if(!/^\/horoscope/.test(location.pathname))return;
if(!document.getElementById('st-goro')){var c=document.createElement('style');c.id='st-goro';c.textContent=
'.horoscope-item{display:block!important;background:#fff;border:1px solid #e9e3d3;border-top:4px solid #e2b04a;border-radius:18px;box-shadow:0 6px 22px #0000000f;padding:24px 28px 14px!important;margin:0 0 26px!important;overflow:hidden}'
+'.horoscope-item .horoscope-item__img{float:right;width:110px!important;max-width:110px!important;height:auto!important;margin:0 0 12px 20px!important;padding:0!important}'
+'.horoscope-item .horoscope-item__img img{display:block;width:100%!important;height:auto!important}'
+'.horoscope-item .horoscope-item__content{display:block!important;width:auto!important;max-width:none!important;margin:0!important;padding:0!important;text-align:left!important}'
+'.horoscope-item .horoscope-item__title{font-size:30px!important;line-height:1.2!important;color:#123526!important;margin:0 0 18px!important;text-align:left!important}'
+'.horoscope-item .horoscope-item__title span{display:block;font-size:15px!important;color:#8a6a1c!important;margin-top:6px;letter-spacing:.5px}'
+'.horoscope-item .horoscope-item__text{font-size:17px!important;line-height:1.75!important;color:#222!important;margin:0 0 14px!important;text-align:left!important}'
+'.horoscope-item a.horoscope-item__img{float:none!important;display:block;width:180px!important;max-width:180px!important;margin:0 auto 22px!important}'
+'.horoscope-item a.horoscope-item__title{display:block;margin:0 0 16px!important;text-decoration:none}'
+'.horoscope-item__title:after{content:"";display:block;width:64px;height:3px;border-radius:2px;background:#e2b04a;margin:12px 0 0}'
+'.horoscope-item a.horoscope-item__title{text-align:center!important}.horoscope-item a.horoscope-item__title:after{margin:12px auto 0}.horoscope-item a.horoscope-item__img{padding-bottom:18px!important;border-bottom:1px solid #efe7d3;width:100%!important;max-width:100%!important}.horoscope-item a.horoscope-item__img img{max-width:180px;margin:0 auto}'
+'h1.main-title{font-size:26px!important;line-height:1.35!important;color:#123526!important;text-align:center!important;margin:22px 0 0!important}h1.main-title:after{content:"";display:block;width:90px;height:3px;border-radius:2px;background:#e2b04a;margin:14px auto}'
+'h2.main-subtitle{font-size:19px!important;line-height:1.45!important;color:#0c7a3a!important;text-align:center!important;margin:0 0 24px!important}'
+'@media(max-width:600px){h1.main-title{font-size:22px!important}h2.main-subtitle{font-size:17px!important}}'
+'@media(max-width:600px){.horoscope-item{padding:18px 17px 8px!important;margin-bottom:20px!important}.horoscope-item .horoscope-item__img{width:76px!important;margin-left:12px!important}.horoscope-item .horoscope-item__title{font-size:26px!important;margin-bottom:14px!important}.horoscope-item .horoscope-item__title span{font-size:13px!important}.horoscope-item .horoscope-item__text{font-size:16.5px!important;line-height:1.7!important}}';
document.head.appendChild(c)}
if(/^\/horoscope\/(today|tomorrow|week)/.test(location.pathname)){[].forEach.call(document.querySelectorAll('h2.main-subtitle'),function(h){if(/Астрологія/.test(h.textContent))h.style.setProperty('display','none','important')});
if(!document.getElementById('st-gap')){var z=document.createElement('style');z.id='st-gap';z.textContent='.main-text-list{margin-bottom:0!important;padding-bottom:0!important;min-height:0!important}.main-text-list h1.main-title{margin-bottom:0!important}.post-page.page-horoscope,.post-page.page-horoscope .post-page__content,.page-horoscope__content{margin-top:0!important;padding-top:0!important;border-top:0!important}';document.head.appendChild(z)}}
[].forEach.call(document.querySelectorAll('.horoscope-item__text:not([data-st])'),function(p){p.setAttribute('data-st',1);if(p.children.length)return;var a=p.textContent.replace(/\s+/g,' ').trim().match(/[^.!?…]+(?:[.!?…]+["»”)]*|$)\s*/g);if(!a||a.length<4)return;var g=[];while(a.length){g.push(a.splice(0,a.length===4?2:3).join('').trim())}if(g.length>1&&!/[.!?…].+[.!?…]/.test(g[g.length-1]))g[g.length-2]+=' '+g.pop();var at=p.nextSibling;p.textContent=g.shift();g.forEach(function(t){var q=p.cloneNode(false);q.textContent=t;p.parentNode.insertBefore(q,at)})})}
function konk(){
if(!/^\/pages\/konkurs/.test(location.pathname))return;
var b=document.querySelector('.advertising-article');if(!b||b.getAttribute('data-st'))return;b.setAttribute('data-st',1);
var c=document.createElement('style');c.id='st-konk';c.textContent=
'.advertising-article>br,.advertising-article .st-e{display:none!important}'
+'.advertising-article p{margin:0 0 10px!important;line-height:1.65}'
+'.advertising-article .st-kk{background:#fff;border:1px solid #e9e3d3;border-left:5px solid #e2b04a;border-radius:14px;box-shadow:0 5px 18px #0000000d;padding:18px 22px 6px;margin:0 0 16px}'
+'.advertising-article .st-kk h6{margin:0 0 6px!important;font-size:21px!important;line-height:1.3;color:#123526!important}'
+'.advertising-article .st-kk h6+p{display:inline-block;background:#fdf3d7;color:#7a5a10;border-radius:20px;padding:3px 14px;font-weight:700;margin:0 0 10px!important}'
+'.advertising-article .st-kk ul{margin:0 0 10px!important}'
+'.advertising-article .st-kh{font-weight:700;font-size:20px!important;color:#123526;border-bottom:3px solid #e2b04a;padding-bottom:4px;margin:24px 0 12px!important}'
+'.advertising-article .st-kb{display:inline-block;margin:4px 0 8px;padding:13px 26px;border-radius:40px;background:#c8312b;color:#fff!important;font-weight:700;text-decoration:none!important}'
+'@media(max-width:600px){.advertising-article .st-kk{padding:15px 14px 4px}.advertising-article .st-kk h6{font-size:18px!important}}';
document.head.appendChild(c);
[].forEach.call(b.querySelectorAll('p,h6'),function(e){if(!e.textContent.replace(/[\s\u00a0]/g,'')&&!e.querySelector('img,iframe,a'))e.classList.add('st-e')});
var last=null;[].forEach.call(b.querySelectorAll(':scope>h6:not(.st-e)'),function(h){var d=document.createElement('div');d.className='st-kk';b.insertBefore(d,h);var n=h;while(n&&(n===h||((n.tagName==='P'||n.tagName==='UL')&&!(n.textContent.trim()===n.textContent.trim().toUpperCase())))){var x=n.nextElementSibling;var ul=n.tagName==='UL';d.appendChild(n);if(ul)break;n=x}last=d});
[].forEach.call(b.querySelectorAll(':scope>p:not(.st-e)'),function(p){var t=p.textContent.trim();if(t.length<60&&/[А-ЯІЇЄҐ]{3}/.test(t)&&t===t.toUpperCase())p.classList.add('st-kh')});
if(last&&!b.querySelector('a[href*="balabony.com/konkursy"]')){var a=document.createElement('a');a.className='st-kb';a.href='https://balabony.com/konkursy';a.textContent='Конкурси на Балабонах →';last.parentNode.insertBefore(a,last.nextSibling)}
var H=[].filter.call(b.querySelectorAll('p.st-kh'),function(p){return /як\s+подати/i.test(p.textContent)})[0];
if(H&&!b.querySelector('.st-go')){var g=document.createElement('div');g.className='st-go';g.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px';g.innerHTML=[['login','Зареєструватися'],['konkursy/podaty','Подати твір'],['become-author','Стати автором'],['avtory','Наші автори']].map(function(x){return '<a class="st-kb" style="margin:0" href="https://balabony.com/'+x[0]+'">'+x[1]+'</a>'}).join('');H.parentNode.insertBefore(g,H.nextSibling)}}
// QR-коди передплати під логотипами газет у блоці «Передплата 2027»
function gazqr(){var G={'zhyttia':['zhyttia',90189,'Життя'],'zhyttievi-istorii':['zhyttievi',89775,'Життєві історії'],'zhyttia-istorii':['zhyttia-istorii',89588,'Життя. Історії'],'duzhe-smachno':['smachno',92381,'Дуже смачно']};
[].forEach.call(document.querySelectorAll('img[src*="logo-gazeta-"]'),function(i){var k=(i.getAttribute('src').match(/logo-gazeta-([a-z-]+)\.png/)||[])[1],g=G[k],td=i.closest('td');if(!g||!td||td.parentElement.querySelector('.st-qr'))return;var a=document.createElement('a');a.className='st-qr';a.target='_blank';a.rel='noopener';a.href='https://peredplata.ukrposhta.ua/index.php?route=product/product&product_id='+g[1];a.style.cssText='display:block;margin:6px auto 12px;width:110px;max-width:100%;text-align:center';var q=document.createElement('img');q.src='https://balabony.com/promo/qr/'+g[0]+'.png';q.alt='QR: передплата «'+g[2]+'»';q.style.cssText='display:block;width:100%;height:auto';a.appendChild(q);var n=td.nextElementSibling;if(n){n.insertBefore(a,n.firstChild);n.style.textAlign='center';n.style.verticalAlign='middle';a.style.margin='0 auto 4px';td.style.verticalAlign='middle'}else td.appendChild(a)})}
// сторінки календаря: заголовки, відбивки, відступи
function kal(){if(!/^\/calendar/.test(location.pathname))return;
var B=document.querySelectorAll('.church-holidays__month__content');if(!B.length)return;
if(!document.getElementById('st-kal')){var c=document.createElement('style');c.id='st-kal';c.textContent=
'.church-holidays__month__content p,.church-holidays__month__content p *{font-size:17px!important;line-height:1.7!important}'
+'.church-holidays__month__content p{margin:0 0 10px!important;padding:0!important;text-indent:0!important;text-align:left!important}'
+'.church-holidays__month__content p.st-ke,.church-holidays__month__content br+br{display:none!important}'
+'.church-holidays__month__content p.st-kh{margin:28px 0 14px!important;padding:10px 14px!important;background:#fbf6e9;border-left:5px solid #e2b04a;border-radius:0 12px 12px 0}'
+'.church-holidays__month__content p.st-kh,.church-holidays__month__content p.st-kh *{font-size:19px!important;line-height:1.4!important;font-weight:700!important;color:#123526!important}'
+'.church-holidays__month__content p.st-kt{margin:34px 0 18px!important;text-align:center!important}'
+'.church-holidays__month__content p.st-kt:after{content:"";display:block;width:70px;height:3px;border-radius:2px;background:#e2b04a;margin:12px auto 0}'
+'.church-holidays__month__content p.st-kt,.church-holidays__month__content p.st-kt *{font-size:23px!important;line-height:1.35!important;font-weight:700!important;color:#0c7a3a!important}'
+'.church-holidays__month__content h2,.church-holidays__month__content h3{font-size:21px!important;line-height:1.35!important;color:#123526!important;margin:28px 0 14px!important;padding:0!important}'
+'@media(max-width:600px){.church-holidays__month__content p,.church-holidays__month__content p *{font-size:16.5px!important}.church-holidays__month__content p.st-kh,.church-holidays__month__content p.st-kh *{font-size:18px!important}.church-holidays__month__content p.st-kt,.church-holidays__month__content p.st-kt *{font-size:20px!important}}';
document.head.appendChild(c)}
[].forEach.call(B,function(b){[].forEach.call(b.querySelectorAll('p'),function(p){var t=p.textContent.replace(/\u00a0/g,' ').trim();if(!t){if(!p.querySelector('img,iframe'))p.classList.add('st-ke');return}
var s=p.querySelector('strong,b');if(s&&s.textContent.replace(/\u00a0/g,' ').trim()===t&&t.length<320)p.classList.add(/^(Яке свято|Календар)/.test(t)?'st-kt':'st-kh')})});
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))if(/ рік читайте на/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/(\d{1,2} [а-яіїє]+) рік читайте на/,'$1 читайте на')}
// «Про нас»: QR-код передплати поруч із кожною газетою
function pronas(){if(!/^\/pages\/pro-nas/.test(location.pathname))return;
var G={'08270':['zhyttia',90189],'06694':['zhyttievi',89775],'49690':['zhyttia-istorii',89588],'99715':['smachno',92381]};
[].forEach.call(document.querySelectorAll('li,p'),function(e){var m=e.textContent.match(/індекс\s*(08270|06694|49690|99715)/);if(!m||e.querySelector('li,p,.st-qr')||(e.textContent.match(/індекс/g)||[]).length!==1)return;var g=G[m[1]];
var t=document.createElement('span');t.style.cssText='flex:1;min-width:0';while(e.firstChild)t.appendChild(e.firstChild);e.appendChild(t);
var a=document.createElement('a');a.className='st-qr';a.target='_blank';a.rel='noopener';a.href='https://peredplata.ukrposhta.ua/index.php?route=product/product&product_id='+g[1];a.style.cssText='flex:none;width:92px';
var q=document.createElement('img');q.src='https://balabony.com/promo/qr/'+g[0]+'.png';q.alt='QR-код передплати, індекс '+m[1];q.style.cssText='display:block;width:92px;height:92px';a.appendChild(q);e.appendChild(a);
e.style.setProperty('display','flex','important');e.style.alignItems='center';e.style.gap='12px'})}
// без самотніх слів і чисел у кінці рядка; лічильники переглядів прибрано
function tidy(){
if(!document.getElementById('st-wrap')){var c=document.createElement('style');c.id='st-wrap';c.textContent='h1,h2,h3,h4,h5,[class*="title"],figcaption{text-wrap:balance}p,li,blockquote,[class*="text"]{text-wrap:pretty}';document.head.appendChild(c)}
var N='\u00a0',M='(січня|лютого|березня|квітня|травня|червня|липня|серпня|вересня|жовтня|листопада|грудня)';
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))continue;var v=n.nodeValue,x=v.replace(/^(\s*)Долі · історія кохання дня/i,'$1Історія кохання дня').replace(/^(\s*)Долі(\s*)$/i,'$1Історії кохання$2').replace(new RegExp('(\\d{1,2}) '+M,'g'),'$1'+N+'$2').replace(new RegExp(M+' (\\d{4})','g'),'$1'+N+'$2').replace(/(індекс) (\d{5})/g,'$1'+N+'$2').replace(/(\d) (грн|рік|року|млн|тис)/g,'$1'+N+'$2').replace(/(\d) (\d{3})(?!\d)/g,'$1'+N+'$2').replace(/(\d) ₴/g,'$1'+N+'₴').replace(/(\d)–(\d)/g,'$1\u2060–\u2060$2').replace(/(будь)-/gi,'$1\u2011').replace(/ —/g,N+'—');if(x!==v)n.nodeValue=x}
[].forEach.call(document.querySelectorAll('h1,h2,h3,h4,h5,p,li,figcaption,[class*="title"],[class*="text"]'),function(e){if(e.getAttribute('data-nw')||e.closest('form,select,script,style'))return;var t=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),a,last=null;while((a=t.nextNode()))if(a.nodeValue.trim())last=a;if(!last)return;var m=last.nodeValue.match(/^([\s\S]*?)([^\s\u00a0]+)[ \n]+([^\s\u00a0]+)(\s*)$/);if(!m||(m[2]+m[3]).length>24)return;e.setAttribute('data-nw',1);last.nodeValue=m[1]+m[2]+N+m[3]+m[4]});
var E=/eye|view|seen|watch/i;
[].forEach.call(document.querySelectorAll('span,div,li,p,a'),function(e){if(!/^\s*\d[\d\s]{0,9}\s*$/.test(e.textContent)||e.closest('table,form,.pagination,.st-qr'))return;var ic=e.querySelector('svg,img,i,use')||e.previousElementSibling,mark=String(e.getAttribute('class')||'')+' '+String(e.parentElement.getAttribute('class')||'');if(ic&&/^(svg|img|i|use)$/i.test(ic.nodeName))mark+=' '+ic.outerHTML.slice(0,400);var bg=getComputedStyle(e,'::before');mark+=' '+bg.content+' '+bg.backgroundImage+' '+getComputedStyle(e).backgroundImage;
if(!E.test(mark))return;e.style.setProperty('display','none','important');if(ic&&/^(svg|img|i)$/i.test(ic.nodeName))ic.style.setProperty('display','none','important')})}
// теги зі старими роками показуємо і ведемо на 2027
function tags27(){[].forEach.call(document.querySelectorAll('a[href*="/tags/"]'),function(a){var h=a.getAttribute('href'),t=a.textContent;if(!/202[456]/.test(h+t))return;
if(/\/tags\/kalendar-na-202[456]-rik/.test(h))a.setAttribute('href',h.replace(/202[456]/,'2027'));else if(/\/tags\/kalendar-202[456]$/.test(h))a.setAttribute('href',h.replace(/202[456]/,'2027'));
[].forEach.call(a.childNodes,function(n){if(n.nodeType===3)n.nodeValue=n.nodeValue.replace(/202[456]/g,'2027')})})}
function dream(){
if(!/^\/dream\//.test(location.pathname))return;
var box=document.querySelector('.dreams-content .section-search');if(!box||box.getAttribute('data-st'))return;box.setAttribute('data-st',1);
var c=document.createElement('style');c.id='st-dream';c.textContent=
'.dreams-content .st-dp,.dreams-content .st-dp *{font-family:Montserrat,Arial,sans-serif!important;font-size:17px!important;line-height:1.75!important}'
+'.dreams-content .st-dp{margin:0 0 16px!important;padding:0!important;text-align:left!important;text-indent:0!important}'
+'.dreams-content .st-more{background:#f1f8f3;border:1px solid #cfe6d6;border-left:5px solid #10a64a;border-radius:12px;padding:14px 18px!important;margin:22px 0 0!important}'
+'.dreams-content .st-more b.st-lb{display:block;font-size:18px!important;color:#123526;margin-bottom:4px}'
+'.dreams-content .st-more a{font-weight:700;color:#0a7a37!important;text-decoration:underline}'
+'.dreams-content .st-story{background:#fdf6e3;border-color:#efdca8;border-left-color:#e2b04a}'
+'.dreams-content .st-w{font-weight:800;color:#c0182f}'
+'.title_001 .st-w{font-weight:inherit}'
+'.dreams-content .miller-dreams{margin-top:28px}'
+'.dreams-content .section-search h1,.dreams-content .section-search h2,.title_001{line-height:1.25!important;margin-bottom:18px!important;padding-bottom:10px;border-bottom:3px solid #e2b04a}';
document.head.appendChild(c);
var h=document.querySelector('.title_001')||box.querySelector('h1,h2');
var m=h&&h.textContent.match(/сниться\s+(.+?)\s*[—–-]/);
[].forEach.call(box.querySelectorAll(':scope>p'),function(x){var t=x.textContent.trim();if(!t){x.style.display='none';return}x.classList.add('st-dp');
var k=t.match(/^(Читайте також|Також на Storriss)\s*:\s*/);
if(k||/^Читайте справжні/.test(t)){x.classList.add('st-more');if(/^Читайте справжні/.test(t))x.classList.add('st-story');if(k){var f=x.firstChild;while(f&&f.nodeType!==3)f=f.firstChild;if(f&&f.nodeValue.indexOf(':')>-1){f.nodeValue=f.nodeValue.slice(f.nodeValue.indexOf(':')+1);var lb=document.createElement('b');lb.className='st-lb';lb.textContent=k[1];x.insertBefore(lb,x.firstChild)}}}});
if(!m)return;var w=m[1].toLowerCase();var re=new RegExp('(^|[^а-яіїєґ\'’])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![а-яіїєґ\'’])','gi');
function mark(root){var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,a=[];while((n=tw.nextNode()))a.push(n);a.forEach(function(n){if(n.parentNode.closest('a,.st-lb,.st-more,form'))return;re.lastIndex=0;var v=n.nodeValue,r,last=0,fr=document.createDocumentFragment();while((r=re.exec(v))){var at=r.index+r[1].length;fr.appendChild(document.createTextNode(v.slice(last,at)));var sp=document.createElement('span');sp.className='st-w';sp.textContent=r[2];fr.appendChild(sp);last=at+r[2].length}if(last){fr.appendChild(document.createTextNode(v.slice(last)));n.parentNode.replaceChild(fr,n)}})}
[].forEach.call(box.querySelectorAll(':scope>p'),mark);if(h)mark(h)}
function extras(){dream();gazqr();kal();pronas();tags27();if(!document.getElementById('st-fit')){var t=document.createElement('style');t.id='st-fit';t.textContent='div[style*="100vw - 32px"]{width:100%!important;max-width:870px!important;margin-left:auto!important;margin-right:auto!important;min-width:0}.banner-6__item{width:100%!important;max-width:300px!important;margin-left:auto!important;margin-right:auto!important}';document.head.appendChild(t)}konk();goro();photos();addEventListener('load',photos);setTimeout(photos,2500);footstyle();foot();menu();packs();pagelinks();if(sviato())return;paywall();related();tags();setTimeout(tags,1500);setTimeout(tags,4000);horoscope();setTimeout(horoscope,1500);typo();setTimeout(typo,1500);thanks();setTimeout(thanks,1500)}
function run(){

if(document.querySelector('.gk')||/^\/(subscription|cabinet|login|register)/.test(location.pathname))return;
var h=document.querySelector('header');if(!h)return;
// тонка святкова 3D-стрічка над хедером: анонс гороскопу, до кінця січня 2027
if(Date.now()<Date.parse('2027-02-01T00:00:00+02:00')&&!/goroskop-2027$/.test(location.pathname))h.insertAdjacentHTML('beforebegin',"<style>.gk{position:relative;display:block;width:calc(100% - 20px);max-width:1150px;height:54px;margin:8px auto 4px;perspective:700px;text-decoration:none!important;font-family:Montserrat,Arial,sans-serif}\n.gk-3d{position:absolute;inset:0;border-radius:40px;background:linear-gradient(180deg,#1f8a62 0,#0c4a34 42%,#06281c 78%,#14503a 100%);box-shadow:inset 0 3px 4px #ffffff55,inset 0 -6px 9px #00000077,0 5px 0 #04180f,0 10px 16px #0005;border:1.5px solid #f4c553;overflow:hidden;transform-style:preserve-3d;animation:gk-tilt 6s ease-in-out infinite;box-sizing:border-box}\n.gk:hover .gk-3d{animation-play-state:paused;transform:translateY(-2px)}\n.gk-3d::after{content:'';position:absolute;top:0;bottom:0;width:70px;left:-90px;background:linear-gradient(105deg,transparent,#ffffff40,transparent);animation:gk-shine 5s infinite}\n.gk-snow i{position:absolute;top:-14px;font-style:normal;color:#fff;opacity:.85;animation:gk-fall linear infinite;pointer-events:none}\n.gk-l i{position:absolute;width:6px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 8px 2px var(--c);animation:gk-blink 1.4s ease-in-out infinite}\n.gk-tree{position:absolute;bottom:2px;filter:drop-shadow(3px 2px 2px #0008)}\n.gk-t1{left:14px}.gk-t2{left:44px}.gk-t3{right:14px}.gk-t4{right:44px}\n.gk-bl{animation:gk-blink 1.2s ease-in-out infinite}\n.gk-c{position:absolute;left:86px;right:86px;top:6px;bottom:0;display:flex;align-items:center;justify-content:center;gap:14px;white-space:nowrap}\n.gk-w{width:38px;height:38px;border-radius:50%;box-shadow:0 0 12px #ffd97aaa;animation:gk-spin 5s linear infinite;flex:none}\n.gk-h{font:700 19px/1.1 Lora,Georgia,serif;color:#ffe9a8;text-shadow:0 1px 0 #a87413,0 2px 0 #7a520b,0 4px 8px #000a}\n.gk-d{color:#dfe4ff;font-size:12px;text-shadow:0 1px 3px #000}\n.gk-b{background:linear-gradient(#ffe59a,#f0a92c);color:#3a1d05;font-weight:700;font-size:11px;text-transform:uppercase;padding:6px 13px;border-radius:20px;box-shadow:0 3px 0 #9a6412;animation:gk-pulse 1.8s infinite}\n@keyframes gk-tilt{0%,100%{transform:rotateX(7deg)}50%{transform:rotateX(-5deg)}}\n@keyframes gk-shine{0%,55%{left:-90px}90%,100%{left:110%}}\n@keyframes gk-fall{to{transform:translateY(74px) rotate(220deg)}}\n@keyframes gk-blink{50%{opacity:.35}}\n@keyframes gk-spin{to{transform:rotateY(360deg)}}\n@keyframes gk-pulse{50%{transform:scale(1.07)}}\n@media(max-width:900px){.gk-d{display:none}}\n@media(max-width:600px){.gk-t2,.gk-t4,.gk-w{display:none}.gk-t1{left:8px}.gk-t3{right:8px}.gk-c{left:40px;right:40px;gap:8px}.gk-h{font-size:14px}.gk-b{font-size:9.5px;padding:5px 9px}}\n@media(prefers-reduced-motion:reduce){.gk *,.gk-3d::after{animation:none!important}}</style><a class=\"gk\" href=\"/posts/goroskop-2027\" aria-label=\"Гороскоп на 2027 рік: читати\"><span class=\"gk-3d\"><svg width=\"0\" height=\"0\" style=\"position:absolute\"><linearGradient id=\"gk-t\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4fd07a\"/><stop offset=\"1\" stop-color=\"#0d5a3a\"/></linearGradient></svg><span class=\"gk-l\"><i style=\"left:1.0%;top:1px;--c:#ff5d5d;animation-delay:-0.00s\"></i><i style=\"left:4.4%;top:4px;--c:#ffd23f;animation-delay:-0.45s\"></i><i style=\"left:7.8%;top:6px;--c:#4fd1ff;animation-delay:-0.90s\"></i><i style=\"left:11.2%;top:4px;--c:#6ee07a;animation-delay:-0.00s\"></i><i style=\"left:14.6%;top:1px;--c:#ff8ad4;animation-delay:-0.45s\"></i><i style=\"left:18.0%;top:4px;--c:#ff5d5d;animation-delay:-0.90s\"></i><i style=\"left:21.4%;top:6px;--c:#ffd23f;animation-delay:-0.00s\"></i><i style=\"left:24.8%;top:4px;--c:#4fd1ff;animation-delay:-0.45s\"></i><i style=\"left:28.2%;top:1px;--c:#6ee07a;animation-delay:-0.90s\"></i><i style=\"left:31.6%;top:4px;--c:#ff8ad4;animation-delay:-0.00s\"></i><i style=\"left:35.0%;top:6px;--c:#ff5d5d;animation-delay:-0.45s\"></i><i style=\"left:38.4%;top:4px;--c:#ffd23f;animation-delay:-0.90s\"></i><i style=\"left:41.8%;top:1px;--c:#4fd1ff;animation-delay:-0.00s\"></i><i style=\"left:45.2%;top:4px;--c:#6ee07a;animation-delay:-0.45s\"></i><i style=\"left:48.6%;top:6px;--c:#ff8ad4;animation-delay:-0.90s\"></i><i style=\"left:52.0%;top:4px;--c:#ff5d5d;animation-delay:-0.00s\"></i><i style=\"left:55.4%;top:1px;--c:#ffd23f;animation-delay:-0.45s\"></i><i style=\"left:58.8%;top:4px;--c:#4fd1ff;animation-delay:-0.90s\"></i><i style=\"left:62.2%;top:6px;--c:#6ee07a;animation-delay:-0.00s\"></i><i style=\"left:65.6%;top:4px;--c:#ff8ad4;animation-delay:-0.45s\"></i><i style=\"left:69.0%;top:1px;--c:#ff5d5d;animation-delay:-0.90s\"></i><i style=\"left:72.4%;top:4px;--c:#ffd23f;animation-delay:-0.00s\"></i><i style=\"left:75.8%;top:6px;--c:#4fd1ff;animation-delay:-0.45s\"></i><i style=\"left:79.2%;top:4px;--c:#6ee07a;animation-delay:-0.90s\"></i><i style=\"left:82.6%;top:1px;--c:#ff8ad4;animation-delay:-0.00s\"></i><i style=\"left:86.0%;top:4px;--c:#ff5d5d;animation-delay:-0.45s\"></i><i style=\"left:89.4%;top:6px;--c:#ffd23f;animation-delay:-0.90s\"></i><i style=\"left:92.8%;top:4px;--c:#4fd1ff;animation-delay:-0.00s\"></i><i style=\"left:96.2%;top:1px;--c:#6ee07a;animation-delay:-0.45s\"></i><i style=\"left:99.6%;top:4px;--c:#ff8ad4;animation-delay:-0.90s\"></i></span><svg class=\"gk-tree gk-t1\" width=\"35\" height=\"46\" viewBox=\"0 0 60 77\" aria-hidden=\"true\"><rect x=\"26\" y=\"64\" width=\"8\" height=\"11\" fill=\"#6b3f1d\"/><path d=\"M30 34 L57 62 Q30 69 3 62Z\" fill=\"url(#gk-t)\"/><path d=\"M30 34 L30 65 Q46.2 65 57 62Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 20 L52 47 Q30 54 8 47Z\" fill=\"url(#gk-t)\"/><path d=\"M30 20 L30 50 Q43.2 50 52 47Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 7 L46 31 Q30 38 14 31Z\" fill=\"url(#gk-t)\"/><path d=\"M30 7 L30 34 Q39.6 34 46 31Z\" fill=\"#000\" opacity=\".22\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.0s\" cx=\"20\" cy=\"58\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.3s\" cx=\"40\" cy=\"54\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.6s\" cx=\"30\" cy=\"44\" r=\"2.6\" fill=\"#4fd1ff\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.9s\" cx=\"22\" cy=\"38\" r=\"2.6\" fill=\"#6ee07a\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.2s\" cx=\"38\" cy=\"32\" r=\"2.6\" fill=\"#ff8ad4\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.5s\" cx=\"30\" cy=\"24\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.8s\" cx=\"46\" cy=\"60\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-2.1s\" cx=\"12\" cy=\"62\" r=\"2.6\" fill=\"#4fd1ff\"/><path d=\"M30 0l2.4 5.4 5.6.6-4.2 3.8 1.2 5.6-5-3-5 3 1.2-5.6-4.2-3.8 5.6-.6z\" fill=\"#ffd23f\"/></svg><svg class=\"gk-tree gk-t2\" width=\"26\" height=\"34\" viewBox=\"0 0 60 77\" aria-hidden=\"true\"><rect x=\"26\" y=\"64\" width=\"8\" height=\"11\" fill=\"#6b3f1d\"/><path d=\"M30 34 L57 62 Q30 69 3 62Z\" fill=\"url(#gk-t)\"/><path d=\"M30 34 L30 65 Q46.2 65 57 62Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 20 L52 47 Q30 54 8 47Z\" fill=\"url(#gk-t)\"/><path d=\"M30 20 L30 50 Q43.2 50 52 47Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 7 L46 31 Q30 38 14 31Z\" fill=\"url(#gk-t)\"/><path d=\"M30 7 L30 34 Q39.6 34 46 31Z\" fill=\"#000\" opacity=\".22\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.0s\" cx=\"20\" cy=\"58\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.3s\" cx=\"40\" cy=\"54\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.6s\" cx=\"30\" cy=\"44\" r=\"2.6\" fill=\"#4fd1ff\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.9s\" cx=\"22\" cy=\"38\" r=\"2.6\" fill=\"#6ee07a\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.2s\" cx=\"38\" cy=\"32\" r=\"2.6\" fill=\"#ff8ad4\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.5s\" cx=\"30\" cy=\"24\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.8s\" cx=\"46\" cy=\"60\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-2.1s\" cx=\"12\" cy=\"62\" r=\"2.6\" fill=\"#4fd1ff\"/><path d=\"M30 0l2.4 5.4 5.6.6-4.2 3.8 1.2 5.6-5-3-5 3 1.2-5.6-4.2-3.8 5.6-.6z\" fill=\"#ffd23f\"/></svg><svg class=\"gk-tree gk-t4\" width=\"26\" height=\"34\" viewBox=\"0 0 60 77\" aria-hidden=\"true\"><rect x=\"26\" y=\"64\" width=\"8\" height=\"11\" fill=\"#6b3f1d\"/><path d=\"M30 34 L57 62 Q30 69 3 62Z\" fill=\"url(#gk-t)\"/><path d=\"M30 34 L30 65 Q46.2 65 57 62Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 20 L52 47 Q30 54 8 47Z\" fill=\"url(#gk-t)\"/><path d=\"M30 20 L30 50 Q43.2 50 52 47Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 7 L46 31 Q30 38 14 31Z\" fill=\"url(#gk-t)\"/><path d=\"M30 7 L30 34 Q39.6 34 46 31Z\" fill=\"#000\" opacity=\".22\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.0s\" cx=\"20\" cy=\"58\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.3s\" cx=\"40\" cy=\"54\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.6s\" cx=\"30\" cy=\"44\" r=\"2.6\" fill=\"#4fd1ff\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.9s\" cx=\"22\" cy=\"38\" r=\"2.6\" fill=\"#6ee07a\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.2s\" cx=\"38\" cy=\"32\" r=\"2.6\" fill=\"#ff8ad4\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.5s\" cx=\"30\" cy=\"24\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.8s\" cx=\"46\" cy=\"60\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-2.1s\" cx=\"12\" cy=\"62\" r=\"2.6\" fill=\"#4fd1ff\"/><path d=\"M30 0l2.4 5.4 5.6.6-4.2 3.8 1.2 5.6-5-3-5 3 1.2-5.6-4.2-3.8 5.6-.6z\" fill=\"#ffd23f\"/></svg><svg class=\"gk-tree gk-t3\" width=\"35\" height=\"46\" viewBox=\"0 0 60 77\" aria-hidden=\"true\"><rect x=\"26\" y=\"64\" width=\"8\" height=\"11\" fill=\"#6b3f1d\"/><path d=\"M30 34 L57 62 Q30 69 3 62Z\" fill=\"url(#gk-t)\"/><path d=\"M30 34 L30 65 Q46.2 65 57 62Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 20 L52 47 Q30 54 8 47Z\" fill=\"url(#gk-t)\"/><path d=\"M30 20 L30 50 Q43.2 50 52 47Z\" fill=\"#000\" opacity=\".22\"/><path d=\"M30 7 L46 31 Q30 38 14 31Z\" fill=\"url(#gk-t)\"/><path d=\"M30 7 L30 34 Q39.6 34 46 31Z\" fill=\"#000\" opacity=\".22\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.0s\" cx=\"20\" cy=\"58\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.3s\" cx=\"40\" cy=\"54\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.6s\" cx=\"30\" cy=\"44\" r=\"2.6\" fill=\"#4fd1ff\"/><circle class=\"gk-bl\" style=\"animation-delay:-0.9s\" cx=\"22\" cy=\"38\" r=\"2.6\" fill=\"#6ee07a\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.2s\" cx=\"38\" cy=\"32\" r=\"2.6\" fill=\"#ff8ad4\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.5s\" cx=\"30\" cy=\"24\" r=\"2.6\" fill=\"#ff5d5d\"/><circle class=\"gk-bl\" style=\"animation-delay:-1.8s\" cx=\"46\" cy=\"60\" r=\"2.6\" fill=\"#ffd23f\"/><circle class=\"gk-bl\" style=\"animation-delay:-2.1s\" cx=\"12\" cy=\"62\" r=\"2.6\" fill=\"#4fd1ff\"/><path d=\"M30 0l2.4 5.4 5.6.6-4.2 3.8 1.2 5.6-5-3-5 3 1.2-5.6-4.2-3.8 5.6-.6z\" fill=\"#ffd23f\"/></svg><span class=\"gk-snow\"><i style=\"left:62.0%;font-size:11px;animation-duration:5.4s;animation-delay:-5.7s\">&#10052;&#65038;</i><i style=\"left:73.5%;font-size:7px;animation-duration:5.5s;animation-delay:-4.7s\">&#10052;&#65038;</i><i style=\"left:25.4%;font-size:7px;animation-duration:5.7s;animation-delay:-0.7s\">&#10052;&#65038;</i><i style=\"left:47.0%;font-size:9px;animation-duration:4.1s;animation-delay:-0.6s\">&#10052;&#65038;</i><i style=\"left:25.4%;font-size:9px;animation-duration:4.2s;animation-delay:-1.1s\">&#10052;&#65038;</i><i style=\"left:86.0%;font-size:13px;animation-duration:3.5s;animation-delay:-4.8s\">&#10052;&#65038;</i><i style=\"left:14.6%;font-size:13px;animation-duration:3.4s;animation-delay:-0.0s\">&#10052;&#65038;</i><i style=\"left:86.4%;font-size:9px;animation-duration:5.3s;animation-delay:-5.8s\">&#10052;&#65038;</i><i style=\"left:17.3%;font-size:9px;animation-duration:3.9s;animation-delay:-5.8s\">&#10052;&#65038;</i><i style=\"left:53.8%;font-size:9px;animation-duration:3.5s;animation-delay:-5.8s\">&#10052;&#65038;</i><i style=\"left:20.3%;font-size:13px;animation-duration:3.9s;animation-delay:-2.2s\">&#10052;&#65038;</i><i style=\"left:17.3%;font-size:9px;animation-duration:3.8s;animation-delay:-2.0s\">&#10052;&#65038;</i><i style=\"left:81.1%;font-size:7px;animation-duration:4.8s;animation-delay:-4.2s\">&#10052;&#65038;</i><i style=\"left:7.5%;font-size:11px;animation-duration:5.5s;animation-delay:-2.9s\">&#10052;&#65038;</i><i style=\"left:31.9%;font-size:13px;animation-duration:4.4s;animation-delay:-1.1s\">&#10052;&#65038;</i><i style=\"left:26.1%;font-size:7px;animation-duration:5.8s;animation-delay:-2.1s\">&#10052;&#65038;</i><i style=\"left:40.6%;font-size:13px;animation-duration:4.1s;animation-delay:-3.5s\">&#10052;&#65038;</i><i style=\"left:1.9%;font-size:7px;animation-duration:5.1s;animation-delay:-3.7s\">&#10052;&#65038;</i><i style=\"left:94.5%;font-size:7px;animation-duration:5.3s;animation-delay:-5.6s\">&#10052;&#65038;</i><i style=\"left:93.3%;font-size:11px;animation-duration:4.5s;animation-delay:-5.4s\">&#10052;&#65038;</i><i style=\"left:25.6%;font-size:13px;animation-duration:3.3s;animation-delay:-4.5s\">&#10052;&#65038;</i><i style=\"left:79.1%;font-size:11px;animation-duration:3.1s;animation-delay:-5.7s\">&#10052;&#65038;</i><i style=\"left:9.9%;font-size:11px;animation-duration:4.5s;animation-delay:-2.2s\">&#10052;&#65038;</i><i style=\"left:15.5%;font-size:11px;animation-duration:5.8s;animation-delay:-3.3s\">&#10052;&#65038;</i><i style=\"left:31.6%;font-size:11px;animation-duration:3.9s;animation-delay:-4.8s\">&#10052;&#65038;</i><i style=\"left:62.4%;font-size:11px;animation-duration:6.0s;animation-delay:-1.0s\">&#10052;&#65038;</i></span><span class=\"gk-c\"><img class=\"gk-w\" src=\"https://balabony.com/promo/horoskop-2027/kolo.jpg\" alt=\"\"><span class=\"gk-h\">Гороскоп на 2027 рік</span><span class=\"gk-d\">для всіх 12 знаків зодіаку</span><span class=\"gk-b\">Читати</span></span></span></a>");
}
function all(){extras();run();setTimeout(tidy,0);setTimeout(tidy,1500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
})();
// кнопки «вгору» і «вниз»
(function(){function f(){if(document.getElementById('st-ud'))return;var d=document.createElement('div');d.id='st-ud';
d.innerHTML='<style>#st-ud{position:fixed;right:10px;bottom:84px;z-index:9000;display:flex;flex-direction:column;gap:8px}#st-ud button{width:42px;height:42px;border-radius:50%;border:2px solid #e2b04a;background:#123526;cursor:pointer;padding:0;opacity:.88;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px #00000040}#st-ud i{display:block;width:10px;height:10px;border:solid #fff;border-width:3px 0 0 3px}#st-ud .u i{transform:rotate(45deg);margin-top:4px}#st-ud .d i{transform:rotate(225deg);margin-bottom:4px}@media(max-width:700px){#st-ud{right:6px;gap:6px}#st-ud button{width:34px;height:34px;opacity:.7}#st-ud i{width:8px;height:8px}}@media print{#st-ud{display:none}}</style><button type="button" class="u" aria-label="Вгору"><i></i></button><button type="button" class="d" aria-label="Вниз"><i></i></button>';
document.body.appendChild(d);
d.querySelector('.u').onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
d.querySelector('.d').onclick=function(){window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})}}
if(document.body)f();else document.addEventListener('DOMContentLoaded',f)})();
// емблеми знаків зодіаку по центру картки
(function(){var s=document.createElement('style');s.textContent='img[src*="horoskop-2027-"]{object-position:50% 50%!important}';document.head.appendChild(s)})();
;
// банери «Аудіоісторії» та «Казки на ніч»: другий дизайн, змінюються кожні 5 секунд
(function(){function f(){var items=document.querySelectorAll('.banner-6__item');if(!items.length)return;
if(!document.getElementById('st-b6')){var s=document.createElement('style');s.id='st-b6';s.textContent=
'.st-b6{display:grid!important}.st-b6>a{grid-area:1/1;display:block;transition:opacity .6s,visibility .6s}.st-b6>a.st-off{opacity:0;visibility:hidden}'+
'.st-v{display:flex!important;flex-direction:column;align-items:flex-start;justify-content:center;box-sizing:border-box;padding:18px 20px;border-radius:16px;overflow:hidden;position:relative;text-decoration:none!important;min-height:100%;font-family:Montserrat,Arial,sans-serif;text-align:left}'+
'.st-v b,.st-v span,.st-v em{position:relative;z-index:1;font-style:normal;display:block}.st-v b{font-size:21px;line-height:1.2;margin:0 0 6px;text-transform:uppercase}.st-v span{font-size:13px;line-height:1.35;max-width:190px}.st-v em{margin-top:12px;font-weight:700;font-size:13px;padding:9px 20px;border-radius:30px;text-transform:uppercase}'+
'.st-au{background:linear-gradient(135deg,#4a0f14,#96282a);color:#fff}.st-au b{color:#ffd57a}.st-au em{background:#f0a028;color:#1c0f00}'+
'.st-eq{position:absolute;right:14px;bottom:14px;height:70px;display:flex;align-items:flex-end;gap:5px}.st-eq i{width:6px;border-radius:6px;background:#f0a028;opacity:.75;animation:steq 1.1s ease-in-out infinite alternate}@keyframes steq{from{height:12px}to{height:70px}}'+
'.st-kz{background:radial-gradient(circle at 82% 18%,#2a9088,#083b3a 62%);color:#eafffb}.st-kz b{color:#ffe9a8}.st-kz em{background:#ffe9a8;color:#063a36}'+
'.st-moon{position:absolute;right:22px;top:18px;width:46px;height:46px;border-radius:50%;box-shadow:-12px 8px 0 0 #ffe9a8;transform:rotate(-8deg)}'+
'.st-star{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff;animation:sttw 1.8s ease-in-out infinite alternate}@keyframes sttw{from{opacity:.2}to{opacity:1}}';
document.head.appendChild(s)}
[].forEach.call(items,function(it){if(it.classList.contains('st-b6'))return;var a=it.querySelector('a');if(!a)return;var t=a.textContent,kind=/аудіоісторі/i.test(t)?'au':/казки на ніч/i.test(t)?'kz':'';if(!kind)return;
var v=a.cloneNode(false);v.removeAttribute('style');v.className='st-v st-'+kind+' st-off';var i,h='';
if(kind==='au'){for(i=0;i<8;i++)h+='<i style="animation-delay:-'+(i*0.27).toFixed(2)+'s"></i>';v.innerHTML='<div class="st-eq">'+h+'</div><b>Українські<br>аудіоісторії</b><span>Сучасна проза в багатоголосому озвученні</span><em>Слухати</em>'}
else{[[58,14],[70,62],[91,70],[52,78],[95,40]].forEach(function(p,k){h+='<i class="st-star" style="left:'+p[0]+'%;top:'+p[1]+'%;animation-delay:-'+k*0.4+'s"></i>'});v.innerHTML=h+'<i class="st-moon"></i><b>Казки на ніч</b><span>Добрі казки українською, щоб читати разом увечері</span><em>Читати казки</em>'}
it.classList.add('st-b6');it.appendChild(v);setInterval(function(){a.classList.toggle('st-off');v.classList.toggle('st-off')},5000)})}
function g(){f();setTimeout(f,1500);setTimeout(f,4000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',g);else g()})();
;
// читалка: банер не перед текстом (телефон), розмір шрифту, наступна історія; тексти гороскопу й конкурсів
(function(){
function reader(){
if(!/^\/posts\//.test(location.pathname)||/goroskop/.test(location.pathname)||document.getElementById('st-az'))return;
var c=document.querySelector('.post-page__content');if(!c)return;
var cut=c.classList.contains('post-page_hide');
var b=document.querySelector('.banner.banner-2');
if(b&&window.innerWidth<700){var ps=[].filter.call(c.querySelectorAll(':scope > p'),function(x){return x.textContent.trim().length>40});
if(!cut&&ps.length>=6)c.insertBefore(b,ps[3].nextSibling);else c.parentNode.insertBefore(b,c.nextSibling)}
var w=document.createElement('div');w.id='st-az';
w.innerHTML='<style>#st-az{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:10px 0 14px;font:14px Montserrat,Arial,sans-serif;color:#555}#st-az button{min-width:44px;height:36px;border-radius:20px;border:1.5px solid #12a150;background:#fff;color:#0c6b35;font-weight:700;cursor:pointer}</style><span>Розмір тексту</span><button type="button" data-d="-2" aria-label="Зменшити шрифт">А−</button><button type="button" data-d="2" aria-label="Збільшити шрифт" style="font-size:19px">А+</button>';
c.parentNode.insertBefore(w,c);
var sz=17;try{sz=+localStorage.getItem('st-fs')||17}catch(e){}
var st=document.createElement('style');document.head.appendChild(st);
function set(n){sz=Math.max(15,Math.min(27,n));st.textContent=sz===17?'':'.post-page__content.st-txt,.post-page__content.st-txt p,.post-page__content.st-txt p *,.post-page__content .st-txt p,.post-page__content .st-txt p *{font-size:'+sz+'px!important}';try{localStorage.setItem('st-fs',sz)}catch(e){}}
set(sz);[].forEach.call(w.querySelectorAll('button'),function(x){x.onclick=function(){set(sz+ +x.getAttribute('data-d'))}})}
function next(){
if(!/^\/posts\//.test(location.pathname)||/goroskop/.test(location.pathname)||document.getElementById('st-nx'))return;
var a=[].filter.call(document.querySelectorAll('nav.rl a[href*="/posts/"]'),function(x){return x.pathname!==location.pathname&&!/goroskop/.test(x.pathname)&&x.textContent.trim().length>2})[0];if(!a)return;
var at=document.querySelector('nav.rl');var n=document.createElement('a');n.id='st-nx';n.href=a.getAttribute('href');
n.style.cssText='display:block;margin:16px 0;padding:12px 18px;border-radius:30px;background:#123526;color:#fff;text-align:center;text-decoration:none;font:15px/1.4 Montserrat,Arial,sans-serif;border:1px solid #e2b04a;clear:both';
var h=document.createElement('span');h.textContent='Наступна історія: ';h.style.cssText='color:#ffe9a8;font-weight:400';
var t=document.createElement('b');var q=a.querySelector('span,b,strong,p,div');t.textContent=((q&&q.textContent.trim()?q:a).textContent).replace(/\s+/g,' ').trim().slice(0,90)+' →';
n.appendChild(h);n.appendChild(t);at.parentNode.insertBefore(n,at)}
function horo(){
var m=location.pathname.match(/^\/horoscope\/(today|tomorrow|week)\/?$/);if(!m)return;
var h=document.querySelector('h1.title_001'),mt=document.querySelector('h1.main-title');if(!h)return;
var d=h.textContent.replace(/\s+/g,' ').match(/(\d{1,2} [а-яіїєґ]+(?: ?[-–] ?\d{1,2} [а-яіїєґ]+)? \d{4})/i);if(!d)return;
var w={today:'на сьогодні',tomorrow:'на завтра',week:'на тиждень'}[m[1]],base='Гороскоп '+w+', '+d[1]+', для всіх знаків зодіаку';
h.textContent=base;document.title='Гороскоп '+w+' '+d[1]+' для всіх знаків зодіаку | Storriss';
if(mt){var x=document.createElement('h2');x.className=mt.className;x.innerHTML=mt.innerHTML;mt.parentNode.replaceChild(x,mt)}}
function konk(){
if(location.pathname!=='/pages/konkursi')return;
[].forEach.call(document.querySelectorAll('.post-page__content p'),function(p){if(/^\s*Надішліть твір на/.test(p.textContent))p.textContent='Зареєструйтеся на Балабонах і подайте твір у своєму кабінеті. Умови та договір там само.'})}
// наприкінці історії лише один банер; «Наступна історія» чекає, поки з’явиться «Читайте також»
function end(){if(!/^\/posts\//.test(location.pathname)||/goroskop/.test(location.pathname))return;
var c=document.createElement('style');c.textContent='.banner.banner-6:not(:has(.stx)){display:none!important}#st-nx+.banner .stx .stx-rot{max-width:100%!important}#st-nx+.banner .stx .stx-sh{opacity:.55}@media(min-width:900px){#st-nx+.banner .stx .stx-rot,#st-nx+.banner .stx .stx-rot>.stx-sb{height:300px!important}#st-nx+.banner .stx .stx-art{top:0!important;height:100%!important;-webkit-mask-image:none!important;mask-image:none!important}#st-nx+.banner .stx .stx-tx{top:42px!important}#st-nx+.banner .stx .stx-h{font-size:28px!important}#st-nx+.banner .stx .stx-p{font-size:14px!important}#st-nx+.banner .stx .stx-m{font-size:11px!important}}#st-nx+.banner .banner-6__item:not(:has(.stx)){display:none!important}';document.head.appendChild(c);
var k=0,i=setInterval(function(){next();up();if(++k>30)clearInterval(i)},500)}
function up(){var x=document.querySelector('.banner.banner-6 .stx'),nx=document.getElementById('st-nx');if(!x||!nx)return;var b=x.closest('.banner.banner-6');for(var e=x;e&&e!==b.parentNode;e=e.parentElement){['width:100%','max-width:100%','min-width:0','flex:1 1 100%','background:none','padding:0'].forEach(function(r){var q=r.split(':');e.style.setProperty(q[0],q[1],'important')})}if(nx.nextElementSibling===b)return;b.style.setProperty('margin','18px 0','important');nx.parentNode.insertBefore(b,nx.nextSibling)}
function all(){reader();horo();konk();end()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all()})();
;
// блок історій на сторінках свят, іменин і календаря (туди йде реклама)
(function(){
var path=location.pathname;if(!/^\/(pages\/yake-sogodni-svyato|pages\/imeninniki|calendar\/(\d+|[a-z]+\/\d{4}))\/?$/.test(path))return;
function build(doc,mt){
var list=[].map.call(doc.querySelectorAll('.post_2'),function(c){var t=c.querySelector('a.post_2__title'),i=c.querySelector('img');if(!t||!i)return null;return{h:t.getAttribute('href'),t:t.textContent.replace(/\s+/g,' ').trim(),i:i.getAttribute('data-src')||i.getAttribute('src')}}).filter(Boolean);
if(list.length<3)return;
var start=Math.floor(Math.random()*list.length);
function box(off){var d=document.createElement('div');d.className='st-sp';var h=document.createElement('b');h.className='st-sp-h';h.textContent='Історії, які зігрівають';d.appendChild(h);var g=document.createElement('div');g.className='st-sp-g';
var n=off,over=false;
// колір плашки: бордовий, смарагдовий, синій, фіолетовий, морський
var C=['linear-gradient(160deg,#4a0f26,#7a1c3c)','linear-gradient(160deg,#0b3522,#14633f)','linear-gradient(160deg,#5a2a06,#a4540f)','linear-gradient(160deg,#3f2f05,#7d6010)','linear-gradient(160deg,#06363d,#0f6b73)'],tone=off?1:0;d.style.transition='background-color .4s';d.style.background=C[tone%C.length];
function fill(){g.textContent='';for(var k=0;k<3;k++){var p=list[(start+n+k)%list.length],a=document.createElement('a'),im=document.createElement('img'),s=document.createElement('span');a.href=p.h;im.onerror=(function(f){return function(){this.onerror=null;this.src=f}})(p.i);im.src=p.i.replace(/-241x241(?=\.\w+$)/,'');im.alt=p.t;s.textContent=p.t;a.appendChild(im);a.appendChild(s);g.appendChild(a)}}
fill();
// картки змінюються кожні 6 секунд; пауза, поки на них наведено курсор
if(list.length>3){g.style.transition='opacity .4s';g.addEventListener('mouseenter',function(){over=true});g.addEventListener('mouseleave',function(){over=false});g.addEventListener('focusin',function(){over=true});g.addEventListener('focusout',function(){over=false});
setInterval(function(){if(over||document.hidden)return;g.style.opacity='0';setTimeout(function(){n=(n+3)%list.length;fill();tone++;d.style.background=C[tone%C.length];g.style.opacity='1'},400)},6000)}
d.appendChild(g);var m=document.createElement('a');m.className='st-sp-m';m.href='/categories/istoriyi';m.textContent='Усі історії →';d.appendChild(m);return d}
var st=document.createElement('style');st.textContent='.st-sp{clear:both;display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px 12px;margin:14px 0;padding:10px 12px 12px;border-radius:14px;background:linear-gradient(160deg,#4a0f26,#7a1c3c);border:1px solid #f4c553;font-family:Montserrat,Arial,sans-serif;text-align:left}.st-sp-h{grid-column:1;grid-row:1;font:400 18px/1.3 Georgia,serif;color:#ffe9a8}.st-sp a.st-sp-m{grid-column:2;grid-row:1;padding:4px 14px;border:1px solid #f4c553;border-radius:20px;font-size:12px;font-weight:400;color:#ffe9a8!important;text-decoration:none!important;white-space:nowrap}.st-sp a.st-sp-m:hover{background:#f4c553;color:#3a1d05!important}.st-sp-g{grid-column:1/-1;grid-row:2;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.st-sp-g a{display:flex;align-items:center;background:#fff;border-radius:10px;overflow:hidden;text-decoration:none!important;color:#1d1d1d!important;min-width:0}.st-sp-g img{width:96px!important;height:72px!important;flex:none;object-fit:contain!important;background:#f3eee6;margin:0!important}.st-sp-g span{padding:4px 10px;font-size:13px;font-weight:700;line-height:1.35;color:#111;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}@media(max-width:800px){.st-sp-g{grid-template-columns:1fr;gap:6px}.st-sp-g img{width:84px!important;height:63px!important}.st-sp-h{font-size:16px}}';document.head.appendChild(st);
var h1=document.querySelector('h1.title_001');var col=document.querySelector('.post-page__content')||document.querySelector('.church-holidays__month');if(!col||!h1)return;
var bn=document.querySelector('.banner.banner-2'),up=bn&&(bn.compareDocumentPosition(col)&4)?bn:col;
up.parentNode.insertBefore(box(0),up);
// другий банер переносимо нижче, між тексти (25.12.2026)
if(up===bn){var it=col.querySelectorAll('.church-holidays__month-item'),ps=col.querySelectorAll('p'),at=it.length>2?it[1]:ps.length>6?ps[5]:null;
if(at){bn.style.margin='18px 0';at.parentNode.insertBefore(bn,at.nextSibling)}else bn.style.setProperty('display','none','important')}col.parentNode.insertBefore(box(3),col.nextSibling)}
function go(){if(document.querySelector('.st-sp'))return;fetch('/categories/istoriyi').then(function(r){return r.text()}).then(function(t){if(!document.querySelector('.st-sp'))build(new DOMParser().parseFromString(t,'text/html'))})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
;
// заголовки H1/H2 для пошуку (погоджено 25.12.2026)
(function(){
function f(){
var p=location.pathname.replace(/\/$/,'');
var M={sichen:'січні',lutuy:'лютому',berezen:'березні',kviten:'квітні',traven:'травні',cherven:'червні',lupen:'липні',serpen:'серпні',veresen:'вересні',jovten:'жовтні',lustopad:'листопаді',gruden:'грудні'};
var mt=document.querySelector('h1.main-title');
if(p==='/categories/istoriyi'&&mt){var cs=getComputedStyle(mt),x=document.createElement('h2');x.className=mt.className;x.innerHTML=mt.innerHTML;['fontFamily','fontSize','fontWeight','lineHeight','color','textAlign','marginTop','marginBottom'].forEach(function(k){x.style[k]=cs[k]});mt.parentNode.replaceChild(x,mt);return}
var h1=document.querySelector('h1.title_001');if(!h1||document.querySelector('.st-h2'))return;
if(p==='/pages/imeninniki'){h1.textContent='Іменинники та день ангела';var o=document.querySelector('h2.post-page__title');if(o){o.textContent='Іменинники й ангели-охоронці';o.classList.add('st-h2')}return}
var m=p.match(/^\/calendar\/([a-z]+)\/(\d{4})$/);
var t=p==='/pages/yake-sogodni-svyato'?'Свята, іменини та прикмети на сьогодні':p==='/calendar'?'Настінний і настільний календар зі святами':m&&M[m[1]]?'Церковні та державні свята в '+M[m[1]]+' '+m[2]:'';
if(!t)return;
var col=document.querySelector('.church-holidays__month')||document.querySelector('.post-page__content');if(!col)return;
var h=document.createElement('h2');h.className='st-h2';h.textContent=t;h.style.cssText='clear:both;font-size:22px;line-height:1.4;color:#0c7a3a;text-align:center;margin:0 0 18px';
col.parentNode.insertBefore(h,col.parentNode.querySelector(':scope>.st-sp')||col)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()})();
;
// події для конверсій GA4 → Google Ads (погоджено 25.12.2026); кожна — раз за візит
(function(){
var sent={};
function ev(n){var k='st-ev-'+n;if(sent[n])return;try{if(sessionStorage.getItem(k))return}catch(e){}
if(typeof window.gtag!=='function')return;sent[n]=1;try{sessionStorage.setItem(k,'1')}catch(e){}
window.gtag('event',n,{page_path:location.pathname,transport_type:'beacon'})}
var isPost=/^\/posts\//.test(location.pathname);
function click(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var u;try{u=new URL(a.getAttribute('href'),location.href)}catch(x){return}
var own=/(^|\.)storriss\.com$/.test(u.hostname),p=u.pathname;
if(own&&/^\/posts\//.test(p)&&!/goroskop/.test(p)&&p!==location.pathname)ev('klik_na_istoriiu');
else if(/^\/subscription/.test(p)||/peredplat|ukrposhta/i.test(u.hostname+p))ev('klik_peredplata');
else if(/^\/calendar\/download/.test(p)||/kalendar|calendar/i.test(u.hostname.indexOf('balabony')>-1?p+u.search:''))ev('klik_kalendar')}
document.addEventListener('click',click,true);
document.addEventListener('auxclick',click,true);
if(/^\/calendar\/download/.test(location.pathname))document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('a[download],a[href$=".pdf"],button,.calendar-format-choice a');if(b&&!b.closest('header,footer,#st-ud'))ev('klik_kalendar')},true);
if(isPost&&!/goroskop/.test(location.pathname)){var t=0,half=false;
function chk(){var b=document.querySelector('.post-page__content');if(!b)return;var r=b.getBoundingClientRect();if(r.height&&(innerHeight-r.top)/r.height>=0.5)half=true}
var id=setInterval(function(){if(document.hidden)return;t++;chk();if(t>=30&&half){clearInterval(id);ev('chytannia_istorii')}},1000);
addEventListener('scroll',chk,{passive:true})}
})();

/* чотири газетні підрубрики вгорі рубрики «Історії» */
(function(){var L=[['zhittyevi-istoriyi-gazeta-zhittya','Газета «Життя»'],['gazeta-zhittya-istoriyi','«Життя. Історії»'],['gazeta-zhittyevi-istoriyi','«Життєві історії»'],['gazeta-najkrashi-zhinochi-istoriyi','«Найкращі жіночі історії»']];
var m=location.pathname.match(/^\/categories\/([^\/]+)\/?$/);if(!m&&location.pathname!=='/')return;var cur=m?m[1]:'istoriyi';if(cur!=='istoriyi'&&!L.some(function(l){return l[0]===cur}))return;
function run(){var h=document.querySelector('h1.title_001')||[].filter.call(document.querySelectorAll('h1,h2,.title_001'),function(e){return e.textContent.trim()==='Історії'})[0]||(m&&document.querySelector('h1'));if(!h||document.getElementById('st-sub'))return;
var c=document.createElement('style');c.textContent='#st-sub{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 14px;width:100%}#st-sub a{color:#fff!important;border:1px solid rgba(255,255,255,.75);border-radius:30px;padding:7px 16px;font:600 14px/1.3 Montserrat,Arial,sans-serif;text-decoration:none!important}#st-sub a.on{background:#fff;color:#0c4a34!important}';document.head.appendChild(c);
var n=document.createElement('nav');n.id='st-sub';n.setAttribute('aria-label','Газети');L.forEach(function(l){var a=document.createElement('a');a.href='/categories/'+l[0];a.textContent=l[1];if(l[0]===cur)a.className='on';n.appendChild(a)});
h.parentNode.insertBefore(n,h.nextSibling);
var box=h.closest('.container')||h.parentNode;[].forEach.call(box.querySelectorAll('a[href*="/categories/"]'),function(a){if(n.contains(a))return;var u=a.closest('ul');if(u)u.style.setProperty('display','none','important')})}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',run);else run()})();

/* змішування історій у газетних рубриках */
(function(){if(!/^\/categories\/(istoriyi|zhittyevi-istoriyi-gazeta-zhittya|gazeta-zhittya-istoriyi|gazeta-zhittyevi-istoriyi|gazeta-najkrashi-zhinochi-istoriyi)\/?$/.test(location.pathname))return;
var s=document.createElement('script');s.src='https://balabony.com/promo/storriss-arkhiv.js?v=5';document.head.appendChild(s)})();

/* посилання на ще не опубліковані історії: поки сторінка віддає 404, лишаємо текст без посилання */
(function(){
if(!/^\/posts\//.test(location.pathname))return;
function run(){
var seen={};
[].forEach.call(document.querySelectorAll('.post-page__content a[href*="/posts/"]'),function(a){
if(a.origin!==location.origin||a.pathname===location.pathname)return;
(seen[a.pathname]=seen[a.pathname]||[]).push(a)});
Object.keys(seen).slice(0,20).forEach(function(p){
fetch(p,{method:'HEAD'}).then(function(r){
if(r.status!==404)return;
seen[p].forEach(function(a){
var li=a.closest('li');
if(li&&li.textContent.trim()===a.textContent.trim()){li.style.display='none';return}
a.replaceWith.apply(a,[].slice.call(a.childNodes))})}).catch(function(){})})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* опис для пошуку, коли в історії він порожній: перші речення самого тексту */
(function(){
if(!/^\/posts\//.test(location.pathname))return;
function run(){
var m=document.querySelector('meta[name="description"]');
if(m&&(m.getAttribute('content')||'').trim())return;
var p=[].filter.call(document.querySelectorAll('.post-page__content p'),function(e){return e.textContent.trim().length>80})[0];
if(!p)return;
var t=p.textContent.replace(/\s+/g,' ').trim();
if(t.length>160)t=t.slice(0,157).replace(/\s+\S*$/,'')+'…';
if(!m){m=document.createElement('meta');m.name='description';document.head.appendChild(m)}
m.setAttribute('content',t)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* підзаголовок під фото в історіях чотирьох газет (H2, кольоровий) */
(function(){
if(!/^\/posts\//.test(location.pathname))return;
var T={
'ЖИТТЯ':'Життєві історії з газети «Життя»: читати українською про кохання, сім’ю та долю',
'ЖИТТЯ. ІСТОРІЇ':'Історії з життя від газети «Життя. Історії»: читати українською про родину, кохання та вибір',
'ЖИТТЄВІ ІСТОРІЇ':'Життєві історії українською: читати про людські долі, кохання та прощення',
'НАЙКРАЩІ ЖІНОЧІ ІСТОРІЇ':'Жіночі історії з життя: читати українською про кохання, сім’ю та жіночу долю'};
function run(){
if(document.querySelector('.st-seo'))return;
var src=document.querySelector('.author-source');if(!src)return;
var m=src.textContent.match(/газета\s*[«"]([^»"]+)[»"]/i);if(!m)return;
var t=T[m[1].replace(/\s+/g,' ').trim().toUpperCase()];if(!t)return;
var box=document.querySelector('.post-page__content .post-page__content')||document.querySelector('.post-page__content');if(!box)return;
var h=document.createElement('h2');h.className='st-seo';h.textContent=t;
var s={'display':'block','clear':'both','margin':'6px 0 18px','padding':'12px 16px','background':'#eef7f0','border':'0','border-left':'5px solid #e2b04a','border-radius':'0 12px 12px 0','color':'#0c6b35','font-family':'Lora,Georgia,serif','font-size':'19px','font-weight':'700','line-height':'1.45','text-align':'left','text-transform':'none'};
Object.keys(s).forEach(function(k){h.style.setProperty(k,s[k],'important')});
var old=[].filter.call(box.querySelectorAll('p'),function(e){var x=e.textContent.trim();return x.length<200&&/з газети/i.test(x)&&/українською\.?$/i.test(x)})[0];
if(old){old.replaceWith(h);return}
var first=box.firstElementChild;
while(first&&/^(STYLE|SCRIPT)$/.test(first.tagName))first=first.nextElementSibling;
if(first&&(first.tagName==='IMG'||first.querySelector('img'))&&first.textContent.trim().length<120)box.insertBefore(h,first.nextSibling);
else box.insertBefore(h,first)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,300)});else setTimeout(run,300);
})();

/* прибираємо застарілий рядок про «20 ексклюзивних історій» в історіях */
(function(){
if(!/^\/posts\//.test(location.pathname))return;
var R=/20\s+(?:(?:нових|авторських)\s+){0,2}ексклюзивних\s+історій/i;
function run(){
[].forEach.call(document.querySelectorAll('.post-page__content'),function(box){
[].forEach.call(box.querySelectorAll('p,h2,h3,h4,h5,h6,div'),function(e){
var t=e.textContent.replace(/\s+/g,' ').trim();
if(t.length<120&&R.test(t)&&!e.querySelector('img,iframe,video,audio,input'))e.style.setProperty('display','none','important')});
var w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode()){var x=n.nodeValue.replace(/\s+/g,' ').trim();if(x.length<120&&R.test(x))n.nodeValue=''}})}
function go(){setTimeout(run,400);setTimeout(run,2000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* банери календаря-планера 2027: бічний і нижній, сторінки планера змінюються */
(function(){
var p=location.pathname;
if(!(p==='/'||/^\/categories\//.test(p)||(/^\/posts\//.test(p)&&!/goroskop/.test(p))))return;
if(Date.now()>=Date.parse('2027-03-01T00:00:00+02:00'))return;
var B='https://balabony.com/promo/kalendar/',L='https://balabony.com/kalendar?utm_source=storriss&utm_medium=';
var pics=[['sichen','січень'],['lyutyj','лютий'],['gruden','грудень'],['svyata','свята 2027 року']];
var stack='<span class="k-s">'+pics.map(function(x,i){return '<img src="'+B+x[0]+'.webp" alt="Календар-планер 2027: '+x[1]+'" style="animation-delay:'+(i*3.5)+'s">'}).join('')+'</span>';
var lights='<span class="k-g">'+new Array(15).join('<i></i>')+'</span>';
var css='.st-kal a{position:relative;display:flex;overflow:hidden;border-radius:18px;background:radial-gradient(circle at 80% 30%,#1b98a5,#0f6e79 45%,#063a41);border:1.5px solid #f4c553;box-shadow:0 10px 24px #0003;text-decoration:none!important;color:#fff;font-family:Montserrat,Arial,sans-serif}'
+'.st-kal .k-g{position:absolute;left:8px;right:8px;top:0;display:flex;justify-content:space-between;border-top:2px solid #06262b}.st-kal .k-g i{width:7px;height:10px;border-radius:50%;background:#ffd36b;box-shadow:0 0 9px 3px #ffd36b;animation:k-bl 1.6s infinite}.st-kal .k-g i:nth-child(3n){background:#ff6a5e;box-shadow:0 0 9px 3px #ff6a5e;animation-delay:.4s}.st-kal .k-g i:nth-child(3n+1){background:#8dff9a;box-shadow:0 0 9px 3px #8dff9a;animation-delay:.9s}'
+'.st-kal .k-h{display:block;font:700 28px/1.2 Lora,Georgia,serif;color:#ffe9a8;text-shadow:0 2px 6px #0007}.st-kal .k-p{display:block;font-size:14px;line-height:1.6;color:#fff}.st-kal .k-c{display:block;font:700 30px/1 Lora,Georgia,serif;color:#fff}.st-kal .k-c small{font:600 12px Montserrat,Arial,sans-serif;margin-left:8px;opacity:.9}.st-kal .k-b{display:inline-block;padding:13px 30px;border-radius:40px;background:linear-gradient(#ffe59a,#f0a92c);color:#3a1d05;font-weight:700;font-size:14px;text-transform:uppercase;box-shadow:0 4px 0 #9a6412}'
+'.st-kal .k-s{position:relative;display:block;width:100%;aspect-ratio:760/505;border:5px solid #fff;border-radius:6px;background:#fff;box-sizing:content-box;box-shadow:0 0 0 1px #0002,7px 7px 0 -1px #e8f6f8,13px 13px 0 -2px #cfeaee,0 14px 24px #0006}.st-kal .k-s img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;animation:k-sl 14s infinite}'
+'#st-kal{clear:both}#st-kal a{align-items:center;gap:30px;max-width:870px;margin:28px auto 0;padding:32px 30px 26px}#st-kal .k-t{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:12px}#st-kal .k-w{width:46%;transform:rotate(2deg)}'
+'#st-kal-s{margin:0 0 20px}#st-kal-s a{flex-direction:column;align-items:center;text-align:center;gap:14px;padding:30px 18px 20px}#st-kal-s .k-w{width:calc(100% - 22px);margin-right:10px;transform:rotate(-2deg)}#st-kal-s .k-h{font-size:22px}#st-kal-s .k-c small{display:block;margin:6px 0 0}'
+'@keyframes k-sl{0%{opacity:0;transform:scale(1.04)}4%,25%{opacity:1;transform:none}29%,100%{opacity:0}}@keyframes k-bl{50%{opacity:.35}}'
+'@media(max-width:1199px){#st-kal-s{display:none}}@media(max-width:600px){#st-kal a{flex-direction:column;text-align:center;gap:16px;padding:30px 16px 22px}#st-kal .k-t{align-items:center}#st-kal .k-w{width:calc(100% - 24px)}#st-kal .k-h{font-size:23px}}'
+'@media(prefers-reduced-motion:reduce){.st-kal .k-g i,.st-kal .k-s img{animation:none}.st-kal .k-s img:first-child{opacity:1}}@media print{.st-kal{display:none}}';
var price='<span class="k-c">400 грн<small>доставку оплачує отримувач</small></span>';
function run(){
if(!document.getElementById('st-kal-css')){var c=document.createElement('style');c.id='st-kal-css';c.textContent=css;document.head.appendChild(c)}
var ft=document.querySelector('footer.footer')||document.querySelector('footer');
if(ft&&!document.getElementById('st-kal')){var w=document.createElement('div');w.id='st-kal';w.className='container st-kal';
w.innerHTML='<a href="'+L+'banner">'+lights+'<span class="k-t"><span class="k-h">Календар-планер 2027</span><span class="k-p">Формат А3, 15 сторінок на пружині.</span>'+price+'<span class="k-b">Купити онлайн</span></span><span class="k-w">'+stack+'</span></a>';
ft.parentNode.insertBefore(w,ft)}
var side=document.querySelector('.sidebar-banners')||document.querySelector('.sidebar__wrapper');
if(side&&!document.getElementById('st-kal-s')){var d=document.createElement('div');d.id='st-kal-s';d.className='st-kal';
d.innerHTML='<a href="'+L+'sidebar">'+lights+'<span class="k-h">Календар-планер 2027</span><span class="k-w">'+stack+'</span><span class="k-p">Формат А3, 15 сторінок на пружині</span>'+price+'<span class="k-b">Купити онлайн</span></a>';
side.insertBefore(d,side.firstChild)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* storriss.com: стрічка на банерах календаря та перелінковка на сторінках рубрик */
(function(){
var css='.st-rib{display:inline-block;padding:7px 22px;background:linear-gradient(#e8453c,#b3161c);color:#fff;font:700 13px/1.3 Montserrat,Arial,sans-serif;letter-spacing:.3px;text-align:center;white-space:nowrap;text-shadow:0 1px 2px #0006;border-top:1px solid #ffb3a8;border-bottom:1px solid #7c0d12;-webkit-clip-path:polygon(0 0,100% 0,calc(100% - 10px) 50%,100% 100%,0 100%,10px 50%);clip-path:polygon(0 0,100% 0,calc(100% - 10px) 50%,100% 100%,0 100%,10px 50%)}'
+'#st-kal-s .st-rib{font-size:11.5px;padding:6px 16px}'
+'.stx-sb>.st-rib{position:absolute;top:26px;right:22px;z-index:4;pointer-events:none}'
+'.sbx-s>.st-rib{position:absolute!important;top:30px;left:50%;transform:translateX(-50%);z-index:3!important;font-size:11px;padding:4px 16px}'
+'@media(max-width:600px){.stx-sb>.st-rib{top:22px;right:10px;font-size:11px;padding:5px 14px}}'
+'.st-cl{margin:28px auto;clear:both;font-family:Montserrat,Arial,sans-serif}.st-cl b{display:block;font:700 22px Lora,Georgia,serif;margin:0 0 14px;border-top:3px solid #0bb14e;padding-top:14px}.st-cl a{display:inline-block;margin:0 8px 10px 0;padding:9px 18px;border:1.5px solid #0bb14e;border-radius:30px;color:#0a7a38;font-weight:600;font-size:14px;text-decoration:none}.st-cl a:hover{background:#0bb14e;color:#fff}';
var C='/categories/',P='/pages/';
var story=[[C+'istoriyi','Усі історії'],[C+'zhittyevi-istoriyi-gazeta-zhittya','Газета «Життя»'],[C+'gazeta-zhittya-istoriyi','Життя. Історії'],[C+'gazeta-zhittyevi-istoriyi','Життєві історії'],[C+'gazeta-najkrashi-zhinochi-istoriyi','Найкращі жіночі історії'],[C+'seriali','Серіали'],[C+'doli','Історії кохання'],[P+'spovid','Сповідь'],[P+'citati','Цитати'],[P+'tvorchi-konkursi','Конкурси'],[P+'peredplata-na-vidannya','Передплата']];
var food=[[C+'duzhe-smachno','Дуже смачно'],[C+'pershi-stravi','Перші страви'],[C+'drugi-stravi','Другі страви'],[C+'recepti-salativ','Рецепти салатів'],[C+'kulinarni-recepti','Кулінарні рецепти'],[C+'smakoliki','Смаколики'],[P+'tvorchi-konkursi','Конкурси'],[P+'peredplata-na-vidannya','Передплата']];
function ribbon(host,first){if(!host||host.querySelector('.st-rib'))return;var s=document.createElement('span');s.className='st-rib';s.textContent='Підтримайте журналістів!';if(first)host.insertBefore(s,first===true?host.firstChild:first);else host.appendChild(s)}
function run(){
if(!document.getElementById('st-rib-css')){var c=document.createElement('style');c.id='st-rib-css';c.textContent=css;document.head.appendChild(c)}
ribbon(document.querySelector('#st-kal .k-t'),true);
ribbon(document.querySelector('#st-kal-s a'),document.querySelector('#st-kal-s .k-h'));
[].forEach.call(document.querySelectorAll('a.stx-cv'),function(a){ribbon(a.parentNode)});
[].forEach.call(document.querySelectorAll('a.sbx-s[href*="/kalendar"]'),function(a){ribbon(a)});
var p=location.pathname.replace(/\/$/,'');
if(p.indexOf(C)!==0||document.querySelector('.st-cl'))return;
var list=food.some(function(x){return x[0]===p})?food:story;
var nav=document.createElement('nav');nav.className='container st-cl';nav.innerHTML='<b>Також на Storriss</b>';
list.forEach(function(x){if(x[0]===p)return;var a=document.createElement('a');a.href=x[0];a.textContent=x[1];nav.appendChild(a)});
var at=document.getElementById('st-kal')||document.querySelector('footer.footer')||document.querySelector('footer');
if(at)at.parentNode.insertBefore(nav,at)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,0)});else setTimeout(run,0);
window.addEventListener('load',run);
})();

/* storriss.com: інтерактивний блок «Передплата газет» у правій колонці */
(function(){
var G={'zhyttia':['zhyttia',90189,'Життя','08270','#14a44d'],'zhyttievi-istorii':['zhyttievi',89775,'Життєві історії','06694','#e6007e'],'zhyttia-istorii':['zhyttia-istorii',89588,'Життя. Історії','49690','#3aaa35'],'duzhe-smachno':['smachno',92381,'Дуже смачно','99715','#d8232a']};
var css='.st-gzr>div{font-size:16px!important;line-height:1.5!important}.st-gzr>div:first-child{font-size:25px!important;line-height:1.2!important}.st-gzr>div:nth-child(3) *{font-size:16.5px!important;line-height:1.45!important}.st-gzr>a{display:block;font-size:17px!important;padding:14px 10px!important;text-align:center}'
+'.gz{margin:12px 0;font-family:Montserrat,Arial,sans-serif}.gz-c{border:1.5px solid #e5e5e5;border-radius:14px;margin:0 0 10px;background:#fff;overflow:hidden;transition:border-color .3s,box-shadow .3s,transform .2s}.gz-c:hover{transform:translateY(-2px)}.gz-c.on{border-color:var(--k);box-shadow:0 10px 22px #0002}'
+'.gz-h{display:block;width:100%;background:none;border:0;padding:14px 12px 12px;cursor:pointer;text-align:center;color:#111}.gz-h img{display:block;margin:0 auto 8px;width:100%;max-width:200px;height:auto}.gz-n{display:block;font:700 19px/1.25 Lora,Georgia,serif}.gz-i{display:block;margin-top:4px;font-size:16px;color:#555}.gz-i b{font-size:19px;color:#c8312b;letter-spacing:1px}'
+'.gz-h:after{content:"";display:block;width:9px;height:9px;margin:8px auto 0;border-right:2.5px solid var(--k);border-bottom:2.5px solid var(--k);transform:rotate(45deg);transition:transform .3s}.gz-c.on .gz-h:after{transform:rotate(225deg)}'
+'.gz-b{max-height:0;opacity:0;visibility:hidden;text-align:center;transition:max-height .45s,opacity .45s,visibility .45s}.gz-c.on .gz-b{max-height:320px;opacity:1;visibility:visible}.gz-b img{display:block;margin:0 auto 6px;width:170px;height:170px}.gz-b small{display:block;font-size:13.5px;color:#666;margin-bottom:10px}.gz-b a{display:block;margin:0 12px 14px;padding:13px 8px;border-radius:30px;background:var(--k);color:#fff!important;font-weight:700;font-size:15px;text-decoration:none!important}'
+'@media(prefers-reduced-motion:reduce){.gz-c,.gz-b,.gz-h:after{transition:none}}';
function make(table){
var imgs=[].slice.call(table.querySelectorAll('img[src*="logo-gazeta-"]'));
var items=imgs.map(function(i){var k=(i.getAttribute('src').match(/logo-gazeta-([a-z-]+)\.png/)||[])[1];return G[k]&&{g:G[k],logo:i.getAttribute('src')}}).filter(Boolean);
if(items.length!==4)return;
if(!document.getElementById('st-gz-css')){var c=document.createElement('style');c.id='st-gz-css';c.textContent=css;document.head.appendChild(c)}
var box=document.createElement('div');box.className='gz';
items.forEach(function(x){var g=x.g,d=document.createElement('div');d.className='gz-c';d.style.setProperty('--k',g[4]);
d.innerHTML='<button type="button" class="gz-h" aria-expanded="false"><img alt="Газета «'+g[2]+'»"><span class="gz-n">«'+g[2]+'»</span><span class="gz-i">Індекс <b>'+g[3]+'</b></span></button><div class="gz-b"><img src="https://balabony.com/promo/qr/'+g[0]+'.png" alt="QR: передплата «'+g[2]+'»" loading="lazy"><small>Наведіть камеру телефона на код</small><a target="_blank" rel="noopener" href="https://peredplata.ukrposhta.ua/index.php?route=product/product&product_id='+g[1]+'">Передплатити онлайн</a></div>';
d.querySelector('.gz-h img').src=x.logo;box.appendChild(d)});
var root=table.parentElement;root.classList.add('st-gzr');root.replaceChild(box,table);
var cards=[].slice.call(box.children),n=0,hold=false,touched=false;
function open(i){n=i;cards.forEach(function(d,j){d.classList.toggle('on',j===i);d.firstChild.setAttribute('aria-expanded',j===i)})}
cards.forEach(function(d,i){d.firstChild.onclick=function(){touched=true;open(i)}});
box.onmouseenter=function(){hold=true};box.onmouseleave=function(){hold=false};
open(0);
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(function(){if(!hold&&!touched)open((n+1)%cards.length)},6000)}
function run(){[].forEach.call(document.querySelectorAll('.sidebar-banner-i table'),function(t){if(t.querySelector('img[src*="logo-gazeta-"]'))make(t)})}
if(document.readyState==='complete')setTimeout(run,300);else window.addEventListener('load',function(){setTimeout(run,300)});
})();

/* storriss.com: один H1 на сторінці (другий і наступні стають H2 без зміни вигляду) */
(function(){function f(){
if(!/^\/(categories|horoscope)(\/|$)/.test(location.pathname))return;
[].slice.call(document.querySelectorAll('h1'),1).forEach(function(h){
var s=getComputedStyle(h),n=document.createElement('h2');
[].forEach.call(h.attributes,function(a){n.setAttribute(a.name,a.value)});
['font-family','font-size','font-weight','line-height','color','margin-top','margin-bottom','padding-top','padding-bottom','text-transform','letter-spacing','text-align'].forEach(function(k){n.style.setProperty(k,s.getPropertyValue(k))});
while(h.firstChild)n.appendChild(h.firstChild);h.parentNode.replaceChild(n,h)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()})();

/* storriss.com: перелінковка на сторінках календаря, гороскопу та сонника */
(function(){
function f(){
if(!/^\/(calendar|horoscope|dreams)(\/|$)/.test(location.pathname)||document.querySelector('.st-cl,.rl')||/Читайте також|Також на Storriss/.test(document.body.textContent))return;
if(!document.getElementById('st-cl2-css')){var c=document.createElement('style');c.id='st-cl2-css';c.textContent='.st-cl{margin:28px auto;clear:both;font-family:Montserrat,Arial,sans-serif}.st-cl b{display:block;font:700 22px Lora,Georgia,serif;margin:0 0 14px;border-top:3px solid #0bb14e;padding-top:14px}.st-cl a{display:inline-block;margin:0 8px 10px 0;padding:9px 18px;border:1.5px solid #0bb14e;border-radius:30px;color:#0a7a38;font-weight:600;font-size:14px;text-decoration:none}';document.head.appendChild(c)}
var p=location.pathname.replace(/\/$/,''),nav=document.createElement('nav');nav.className='container st-cl';nav.innerHTML='<b>Також на Storriss</b>';
[['/horoscope/today','Гороскоп на сьогодні'],['/posts/goroskop-2027','Гороскоп на 2027 рік'],['/calendar/sichen/2027','Свята січня 2027'],['/calendar','Календар-планер 2027'],['/dreams','Сонник'],['/categories/istoriyi','Життєві історії'],['/categories/doli','Історії кохання'],['/categories/duzhe-smachno','Рецепти'],['/pages/tvorchi-konkursi','Конкурси']].forEach(function(x){if(x[0]===p)return;var a=document.createElement('a');a.href=x[0];a.textContent=x[1];nav.appendChild(a)});
var at=document.getElementById('st-kal')||document.querySelector('footer.footer')||document.querySelector('footer');
if(at)at.parentNode.insertBefore(nav,at)}
function go(){setTimeout(f,1500)}
if(document.readyState==='complete')go();else window.addEventListener('load',go)})();

;(function(){
  function run(){
    var p=location.pathname;
    var m=p.match(/^\/calendar\/[a-z]+\/(\d{4})\/?$/);
    if(m){
      var d=document.querySelector('meta[name="description"]');
      if(!d){d=document.createElement('meta');d.name='description';document.head.appendChild(d)}
      if(!d.content.trim())d.content=document.title.replace(/\s*\|.*$/,'')+': церковні й державні свята, пам’ятні дати та вихідні. Календар свят на кожен день від Storriss.';
    }
    if(!document.getElementById('st-fix-css')){
      var s=document.createElement('style');s.id='st-fix-css';
      s.textContent='.header-menu li:last-child .header-menu__dropdown,.header-menu li:nth-last-child(2) .header-menu__dropdown{left:auto!important;right:0!important}';
      document.head.appendChild(s);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

;(function(){var s=document.createElement('script');s.src='https://balabony.com/promo/storriss-gazety.js';s.async=true;document.head.appendChild(s)})();

;(function(){
  function run(){
    if(!/^\/posts\//.test(location.pathname))return;
    var h=document.querySelector('h2.post-page__title');
    if(h&&!h.textContent.trim())h.style.display='none';
    var d=document.querySelector('meta[name="description"]');
    if(!d){d=document.createElement('meta');d.name='description';document.head.appendChild(d)}
    if(!d.content.trim()){
      var p=[].filter.call(document.querySelectorAll('.post-page__content p'),function(x){return x.textContent.trim().length>60})[0];
      if(p)d.content=p.textContent.replace(/\s+/g,' ').trim().slice(0,155);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

;(function(){
  if(document.getElementById('st-sbx-fix'))return;
  var s=document.createElement('style');s.id='st-sbx-fix';
  s.textContent='.sbx .sbx-s>.st-rib{top:auto!important;bottom:48px!important;font-size:12px!important}'+
    '.sbx .sbx-s .sbx-k{font-size:12px!important;line-height:1.3!important;top:0!important;margin-top:34px!important}'+
    '.sbx .sbx-s .sbx-h{font-size:21px!important;line-height:1.15!important}'+
    '.sbx .sbx-s .sbx-p{font-size:14.5px!important;line-height:1.35!important}'+
    '.sbx .sbx-s .sbx-b{font-size:13px!important}'+
    '.sbx .sbx-s .sbx-h{top:0!important}'+
    '.sbx .sbx-s[href*="kalendar"] .sbx-p{top:0!important;font-size:13.5px!important}'+
    '.sbx .sbx-s[href*="kalendar"] .sbx-a{height:56px!important}'+
    '.sbx .sbx-s[href*="kalendar"] .sbx-b{top:auto!important;bottom:36px!important}'+
    '.sbx .sbx-s[href*="kalendar"]>.st-rib{bottom:9px!important}';
  (document.head||document.documentElement).appendChild(s);
})();

;(function(){
  if(location.pathname!=='/'||document.querySelector('.st-np'))return;
  var big=document.querySelector('.post_main__big');if(!big)return;
  var s=document.createElement('style');
  s.textContent='.st-np,.st-np *{box-sizing:border-box}'+
    '.st-np{display:block;width:100%;max-width:100%;overflow:hidden;margin:16px 0;padding:16px 14px 18px;border-radius:14px;border:1px solid #e3e3e3;border-top:5px solid #0bb04f;box-shadow:0 6px 18px #0000000f;text-align:center;text-decoration:none!important;background:#fff;color:#1d2b23!important;font-family:Montserrat,Arial,sans-serif}'+
    '.st-np b{display:block;font:700 24px/1.25 Lora,Georgia,serif;color:#0c3b2e;text-wrap:balance}'+
    '.st-np .st-np-t{display:block;font-size:16px;line-height:1.5;margin:7px 0 12px;color:#333}'+
    '.st-np .st-np-t span{display:block;text-wrap:balance}'+
    '.st-np .st-np-l{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 14px;align-items:center}'+
    '.st-np .st-np-l i{display:flex;align-items:center;justify-content:center;min-width:0;height:44px}'+
    '.st-np .st-np-l img{display:block!important;width:auto!important;height:auto!important;max-width:100%!important;max-height:44px!important;margin:0!important;border:0!important;border-radius:6px;object-fit:contain}'+
    '.st-np .st-np-b{display:inline-block;max-width:100%;padding:10px 24px;border-radius:30px;background:#d63420;color:#fff;font-weight:700;font-size:14.5px;letter-spacing:.5px;text-transform:uppercase}'+
    '@media(max-width:480px){.st-np .st-np-l{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(s);
  var a=document.createElement('a');a.className='st-np';a.href='/pages/peredplata-na-vidannya';
  a.innerHTML='<b>Наші газети на 2027 рік</b>'+
    '<span class="st-np-t"><span>Теплі історії та смачні рецепти для\u00a0всієї\u00a0родини.</span><span>Передплата від\u00a020\u00a0грн на\u00a0місяць.</span></span>'+
    '<span class="st-np-l">'+[['zhyttia','Газета «Життя»'],['zhyttia-istorii','Газета «Життя. Історії»'],['zhyttievi-istorii','Газета «Життєві історії»'],['duzhe-smachno','Газета «Дуже смачно!»']].map(function(n){
      return '<i><img src="/storage/peredplata-2027/logo-gazeta-'+n[0]+'.png" alt="'+n[1]+'"></i>'}).join('')+'</span>'+
    '<span class="st-np-b">Обрати газету</span>';
  big.appendChild(a);
})();
