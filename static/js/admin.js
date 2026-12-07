/* Admin dashboard */
(function(){
  let users=[];

  async function loadStats(){
    const s=await fetchJSON('/api/admin/stats');
    document.getElementById('adminStats').innerHTML=[
      ['👥',s.total_users,t('admin.totalUsers')],
      ['🌾',s.farmers,t('admin.farmers')],
      ['📍',s.districts,t('admin.districts')],
      ['📢',s.announcements,t('admin.announcements')],
    ].map(([ic,n,l])=>`<div class="col-6 col-md-3"><div class="card stat-card"><div class="card-body text-center">
      <div style="font-size:1.8rem">${ic}</div><div class="fs-4 fw-bold">${n}</div>
      <div class="small text-muted">${l}</div></div></div></div>`).join('');
  }

  async function loadUsers(){
    users=await fetchJSON('/api/admin/users');
    renderUsers();
  }

  function renderUsers(){
    const q=(document.getElementById('userFilter').value||'').toLowerCase();
    const tb=document.getElementById('usersBody');
    tb.innerHTML=users.filter(u=>
      !q || (u.name+' '+u.phone+' '+u.district).toLowerCase().includes(q)
    ).map(u=>`<tr>
      <td>${esc(u.name)}${u.role==='admin'?' <span class="badge bg-warning text-dark">admin</span>':''}</td>
      <td>${esc(u.phone)}</td><td>${esc(u.district)}</td>
      <td>${esc(u.sector||'')}</td><td class="small">${(u.created_at||'').slice(0,10)||'—'}</td>
      <td>${u.role!=='admin'||users.filter(x=>x.role==='admin').length>1?
        `<button class="btn btn-sm btn-outline-danger" onclick="delUser(${u.id})">✕</button>`:''}</td>
    </tr>`).join('');
  }

  window.delUser=async function(id){
    if(!confirm('Delete this user?'))return;
    try{ await fetchJSON('/api/admin/users/'+id,{method:'DELETE'}); loadUsers(); loadStats(); }
    catch(e){alert(e.message);}
  };

  async function loadAnnouncements(){
    const list=await fetchJSON('/api/announcements');
    document.getElementById('annList').innerHTML=
      '<div class="fw-semibold mb-1">'+esc(t('admin.recentAnn'))+'</div>'+
      list.slice(0,5).map(a=>`<div class="mb-2 border-bottom pb-1"><b>${esc(a.title)}</b><br><span class="text-muted">${esc(a.body).slice(0,80)}…</span></div>`).join('');
  }

  document.addEventListener('DOMContentLoaded',async ()=>{
    loadStats(); loadUsers(); loadAnnouncements();
    document.getElementById('userFilter').oninput=renderUsers;
    document.getElementById('annBtn').onclick=async ()=>{
      const title=document.getElementById('annTitle').value.trim();
      const body=document.getElementById('annBody').value.trim();
      if(!title||!body){alert('Title and body required.');return;}
      try{
        await fetchJSON('/api/admin/announcements',{method:'POST',
          headers:{'Content-Type':'application/json'},body:JSON.stringify({title,body})});
        document.getElementById('annTitle').value='';document.getElementById('annBody').value='';
        loadAnnouncements();loadStats();
      }catch(e){alert(e.message);}
    };
    document.getElementById('adminPwBtn').onclick=async ()=>{
      const pw=document.getElementById('adminPw').value;
      if(!pw)return;
      try{
        await fetchJSON('/api/admin/profile',{method:'POST',
          headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pw})});
        alert('Password updated.');document.getElementById('adminPw').value='';
      }catch(e){alert(e.message);}
    };
  });
})();
