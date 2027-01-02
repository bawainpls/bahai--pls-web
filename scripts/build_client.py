#!/usr/bin/env python3
"""Mengubah src/prototype.html menjadi public/app.html, app.css, app.js (versi server)."""
import re,os,shutil,sys
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(os.path.join(root,'src/prototype.html')).read()
i=s.index('<style>');j=s.index('</style>');k=s.index('<script>');l=s.rindex('</script>')
css=s[i+7:j];body=s[j+8:k].strip();js=s[k+8:l]
def rep(old,new,n=1):
    global js
    c=js.count(old)
    assert c==n,('jumlah tidak cocok',c,n,old[:90])
    js=js.replace(old,new)
def rx(pat,new,flags=re.M):
    global js
    js,c=re.subn(pat,lambda m:new,js,count=1,flags=flags)
    assert c==1,('regex tidak cocok',pat[:80])
def between(a,b,new):
    global js
    x=js.index(a);y=js.index(b,x)
    js=js[:x]+new+js[y:]

# --- penyimpanan
rx(r"^function loadDB\(\)\{.*$","function loadDB(){return null;}")
rx(r"^function saveDB\(\)\{.*$","function saveDB(){try{if(db&&!PUB)localStorage.setItem('bp-seen',db.seen||'');}catch(e){}SYNC.mark();return true;}")
rx(r"^function ensureToken\(o\)\{.*$","function ensureToken(o){if(!o.token){o.token=genToken();saveDB();}return o.token;}")
rep("const trackUrl=o=>location.href.split('#')[0]+'#lacak-'+ensureToken(o);","const trackUrl=o=>location.origin+'/lacak/'+ensureToken(o);")
rep("const okPhoto=s=>/^data:image\\/jpeg;base64,[A-Za-z0-9+\\/=]+$/.test(s||'');","const okPhoto=s=>/^data:image\\/jpeg;base64,[A-Za-z0-9+\\/=]+$/.test(s||'')||/^\\/api\\/photo\\/[0-9a-f-]{36}(\\?t=[0-9a-f]{32})?$/.test(s||'');")
rep("const h=location.hash.replace('#',''),isT=h.indexOf('lacak-')===0;","const h=PUBT?'testimoni':PUBK?'katalog':PUB?('lacak-'+PUBM[1]):location.hash.replace('#',''),isT=h.indexOf('lacak-')===0;")
rep("const testiUrl=()=>location.href.split('#')[0]+'#testimoni';","const testiUrl=()=>location.origin+'/testimoni';")

# --- foto review: unduh dari server
rep("""    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(!dl){toast('Unduh tidak tersedia di tampilan ini. Buka foto dan simpan manual.');return;}""","""    const dl=await window.claude.use('downloads');""")
rep("""      const b64=ph[i].split(',')[1],bin=atob(b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
      await dl.save({filename:base+'-'+(i+1)+'.jpg',data:new Blob([u],{type:'image/jpeg'})});""","""      const bl=await (await fetch(ph[i],{credentials:'same-origin'})).blob();
      await dl.save({filename:base+'-'+(i+1)+'.jpg',data:bl});""")

# --- review dari customer
rep("""  const o=db.orders.find(x=>x.token&&x.token===ui.token);if(!o)return;
  const errs=[],R=orderRank(o);""","""  const o=db.orders.find(x=>x.token&&x.token===ui.token);if(!o)return;
  if(!PUB){toast('Ini pratinjau. Review hanya bisa dikirim customer lewat linknya.');return;}
  const errs=[],R=orderRank(o);""")
a=js.index("  db.seq.v=(db.seq.v||0)+1;\n  const r={id:'RV-'");b=js.index("renderView();\n}",a)+len("renderView();\n}")
js=js[:a]+"""  if(ui.busy)return;ui.busy=true;const btn=$('#reviewForm button[type=submit]');if(btn)btn.disabled=true;
  fetch('/api/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:ui.token,rating:ui.rv.rating,text,photos:ui.rv.photos})})
    .then(r=>r.json().catch(()=>({error:'Respons server tidak dikenali.'})).then(j=>({r,j})))
    .then(async x=>{
      if(!x.r.ok||x.j.error){showErr([x.j.error||'Review gagal dikirim. Coba lagi.'],'#rvErr');return;}
      try{const t=await apiJson('/api/track/'+ui.token);if(t.r.ok&&t.j.track)db=norm(BM.fromTracking(t.j.track,ui.token));}catch(e){}
      ui.rv={rating:0,text:'',photos:[]};toast(x.j.photosFailed?'Review terkirim, sebagian foto gagal diunggah.':'Terima kasih atas reviewmu');renderView();})
    .catch(()=>showErr(['Koneksi bermasalah. Coba lagi.'],'#rvErr'))
    .finally(()=>{ui.busy=false;if(btn)btn.disabled=false;});
}"""+js[b:]

