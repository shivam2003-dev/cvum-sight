(function(){
  var KEY='llm-training-done',THEME='nca-aiio-theme',root=document.documentElement;
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
  try{var t=localStorage.getItem(THEME);if(t)root.dataset.theme=t;}catch(e){}
  var tb=document.getElementById('theme');
  if(tb)tb.onclick=function(){var dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;root.dataset.theme=dark?'light':'dark';try{localStorage.setItem(THEME,root.dataset.theme);}catch(e){}};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('svg').forEach(function(s){if(s.pauseAnimations)s.pauseAnimations();});
  var rp=document.querySelector('.rp');
  if(rp)addEventListener('scroll',function(){var h=document.documentElement;rp.style.width=(h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});
  var done=load(),total=+(document.body.dataset.total||0);
  function pill(){var p=document.getElementById('pill');if(!p)return;var n=Object.keys(done).length;p.textContent=n+' / '+total+' done';}
  pill();
  var mb=document.getElementById('minibar'),mt=document.getElementById('minitxt');
  if(mb){var n=Object.keys(done).length;mb.style.width=(total?n/total*100:0)+'%';if(mt)mt.textContent=n+' of '+total+' lessons';}
  // on-this-page TOC
  var tn=document.getElementById('tocnav');
  if(tn){var hs=[].slice.call(document.querySelectorAll('main h2')),links=[];
    hs.forEach(function(h,i){if(!h.id)h.id='s'+(i+1);var c=h.cloneNode(true),n=c.querySelector('.n');if(n)n.remove();
      var a=document.createElement('a');a.href='#'+h.id;a.textContent=c.textContent.trim();tn.appendChild(a);links.push(a);});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var id=e.target.id;links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+id);});}});},{rootMargin:'-15% 0px -75% 0px'});
    hs.forEach(function(h){io.observe(h);});}
  // lesson page
  var slug=document.body.dataset.slug,db=document.getElementById('done');
  if(slug&&db){
    var paint=function(){var d=!!done[slug];db.classList.toggle('is',d);db.textContent=d?'✓ Completed (click to undo)':'Mark lesson complete';pill();};
    db.onclick=function(){if(done[slug])delete done[slug];else done[slug]=1;save(done);paint();};paint();
  }
  // flip cards
  document.querySelectorAll('.term').forEach(function(t){t.onclick=function(){t.classList.toggle('flip');};});
  // quiz
  var qs=document.querySelectorAll('.quiz .q'),right=0,answered=0,sc=document.getElementById('score');
  qs.forEach(function(q){
    var ans=+q.dataset.a,opts=q.querySelectorAll('.opt');
    opts.forEach(function(o,i){o.onclick=function(){
      if(q.classList.contains('done'))return;
      q.classList.add('done');answered++;
      opts.forEach(function(x,j){x.disabled=true;if(j===ans)x.classList.add('ok');});
      if(i===ans)right++;else o.classList.add('no');
      if(sc)sc.textContent='Score: '+right+' / '+qs.length+(answered===qs.length?(right===qs.length?' · perfect':' · review the explanations'):'');
    };});
  });
  // index page
  document.querySelectorAll('a.repo-card[data-slug]').forEach(function(c){c.classList.toggle('is-done',!!done[c.dataset.slug]);});
  document.querySelectorAll('.dom[data-dom]').forEach(function(d){
    var cards=d.querySelectorAll('a.repo-card[data-slug]'),k=0;cards.forEach(function(c){if(done[c.dataset.slug])k++;});
    var b=d.querySelector('.dom-bar i');if(b)b.style.width=(cards.length?k/cards.length*100:0)+'%';
    var l=d.querySelector('.dom-p');if(l)l.textContent=k+' of '+cards.length+' lessons done';
  });
  var resume=document.getElementById('resume');
  if(resume){var first=[].slice.call(document.querySelectorAll('a.repo-card[data-slug]')).filter(function(c){return !done[c.dataset.slug];})[0];
    if(first&&Object.keys(done).length){resume.href=first.getAttribute('href');resume.textContent='Continue: '+first.querySelector('h4').textContent+' →';}}
})();
