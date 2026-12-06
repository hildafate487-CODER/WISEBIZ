let txs = JSON.parse(localStorage.getItem('wisebiz_txs') || '[]');
function getUsers(){ return JSON.parse(localStorage.getItem('wisebiz_users') || '[]'); }
function fmt(n){ return 'UGX ' + Number(n).toLocaleString(); }
let ADMIN_PIN = localStorage.getItem('wisebiz_admin_pin') || '1234';

function showPage(p){
  document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));
  document.getElementById('page-'+p).classList.add('active');
  if(p!=='login' && p!=='settings') render();
  if(p==='settings') renderUserList();
  window.scrollTo(0,0);
}
function createAcc(){
  let u=document.getElementById('user').value.trim(), p=document.getElementById('pass').value.trim();
  if(!u||!p) return document.getElementById('msg').innerText='Enter username and password';
  let users=getUsers();
  if(users.find(x=>x.u===u)) return document.getElementById('msg').innerText='Username exists, try Login';
  users.push({u,p}); localStorage.setItem('wisebiz_users', JSON.stringify(users));
  document.getElementById('msg').innerText='Account created! Now click Login ✅';
}
function login(){
  let u=document.getElementById('user').value.trim(), p=document.getElementById('pass').value.trim();
  if(getUsers().find(x=>x.u===u && x.p===p)){
    localStorage.setItem('wisebiz_current', u);
    document.getElementById('welcome').innerText = u + ' Business';
    showPage('home');
  } else document.getElementById('msg').innerText='Wrong login. Create an Account first.';
}
function logout(){ localStorage.removeItem('wisebiz_current'); showPage('login'); }
function forgot(){ alert('For prototype: Create a new account with new password'); }

// BACKGROUND
function changeBg(event){
  let file=event.target.files[0]; if(!file) return;
  let r=new FileReader();
  r.onload=function(e){ localStorage.setItem('wisebiz_bg', e.target.result); applyBg(); alert('Background picture saved! ✅'); };
  r.readAsDataURL(file);
}
function resetBg(){
  localStorage.removeItem('wisebiz_bg');
  document.getElementById('page-login').style.backgroundImage=''; applyBg(); alert('Background reset');
}

// ADMIN ONLY LOGO
function unlockAdmin(){
  let pin=document.getElementById('adminPin').value;
  if(pin===ADMIN_PIN){
    document.getElementById('adminLogoArea').style.display='block';
    document.getElementById('adminMsg').innerText='Admin unlocked ✅ Now you can change logo';
    let logo=localStorage.getItem('wisebiz_logo');
    if(logo) document.getElementById('logoPreview').src=logo;
  } else document.getElementById('adminMsg').innerText='Wrong PIN. Default is 1234';
}
function changeLogoAdmin(event){
  let file=event.target.files[0]; if(!file) return;
  let r=new FileReader();
  r.onload=function(e){
    localStorage.setItem('wisebiz_logo', e.target.result);
    document.getElementById('logoPreview').src=e.target.result;
    applyBg(); alert('Logo updated by Admin! ✅ Go to Login to see it.');
  };
  r.readAsDataURL(file);
}
function removeLogo(){
  localStorage.removeItem('wisebiz_logo');
  document.getElementById('logoPreview').src='';
  document.getElementById('logoImg').style.display='none';
  applyBg(); alert('Logo removed, back to WISEBIZ text');
}
function changePinFromInput(){
  let np=document.getElementById('newPin').value.trim();
  if(!np) return alert('Enter new PIN');
  localStorage.setItem('wisebiz_admin_pin', np); ADMIN_PIN=np;
  alert('Admin PIN changed to '+np+' ✅ Remember it!');
}