# --- akun, pengguna, data
a=js.index("'<div class=\"box\"><div class=\"h3\">Mode prototipe: lihat sebagai</div>");b=js.index("</p></div>'+",a)+len("</p></div>'+")
js=js[:a]+"'<div class=\"box\"><div class=\"h3\">Akun</div><p class=\"muted\" style=\"margin-bottom:8px\">Masuk sebagai '+esc(u.email)+'</p><button type=\"button\" class=\"btn btn-ghost sm\" data-act=\"logout\">Keluar</button></div>'+"+js[b:]
a=js.index('<div class="box"><div class="h3">Data</div><p class="muted" style="margin-bottom:10px">Data prototipe ini');b=js.index('<div id="impErr" class="err" role="alert" hidden style="margin-top:10px"></div></div>',a)+len('<div id="impErr" class="err" role="alert" hidden style="margin-top:10px"></div></div>')
js=js[:a]+'<div class="box"><div class="h3">Data</div><p class="muted" style="margin-bottom:10px">Data tersimpan di server dan bisa dibuka dari perangkat mana pun setelah login.</p><div class="h3" style="margin-top:14px">Cadangan</div><p class="muted" style="margin-bottom:10px">Ekspor semua data ke satu file JSON sebagai arsip pribadi. File berisi data customer, simpan dengan aman.</p><div class="qa"><button type="button" class="btn btn-ghost sm" data-act="export-data">Ekspor data</button></div></div>'+js[b:]
rep("    case 'export-data':exportData();break;","    case 'export-data':exportData();break;\n    case 'logout':fetch('/api/logout',{method:'POST'}).finally(()=>{location.href='/login';});break;")
rep("""ui.aTab==='users'?'<button class="btn btn-primary" data-act="add-user">'+ic('plus',16)+' Tambah pengguna</button>':''""","''")
a=js.index('<p class="hint" style="margin-bottom:12px">Prototipe ini belum punya login');b=js.index('</p>',a)+4
js=js[:a]+'<p class="hint" style="margin-bottom:12px">Akun baru dibuat di Supabase (Authentication, Users), lalu diaktifkan dan diberi peran di sini. Hak akses dijalankan oleh database, bukan hanya disembunyikan di tampilan.</p>'+js[b:]
rep('for="pr-email">Email<input id="pr-email" type="email"','for="pr-email">Email<input id="pr-email" readonly type="email"')
rep('for="uf-email">Email<input id="uf-email" type="email"','for="uf-email">Email<input id="uf-email" readonly type="email"')
rep('data-s="local">Tersimpan di browser ini','data-s="sync">Memuat...')

