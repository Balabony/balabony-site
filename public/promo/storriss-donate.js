/* storriss.com/donate: текст під заголовком і напис на кнопці */
(function(){function f(){
var p=document.querySelector('.subscr-main__p1');
if(p)p.textContent='Storriss розвивається завдяки грантам і донатам читачів. Кошти йдуть на підтримку платформи, роботу незалежних журналістів і розвиток творчості письменників.';
[].forEach.call(document.querySelectorAll('button,a,input,span,div'),function(e){
if(e.tagName==='INPUT'){if(/Обрати сумму/i.test(e.value))e.value=e.value.replace('сумму','суму')}
else if(!e.children.length&&/Обрати сумму/i.test(e.textContent))e.textContent=e.textContent.replace('сумму','суму')})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()})();
