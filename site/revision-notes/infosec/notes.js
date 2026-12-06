(function(){
  var KEY='infosec-notes-done',THEME='nca-aiio-theme',root=document.documentElement;
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  try{var t=localStorage.getItem(THEME);if(t)root.dataset.theme=t;}catch(e){}
  var tb=document.getElementById('theme');
  if(tb)tb.onclick=function(){var dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;root.dataset.theme=dark?'light':'dark';try{localStorage.setItem(THEME,root.dataset.theme);}catch(e){}};
  var rp=document.querySelector('.rp');
  if(rp)addEventListener('scroll',function(){var h=document.documentElement;rp.style.width=(h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});
  var done=load(),total=+(document.body.dataset.total||0);
  function paint(){
    var n=Object.keys(done).length,p=document.getElementById('pill');if(p)p.textContent=n+' / '+total+' revised';
    document.querySelectorAll('.comp[data-c]').forEach(function(c){var d=!!done[c.dataset.c];c.classList.toggle('is-done',d);var b=c.querySelector('.rev-btn');if(b)b.textContent=d?'✓ Revised':'Mark as revised';});
    document.querySelectorAll('.toc a.c[data-c]').forEach(function(a){a.classList.toggle('is-done',!!done[a.dataset.c]);});
    document.querySelectorAll('.lvl-card[data-codes]').forEach(function(card){var cs=card.dataset.codes.split(','),k=cs.filter(function(c){return done[c];}).length;card.querySelector('.meter i').style.width=(k/cs.length*100)+'%';card.querySelector('.lp').textContent=k+' of '+cs.length+' revised';});
  }
  document.querySelectorAll('.rev-btn').forEach(function(b){b.onclick=function(){var c=b.closest('.comp').dataset.c;if(done[c])delete done[c];else done[c]=1;save(done);paint();};});
  paint();
  var f=document.getElementById('filter');
  if(f)f.oninput=function(){var v=f.value.toLowerCase().trim();document.querySelectorAll('.comp[data-c]').forEach(function(c){var hit=!v||c.textContent.toLowerCase().indexOf(v)>-1;c.style.display=hit?'':'none';var a=document.querySelector('.toc a.c[data-c="'+c.dataset.c+'"]');if(a)a.style.display=hit?'':'none';});};
  var links=[].slice.call(document.querySelectorAll('.toc a.c'));
  if(links.length){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id);});});},{rootMargin:'-15% 0px -75% 0px'});document.querySelectorAll('.comp').forEach(function(c){io.observe(c);});}
})();