# --- sembunyikan uang bagi peran tanpa izin pembayaran
rep("const payPill=st=>pill(PAYST[st][0],PAYST[st][1]);","const payPill=st=>st==='hidden'?'':pill(PAYST[st][0],PAYST[st][1]);\nfunction HPAY(){return !PUB&&!can('payments',1);}")
rep("  return Object.assign({},t,{paid,due,st});","  if(HPAY())return Object.assign({},t,{paid:0,due:0,st:'hidden',hide:true});\n  return Object.assign({},t,{paid,due,st});")
rep("function balanceHtml(inf,cls){","function balanceHtml(inf,cls){\n  if(inf.hide)return '';")
rep("""<th class="r">Sisa</th><th>Pembayaran</th><th>Pembelian</th>""","""'+(HPAY()?'':'<th class="r">Sisa</th><th>Pembayaran</th>')+'<th>Pembelian</th>""")
rep("""<td data-label="Sisa" class="r num">'+(!o.cancelled&&inf.due>0?fmtRp(inf.due):'—')+'</td><td data-label="Pembayaran">'+payPill(inf.st)+'</td>""","""'+(inf.hide?'':'<td data-label="Sisa" class="r num">'+(!o.cancelled&&inf.due>0?fmtRp(inf.due):'—')+'</td><td data-label="Pembayaran">'+payPill(inf.st)+'</td>')+'""")
rep("""<div class="h3">Pembayaran</div>'+(pays.length?""","""<div class="h3">Pembayaran</div>'+(HPAY()?'<p class="muted">Tidak tersedia untuk peranmu.</p>':pays.length?""")
rep("""</div><div><span class="muted">Sudah dibayar</span><span>'+fmtRp(inf.paid)+'</span></div><div class="due"><span>Sisa tagihan</span><span>'+fmtRp(Math.max(inf.due,0))+'</span></div></div></div>'+""","""</div>'+(inf.hide?'':'<div><span class="muted">Sudah dibayar</span><span>'+fmtRp(inf.paid)+'</span></div><div class="due"><span>Sisa tagihan</span><span>'+fmtRp(Math.max(inf.due,0))+'</span></div>')+'</div></div>'+""")
rep("if(s==='unpaid')pay.unpaid++;else if(s==='partial')pay.partial++;else pay.paid++;","if(s==='unpaid')pay.unpaid++;else if(s==='partial')pay.partial++;else if(s!=='hidden')pay.paid++;")
rep("    ['check','Diterima di China (pcs)',q('received'),'received']\n  ];","    ['check','Diterima di China (pcs)',q('received'),'received']\n  ].filter(c=>!(HPAY()&&(c[3]==='payments'||c[3]==='due')));")
rep("""taskPanel('Tagihan belum lunas',dueOrders.length,dueRows,'due')+""","""(HPAY()?'':taskPanel('Tagihan belum lunas',dueOrders.length,dueRows,'due'))+""")
rep("""Status pembayaran</h2>'+stack([{l:'Lunas',n:pay.paid,c:'#9BBFA6'},{l:'Sebagian / DP',n:pay.partial,c:'#B99582'},{l:'Belum bayar',n:pay.unpaid,c:'#EBC8CF'}])+'""","""Status pembayaran</h2>'+(HPAY()?'<p class="muted">Tidak tersedia untuk peranmu.</p>':stack([{l:'Lunas',n:pay.paid,c:'#9BBFA6'},{l:'Sebagian / DP',n:pay.partial,c:'#B99582'},{l:'Belum bayar',n:pay.unpaid,c:'#EBC8CF'}]))+'""")

