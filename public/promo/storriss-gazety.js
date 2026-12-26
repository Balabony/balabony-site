;(function(){
  var N={'08270':['zhyttia','#12913f'],'06694':['zhyttievi-istorii','#d6006f'],'49690':['zhyttia-istorii','#0d7332'],'99715':['duzhe-smachno','#c8141a']};
  function run(){
    var done=0;
    [].forEach.call(document.querySelectorAll('li'),function(li){
      var q=li.querySelector('a[href*="peredplata.ukrposhta.ua"]');
      if(!q||!q.querySelector('img')||li.querySelector('.gn'))return;
      var t=li.textContent.replace(/\s+/g,' ');
      var m=t.match(/«([^»]+)»[^0-9]*(\d{5})/);
      if(!m||!N[m[2]])return;
      var price=(t.match(/(\d+)\s*грн\s*\/\s*міс/)||[])[1];
      var n=N[m[2]],kind=m[2]==='99715'?'щомісячна':'щотижнева';
      var box=document.createElement('div');box.className='gn';
      box.innerHTML='<img class="gn-l" alt="" src="/storage/peredplata-2027/logo-gazeta-'+n[0]+'.png">'+
        '<div class="gn-t"><span class="gn-k">'+kind+' газета</span><strong class="gn-n"></strong>'+
        '<span class="gn-b"><span class="gn-i">Індекс <b>'+m[2]+'</b></span>'+(price?'<span class="gn-p"><b>'+price+' грн</b> / місяць</span>':'')+'</span></div>';
      box.querySelector('.gn-n').textContent='«'+m[1]+'»';
      q.classList.add('gn-q');
      [].slice.call(q.childNodes).forEach(function(x){if(x.nodeName!=='IMG')q.removeChild(x)});
      var g=document.createElement('span');g.className='gn-go';g.textContent='Передплатити';q.appendChild(g);
      li.textContent='';box.appendChild(q);li.appendChild(box);
      li.className+=' gn-li';li.style.cssText='--gc:'+n[1];done++;
    });
    if(done&&!document.getElementById('gn-css')){
      var s=document.createElement('style');s.id='gn-css';
      s.textContent='li.gn-li{list-style:none!important;display:block!important;margin:0 0 14px!important;padding:16px 18px!important;background:#fff!important;border:1px solid #e8e8e8!important;border-left:7px solid var(--gc)!important;border-radius:12px!important;box-shadow:0 4px 14px rgba(0,0,0,.06)}li.gn-li:before,li.gn-li:after{display:none!important}'+
      '.gn{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.gn .gn-l{width:150px!important;height:auto!important;margin:0!important;border-radius:4px}.gn-t{flex:1 1 210px;display:flex;flex-direction:column;gap:6px}'+
      '.gn-k{font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:#777;font-weight:600}.gn-n{font-family:Lora,Georgia,serif;font-size:24px;line-height:1.2;font-weight:700;color:var(--gc)}'+
      '.gn-b{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.gn-i{background:var(--gc);color:#fff;border-radius:20px;padding:4px 14px;font-size:14px}.gn-i b{font-size:19px;letter-spacing:.06em;color:#fff}.gn-p{font-size:15px;color:#222}.gn-p b{font-size:20px;color:var(--gc)}'+
      '.gn a.gn-q{display:flex!important;flex-direction:column;align-items:center;gap:5px;margin:0!important;padding:0!important;text-decoration:none!important;border:0!important}.gn a.gn-q img{width:92px!important;height:92px!important;margin:0!important}.gn-go{font-size:13px;font-weight:700;color:var(--gc)}';
      document.head.appendChild(s);
    }
  }
  if(document.readyState==='complete')run();else window.addEventListener('load',run);
})();