// BRANDING + USERS
function applyBg(){
  let bg=localStorage.getItem('wisebiz_bg');
  let logo=localStorage.getItem('wisebiz_logo');
  let biz=localStorage.getItem('wisebiz_bizName')||'WISEBIZ Uganda';
  let slogan=localStorage.getItem('wisebiz_slogan')||'Smart Business, A Better Tomorrow.';
  let loginPage=document.getElementById('page-login');
  if(bg) loginPage.style.backgroundImage=`url(${bg})`;
  if(logo){ let img=document.getElementById('logoImg'); img.src=logo; img.style.display='block'; }
  document.getElementById('leftBadge').innerText=biz;
  document.getElementById('leftTitle').innerHTML=biz+'<br>Plan • Track • Grow';
  document.getElementById('leftSlogan').innerText=slogan+' Together for a Smarter Business Community';
  document.getElementById('logoText').innerHTML=biz.split(' ')[0]+'<span>📈</span><small>UGANDA</small>';
  if(document.getElementById('editBizName')) document.getElementById('editBizName').value=biz;
  if(document.getElementById('editSlogan')) document.getElementById('editSlogan').value=slogan;
  renderUserList();
}
function saveSettings(){
  localStorage.setItem('wisebiz_bizName', document.getElementById('editBizName').value);
  localStorage.setItem('wisebiz_slogan', document.getElementById('editSlogan').value);
  localStorage.setItem('wisebiz_color', document.getElementById('editColor').value);
  applyBg(); alert('Branding saved! ✅ Go to Login to see it.');
}
function renderUserList(){
  let el=document.getElementById('userList'); if(!el) return;
  let users=getUsers();
  el.innerHTML=users.length?users.map((u,i)=>`<div class="row"><span>👤 ${u.u} — 🔒 ${u.p}</span><button style="width:auto;padding:6px 10px;background:#e11" onclick="deleteUser(${i})">Delete</button></div>`).join(''):'<small>No users yet</small>';
}
function addUserFromSettings(){
  let u=document.getElementById('newUser').value.trim(), p=document.getElementById('newPass').value.trim();
  if(!u||!p) return alert('Enter username and password');
  let users=getUsers(); let ex=users.find(x=>x.u===u);
  if(ex) ex.p=p; else users.push({u,p});
  localStorage.setItem('wisebiz_users', JSON.stringify(users));
  renderUserList(); alert('User saved! ✅');
}
function deleteUser(i){ let users=getUsers(); users.splice(i,1); localStorage.setItem('wisebiz_users', JSON.stringify(users)); renderUserList(); }

// TRANSACTIONS + CHARTS
function addTx(){
  let type=document.getElementById('type').value, desc=document.getElementById('desc').value||'Transaction', amt=parseInt(document.getElementById('amt').value||0);
  if(!amt) return alert('Enter amount');
  txs.push({type,desc,amt}); localStorage.setItem('wisebiz_txs', JSON.stringify(txs));
  document.getElementById('msg2').innerText='Saved! ✅'; document.getElementById('desc').value=''; document.getElementById('amt').value=''; render();
}
function quickAdd(t){ document.getElementById('type').value=t; window.scrollTo(0,400); }
let c1,c2;
function render(){
  let inc=txs.filter(t=>t.type==='income').reduce((a,b)=>a+b.amt,0);
  let exp=txs.filter(t=>t.type==='expense').reduce((a,b)=>a+b.amt,0);
  let bal=inc-exp+500000;
  document.getElementById('totalBal').innerText=fmt(bal);
  document.getElementById('totalBal2').innerText=fmt(bal);
  document.getElementById('inflow').innerText=fmt(inc);
  document.getElementById('outflow').innerText=fmt(exp);
  document.getElementById('repIn').innerText=fmt(inc);
  document.getElementById('repOut').innerText=fmt(exp);
  document.getElementById('repProfit').innerText=fmt(inc-exp);
  document.getElementById('acc1').innerText=fmt(Math.round(bal*0.6));
  document.getElementById('acc2').innerText=fmt(Math.round(bal*0.25));
  document.getElementById('acc3').innerText=fmt(Math.round(bal*0.15));
  document.getElementById('sProj').innerText=10+inc.length;
  document.getElementById('sClients').innerText=18+Math.floor(inc.length/2);
  document.getElementById('sInv').innerText=fmt(Math.round(inc*0.3));
  document.getElementById('txList').innerHTML=txs.length?txs.slice().reverse().map(t=>`<div class="row"><span>${t.type==='income'?'💰':'💸'} ${t.desc}</span><b class="${t.type==='income'?'green':'red'}">${t.type==='income'?'+':'-'} ${fmt(t.amt)}</b></div>`).join(''):'<small>No transactions yet</small>';
  document.getElementById('salesBody').innerHTML=txs.length?txs.slice().reverse().map(t=>`<div class="row"><span>${t.desc}</span><b>${fmt(t.amt)}</b></div>`).join(''):'<small>No sales yet</small>';
  document.getElementById('feed').innerHTML=txs.length?txs.slice().reverse().slice(0,4).map(t=>`<div class="row"><span>${t.desc}</span><small>${t.type} • ${fmt(t.amt)}</small></div>`).join(''):'<small>No activity yet</small>';
  document.getElementById('insightText').innerText = inc>exp ? `Good! You made ${fmt(inc-exp)} profit. Keep growing.` : `You spent more than you earned. Try to reduce expenses.`;
  if(c1) c1.destroy(); if(c2) c2.destroy();
  c1=new Chart(document.getElementById('cashChart'),{type:'bar',data:{labels:['Income',[STRIPPED]
  c2=new Chart(document.getElementById('revChart'),{type:'bar',data:{labels:['Mon',[STRIPPED]
}
applyBg();
let cur=localStorage.getItem('wisebiz_current');
if(cur) document.getElementById('welcome').innerText=cur+' Business';