rx(r"^const custTrackUrl=.*$","const custTrackUrl=c=>location.origin+'/lacak/'+c.token;")
js=re.sub(r'<div class="err" style="background:var\(--warn-bg\);color:var\(--warn\)">Di prototipe, link ini[^<]*</div>','',js)
rep("try{const t=await apiJson('/api/track/'+ui.token);if(t.r.ok&&t.j.track)db=norm(BM.fromTracking(t.j.track,ui.token));}catch(e){}","try{const d2=await loadPub(PUBM[1]);if(d2)db=norm(d2);}catch(e){}")
rep("function catPush(a){}\n","")
rep("const catUrl=()=>location.origin+location.pathname.replace(/[^\\/]*$/,'')+'#katalog';","const catUrl=()=>location.origin+'/katalog';")
between("function catSubmit(p){","function modalCatSend(m){","""async function catSubmit(p){
  try{const x=await apiJson('/api/katalog-pesan',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:p.name,wa:p.wa,address:p.address,note:p.note,items:p.items})});
    if(!x.r.ok)return{ok:false,error:x.j.error||'Pesanan belum terkirim. Coba lagi.'};return{ok:true};}
  catch(e){return{ok:false,error:'Koneksi bermasalah. Coba lagi.'};}
}
""")
# --- sinkronisasi ke server (mengganti cloud sync prototipe)
between("/* ---------- cloud sync (capability db) ---------- */","/* ---------- init ---------- */","""/* ---------- koneksi ke server ---------- */
const BM=window.BMap;
const PUBM=/^\\/lacak\\/([0-9a-f]{32})\\/?$/.exec(location.pathname);
const PUBT=/^\\/testimoni\\/?$/.test(location.pathname);
const PUBK=/^\\/katalog\\/?$/.test(location.pathname);
const PUB=!!PUBM||PUBT||PUBK;
let CATQ=Promise.resolve();
const CATERR={
load:'Katalog belum bisa dimuat dari server, jadi daftar di bawah kosong dan produk baru tidak akan tersimpan. Buka Supabase > SQL Editor, jalankan file 13-katalog-lengkap.sql, lalu muat ulang halaman ini. Produk yang sudah kamu unggah sebelumnya biasanya masih tersimpan di database dan akan muncul lagi.',
save:'Perubahan katalog terakhir gagal disimpan ke server dan dibatalkan. Buka Supabase > SQL Editor, jalankan file 13-katalog-lengkap.sql (atau 00-cek-status.sql untuk melihat SQL mana yang belum), lalu coba lagi.',
sql12:'SQL 12 belum dijalankan di Supabase, jadi kategori bertingkat belum aktif dan kategori baru belum bisa disimpan. Jalankan file 13-katalog-lengkap.sql di Supabase > SQL Editor. Produk yang sudah ada tetap tampil.',
sql13:'SQL 13 belum dijalankan di Supabase. Produk dan kategori dasar tetap tampil, tetapi variasi produk, foto variasi, dan label Trend, Promo, Recommended belum bisa disimpan. Jalankan file 13-katalog-lengkap.sql di Supabase > SQL Editor, lalu muat ulang halaman ini.'};
const catWarn=w=>w==='sql13'?CATERR.sql13:w==='sql12'?CATERR.sql12:'';
async function reloadCatalog(){try{const x=await apiJson('/api/katalog-admin');if(x.r.ok&&x.j.catalog){db.catalog=x.j.catalog;if(x.j.requests)db.catReq=x.j.requests;if(x.j.warn)ui.catErr=catWarn(x.j.warn);if(ui.page==='catalog')renderView();}}catch(e){}}
const catDet=x=>x&&x.j&&x.j.detail?' Detail teknis: '+x.j.detail:'';
function catFail(x){if(x&&x.r.status===409&&x.j.error){ui.catErr=x.j.error;ui.catErrKind='';}else{ui.catErr=CATERR.save+catDet(x);ui.catErrKind='save';}}
function catOk(){if(ui.catErrKind==='save'){ui.catErr='';ui.catErrKind='';}}
const catPost=b=>apiJson('/api/katalog-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
function catPush(a){
  if(PUB)return;
  if(a.a==='items-save'){
    const mp=x=>({id:x.id,folderId:x.folderId||'',name:x.name,variant:x.variant||'',desc:x.desc||'',price:x.price,stock:!!x.stock,active:!!x.active,link:x.link||''});
    for(let k=0;k<a.items.length;k+=100){const chunk=a.items.slice(k,k+100).map(mp);
      CATQ=CATQ.then(()=>catPost({a:'items-save',items:chunk})).then(x=>{
        if(!x.r.ok){catFail(x);toast('Produk belum tersimpan: '+(x.j.error||'coba lagi'));return reloadCatalog();}
        catOk();
      }).catch(()=>{toast('Koneksi bermasalah. Produk belum tersimpan.');});}
    return;
  }
  if(a.a==='items-flag'){
    CATQ=CATQ.then(()=>catPost({a:'items-flag',ids:a.ids,key:a.key,value:!!a.value})).then(x=>{
      if(!x.r.ok){catFail(x);toast('Label belum tersimpan: '+(x.j.error||'coba lagi'));return reloadCatalog();}
      catOk();
    }).catch(()=>{toast('Koneksi bermasalah. Label belum tersimpan.');});
    return;
  }
  const it=a.item,body={a:a.a};
  if(a.a==='item-save'){body.item={id:it.id,folderId:it.folderId||'',name:it.name,variant:it.variant||'',desc:it.desc||'',price:it.price,stock:!!it.stock,active:!!it.active,link:it.link||'',promo:!!it.promo,trend:!!it.trend,rec:!!it.rec,vlabel:it.vlabel||'',vars:(it.vars||[]).map(v=>({id:v.id,name:v.name,price:v.price==null?null:v.price,stock:!!v.stock}))};if(a.photo)body.photo=a.photo;if(a.photoDel)body.photoDel=true;}
  else if(a.a==='folder-save'){body.folder=a.folder;body.pos=a.pos;}
  else if(a.a==='req-status'){body.id=a.id;body.status=a.status;body.orderId=a.orderId||'';}
  else body.id=a.id;
  CATQ=CATQ.then(()=>catPost(body)).then(async x=>{
    if(!x.r.ok){catFail(x);toast('Katalog belum tersimpan: '+(x.j.error||'coba lagi'));return reloadCatalog();}
    catOk();
    if(a.a==='item-save'&&a.photo&&it){it.photo='';it.pv=x.j.pv||Date.now();if(ui.page==='catalog')refreshList();}
    if(a.a==='item-save'&&it){
      /* foto variasi dikirim satu per satu setelah produknya tersimpan */
      const jobs=Object.keys(a.vphotos||{}).map(id=>({id,photo:a.vphotos[id]})).concat((a.vphotoDel||[]).map(id=>({id,del:true})));
      for(const j of jobs){
        const v=(it.vars||[]).find(y=>y.id===j.id);if(!v)continue;
        const r=await catPost(j.del?{a:'var-photo',itemId:it.id,varId:j.id,del:true}:{a:'var-photo',itemId:it.id,varId:j.id,photo:j.photo});
        if(!r.r.ok){catFail(r);toast('Foto variasi "'+v.name+'" belum tersimpan: '+(r.j.error||'coba lagi'));continue;}
        v.photo='';v.pv=r.j.pv||0;
      }
      if(jobs.length&&ui.page==='catalog')refreshList();
    }
  }).catch(()=>{toast('Koneksi bermasalah. Katalog belum tersimpan.');});
}
const genToken=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a).map(x=>x.toString(16).padStart(2,'0')).join('');};
const SYNC={last:null,busy:false,dirty:false,timer:null,status:'sync',fails:0};
function cloudMark(){const el=document.getElementById('cloudState');if(!el)return;const T={ok:'Tersimpan di server',sync:'Menyimpan...',err:'Gagal menyimpan, dicoba lagi'};el.textContent=T[SYNC.status]||T.ok;el.dataset.s=SYNC.status;}
function cloudSet(s){SYNC.status=s;cloudMark();}
async function apiJson(url,opt){
  const r=await fetch(url,Object.assign({cache:'no-store',credentials:'same-origin'},opt||{}));
  if(r.status===401&&!PUB){location.href='/login';throw new Error('login');}
  let j={};try{j=await r.json();}catch(e){}
  return{r,j};
}
async function loadPub(tok){const x=await apiJson('/api/track/'+tok);if(!x.r.ok)return null;if(x.j.track)return BM.fromTracking(x.j.track,tok);if(x.j.multi)return BM.fromTrackingMulti(x.j.multi,tok);return null;}
async function loadState(){
  const x=await apiJson('/api/state');
  if(!x.r.ok){const e=new Error(x.j.error||'Gagal memuat data');e.status=x.r.status;throw e;}
  const d=norm(BM.fromRows(x.j.rows));
  d.catalog={folders:[],items:[]};d.catReq=[];
  try{const c=await apiJson('/api/katalog-admin');if(c.r.ok&&c.j.catalog){d.catalog=c.j.catalog;d.catReq=c.j.requests||[];ui.catErr=catWarn(c.j.warn);}else if(c.r.status!==403){ui.catErr=CATERR.load+catDet(c);}}catch(e){ui.catErr=CATERR.load;}
  try{d.seen=localStorage.getItem('bp-seen')||'';}catch(e){d.seen='';}
  return d;
}
SYNC.mark=function(){if(PUB||!SYNC.last)return;SYNC.dirty=true;clearTimeout(SYNC.timer);cloudSet('sync');SYNC.timer=setTimeout(SYNC.push,500);};
SYNC.push=async function(){
  if(PUB||SYNC.busy||!SYNC.dirty||!SYNC.last)return;
  SYNC.busy=true;SYNC.dirty=false;
  try{
    db.orders.forEach(o=>{if(!o.token)o.token=genToken();});
    const next=BM.toRows(db),ops=BM.diff(SYNC.last,next);
    if(ops.length){
      const x=await apiJson('/api/sync',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ops})});
      if(!x.r.ok){const e=new Error(x.j.error||'Gagal menyimpan');e.server=true;throw e;}
    }
    SYNC.last=next;SYNC.fails=0;cloudSet('ok');
  }catch(e){
    if(e.message==='login')return;
    if(e.server){
      SYNC.dirty=false;
      try{db=await loadState();SYNC.last=BM.toRows(db);buildShell();ui.modal=null;route();}catch(x){}
      cloudSet('ok');toast('Perubahan ditolak server: '+e.message);
    }else{SYNC.fails++;SYNC.dirty=true;cloudSet('err');clearTimeout(SYNC.timer);SYNC.timer=setTimeout(SYNC.push,Math.min(30000,2000*SYNC.fails));}
  }finally{
    SYNC.busy=false;
    if(SYNC.dirty&&SYNC.status!=='err'){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(SYNC.push,300);}
  }
};
async function autoRefresh(){
  if(PUB||document.visibilityState!=='visible'||SYNC.busy||SYNC.dirty||ui.modal||draft)return;
  const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
  try{
    const d=await loadState();
    if(SYNC.busy||SYNC.dirty||ui.modal)return;
    if(JSON.stringify(d.catReq)!==JSON.stringify(db.catReq)){db.catReq=d.catReq;navBadge();if(ui.page==='catalog')renderView();}
    const rows=BM.toRows(d);
    if(JSON.stringify(rows)===JSON.stringify(SYNC.last))return;
    db=d;SYNC.last=rows;buildShell();cloudMark();renderView();
  }catch(e){}
}
/* unduhan file di browser biasa */
if(!window.claude)window.claude={use:async n=>n==='downloads'?{save:async o=>{const u=URL.createObjectURL(o.data instanceof Blob?o.data:new Blob([o.data]));const a=document.createElement('a');a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);}}:null};

""")
between("/* ---------- init ---------- */","\n})();\n","""/* ---------- init ---------- */
(async function boot(){
  const bootEl=document.getElementById('boot');
  try{
    if(PUBK){
      document.title='Katalog @bawainpls';
      let d=null;
      try{const x=await apiJson('/api/katalog');if(x.r.ok&&x.j.catalog){d=Object.assign(BM.fromRows({}),{pub:true,catalog:x.j.catalog});d.settings=Object.assign({},d.settings,{waOrder:x.j.wa||''});}else ui.pubErr=true;}catch(e){ui.pubErr=true;}
      db=norm(d||Object.assign(BM.fromRows({}),{pub:true,catalog:{folders:[],items:[]}}));
    }else if(PUBT){
      document.title='Testimoni customer · bawain_pls';
      let d=null;
      try{const x=await apiJson('/api/testimoni');if(x.r.ok&&x.j.reviews)d=BM.fromTestimoni(x.j);}catch(e){}
      db=norm(d||Object.assign(BM.fromRows({}),{pub:true}));
    }else if(PUB){
      document.title='Pelacakan pesanan · bawain_pls';
      let d=null;
      try{const x=await apiJson('/api/track/'+PUBM[1]);if(x.r.ok&&x.j.track)d=BM.fromTracking(x.j.track,PUBM[1]);}catch(e){}
      db=norm(d||Object.assign(BM.fromRows({}),{pub:true}));
    }else{db=await loadState();SYNC.last=BM.toRows(db);}
  }catch(e){
    if(e&&e.message==='login')return;
    if(bootEl)bootEl.innerHTML='<div class="boot-in"><b>Data belum bisa dimuat</b><p>'+esc((e&&e.message)||'Coba muat ulang halaman.')+'</p><p><button class="btn btn-primary" onclick="location.reload()">Muat ulang</button> <button class="btn btn-ghost" id="bootOut">Keluar</button></p></div>';
    const bo=document.getElementById('bootOut');if(bo)bo.onclick=()=>{fetch('/api/logout',{method:'POST'}).finally(()=>{location.href='/login';});};
    return;
  }
  if(bootEl)bootEl.remove();
  if(!PUB){buildShell();cloudMark();}
  (function autoRail(){const a=document.getElementById('app'),w=window.innerWidth;if(a&&w>=961&&w<=1180)a.classList.add('collapsed');})();
  route();
  if(!PUB){
    cloudSet('ok');
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoRefresh();});
    setInterval(autoRefresh,45000);
  }
})();""")
rep("try{const x=await apiJson('/api/track/'+PUBM[1]);if(x.r.ok&&x.j.track)d=BM.fromTracking(x.j.track,PUBM[1]);}catch(e){}","try{d=await loadPub(PUBM[1]);}catch(e){}")
rep("'use strict';","'use strict';",1) if js.count("'use strict';")==1 else None

# --- keluaran
reset=":root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}\n#boot{display:flex;align-items:center;justify-content:center;min-height:60vh;padding:24px;text-align:center;color:#795C50;font-family:'Plus Jakarta Sans',system-ui,sans-serif}.boot-in{max-width:360px}\n"
pub=os.path.join(root,'public');os.makedirs(pub,exist_ok=True)
open(os.path.join(pub,'app.css'),'w').write(reset+css)
open(os.path.join(pub,'app.js'),'w').write(js)
fonts='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">'
html='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#FFF9F5"><title>bawain_pls</title>'+fonts+'<link rel="stylesheet" href="/app.css"></head><body>\n<div id="boot">Memuat...</div>\n'+body+'\n<script src="/map.js"></script><script src="/app.js"></script></body></html>\n'
open(os.path.join(pub,'app.html'),'w').write(html)
shutil.copy(os.path.join(root,'lib/map.cjs'),os.path.join(pub,'map.js'))
print('ok',len(js),'byte js')
