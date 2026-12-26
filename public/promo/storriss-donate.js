/* storriss.com/donate і /subscription: текст донату, напис на кнопці, перелінковка */
(function(){
function links(){
if(document.querySelector('.st-cl'))return;
var at=document.querySelector('footer.footer')||document.querySelector('footer');if(!at)return;
var nav=document.createElement('nav');nav.className='container st-cl';nav.style.cssText='margin:28px auto;clear:both';
var h=document.createElement('b');h.textContent='Також на Storriss';h.style.cssText='display:block;font:700 22px Lora,Georgia,serif;margin:0 0 14px;border-top:3px solid #0bb14e;padding-top:14px';nav.appendChild(h);
[['/subscription','Передплата'],['/donate','Підтримати Storriss'],['/categories/istoriyi','Життєві історії'],['/categories/doli','Історії кохання'],['/categories/duzhe-smachno','Рецепти'],['/pages/tvorchi-konkursi','Конкурси'],['/calendar','Календар-планер 2027'],['/pages/pro-nas','Про нас']].forEach(function(x){if(x[0]===location.pathname)return;var a=document.createElement('a');a.href=x[0];a.textContent=x[1];a.style.cssText='display:inline-block;margin:0 8px 10px 0;padding:9px 18px;border:1.5px solid #0bb14e;border-radius:30px;color:#0a7a38;font-weight:600;font-size:14px;text-decoration:none';nav.appendChild(a)});
at.parentNode.insertBefore(nav,at)}
function f(){
var p=document.querySelector('.subscr-main__p1');
if(p)p.textContent='Storriss розвивається завдяки грантам і донатам читачів. Кошти йдуть на підтримку платформи, роботу незалежних журналістів і розвиток творчості письменників.';
[].forEach.call(document.querySelectorAll('button,a,input,span,div'),function(e){
if(e.tagName==='INPUT'){if(/Обрати сумму/i.test(e.value))e.value=e.value.replace('сумму','суму')}
else if(!e.children.length&&/Обрати сумму/i.test(e.textContent))e.textContent=e.textContent.replace('сумму','суму')});links()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()})();

;(function(){
  function h1(){
    if(location.pathname!=='/donate'||document.querySelector('h1'))return;
    var e=document.querySelector('.subscr-main__selected');if(!e)return;
    var c=getComputedStyle(e),h=document.createElement('h1');
    h.className=e.className;h.textContent=e.textContent.trim();
    ['fontFamily','fontSize','fontWeight','lineHeight','color','textTransform','letterSpacing','marginTop','marginBottom','paddingTop','paddingBottom'].forEach(function(k){h.style[k]=c[k]});
    e.parentNode.replaceChild(h,e);
  }
  if(document.readyState==='complete')h1();else window.addEventListener('load',h1);
})();

;(function(){if(location.pathname!=='/subscription')return;var s=document.createElement('script');s.src='https://balabony.com/promo/storriss-gazety.js';s.async=true;document.head.appendChild(s)})();
