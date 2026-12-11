(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* entrance: parts of each section rise in sequence */
  var rv = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{threshold:.12, rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ io.observe(el); });
  } else { rv.forEach(function(el){ el.classList.add('in'); }); }

  /* hero: a working piece of a custom system (orders synced to the ERP) */
  var chips = document.querySelectorAll('.app .chip');
  var btn = document.querySelector('.sync');
  var note = document.querySelector('.app-foot small');
  var timers = [];
  function clear(){ timers.forEach(clearTimeout); timers = []; }
  function setChip(c, ok){
    c.classList.toggle('ok', ok);
    c.textContent = ok ? 'Sincronizado' : 'Pendente';
  }
  function reset(){ chips.forEach(function(c){ setChip(c,false); }); }
  function run(){
    clear(); reset();
    if(btn){ btn.classList.add('run'); }
    if(note){ note.textContent = 'Enviando ao ERP…'; }
    chips.forEach(function(c,i){
      timers.push(setTimeout(function(){ setChip(c,true); }, 700 + i*650));
    });
    timers.push(setTimeout(function(){
      if(btn){ btn.classList.remove('run'); }
      if(note){ note.textContent = 'Tudo conectado'; }
    }, 700 + chips.length*650));
  }
  if(chips.length){
    if(reduce){ chips.forEach(function(c){ setChip(c,true); }); if(note){ note.textContent='Tudo conectado'; } }
    else {
      reset();
      setTimeout(run, 900);
      setInterval(run, 9000);
    }
    if(btn){ btn.addEventListener('click', function(){ if(!reduce) run(); }); }
  }

  /* diagnostic picker: works without script through :checked rules; script keeps the highlight in sync */
  var radios = document.querySelectorAll('.pick input[type=radio]');
  function sync(){
    radios.forEach(function(r){
      var lab = document.querySelector('label[for="' + r.id + '"]');
      var res = document.getElementById('res-' + r.id);
      if(lab) lab.classList.toggle('on', r.checked);
      if(res) res.classList.toggle('show', r.checked);
    });
  }
  radios.forEach(function(r){ r.addEventListener('change', sync); });
  if(radios.length) sync();

  /* contact page: sends through WhatsApp or e-mail (static site, no server) */
  var form = document.getElementById('lead');
  var WA = 'https://wa.me/557931422500', MAIL = 'atendimento@alltc-br.com';
  function msgText(){
    var f = form.elements;
    return 'Olá! Vim pelo site da Alltech.\n\nNome: ' + f.nome.value.trim() +
      '\nEmpresa: ' + f.empresa.value.trim() +
      '\nE-mail: ' + f.email.value.trim() +
      '\nTelefone: +55 ' + f.tel.value.trim() +
      '\n\n' + f.msg.value.trim();
  }
  if(form){
    var pre = new URLSearchParams(location.search).get('msg');
    if(pre) form.elements.msg.value = pre;
    var tel = form.elements.tel;
    tel.addEventListener('input', function(){
      var d = tel.value.replace(/\D/g,'').slice(0,11), cut = d.length > 10 ? 7 : 6, o = '';
      if(d.length) o = '(' + d.slice(0,2);
      if(d.length > 2) o += ') ' + d.slice(2, cut);
      if(d.length > cut) o += '-' + d.slice(cut);
      tel.value = o;
    });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var url = WA + '?text=' + encodeURIComponent(msgText());
      window.open(url, '_blank', 'noopener');
      var again = document.getElementById('lead-again'); if(again) again.href = url;
      document.querySelector('.m-form').hidden = true;
      var ok = document.querySelector('.m-ok'); ok.hidden = false; ok.scrollIntoView({behavior:'smooth', block:'center'});
      form.reset();
    });
    document.getElementById('lead-mail').addEventListener('click', function(){
      if(!form.reportValidity()) return;
      var sub = 'Contato pelo site — ' + form.elements.empresa.value.trim();
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(msgText());
    });
  }

  var y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();
})();
