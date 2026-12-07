/* Knowledge centre */
(function(){
  let articles=[], lang=()=>localStorage.getItem('agr_lang')||'en';

  async function init(){
    const d=await fetchJSON('/api/knowledge');
    articles=d.articles||[];
    render();
    document.addEventListener('langchange',render);
  }

  function title(a){ return lang()==='rw'&&a.title_rw?a.title_rw:a.title; }
  function summary(a){ return lang()==='rw'&&a.summary_rw?a.summary_rw:a.summary; }

  function render(){
    const grid=document.getElementById('knowGrid');
    grid.innerHTML=articles.map((a,i)=>`
      <div class="col-md-6 col-lg-4">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex align-items-center gap-2 mb-2">
              <span style="font-size:1.6rem">${a.icon||'📄'}</span>
              <span class="badge bg-success-subtle text-success">${esc(a.category)}</span>
            </div>
            <h6 class="fw-bold">${esc(title(a))}</h6>
            <p class="small text-muted">${esc(summary(a))}</p>
            <button class="btn btn-sm btn-outline-success" onclick="toggleArticle(${i})">${esc(t('know.read'))}</button>
            <div id="art-${i}" class="d-none mt-3">
              <ul class="small">${(a.body||[]).map(b=>`<li class="mb-1">${esc(b)}</li>`).join('')}</ul>
              ${(a.tips||[]).length?`<div class="alert alert-light small mb-0"><b>${esc(t('know.tips'))}:</b><ul class="mb-0">${a.tips.map(tip=>`<li>${esc(tip)}</li>`).join('')}</ul></div>`:''}
            </div>
          </div>
        </div>
      </div>`).join('');
  }

  window.toggleArticle=function(i){
    const el=document.getElementById('art-'+i);
    el.classList.toggle('d-none');
  };

  document.addEventListener('DOMContentLoaded',init);
})();
