/**
 * POLLO SABROSON – script.js
 * Sin tour guiado. Imágenes leídas desde index.html (data-src-id).
 * localStorage para persistencia. Contraseñas hasheadas.
 */
'use strict';

/* ── UTILIDADES ── */
function h(str){
  let v=0;
  for(let i=0;i<str.length;i++){v=Math.imul(31,v)+str.charCodeAt(i)|0}
  return 'p'+Math.abs(v).toString(16).padStart(10,'0');
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function lsg(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function lss(k,v){localStorage.setItem(k,JSON.stringify(v))}
function $$(s){return document.querySelector(s)}
function err(id,msg){const e=document.getElementById(id);if(e)e.textContent=msg}
function clerr(id){err(id,'')}
function msgForm(id,msg,ok=true){
  const e=document.getElementById(id);if(!e)return;
  e.textContent=msg;e.className='msg-form '+(msg?(ok?'ok':'err-t'):'');
}
function toast(msg,tipo=''){
  const t=$$('#toast');
  t.textContent=msg;t.className='toast '+(tipo?tipo:'');
  t.classList.remove('oculto');
  clearTimeout(toast._t);
  toast._t=setTimeout(()=>t.classList.add('oculto'),3000);
}
function emailOk(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
function passOk(p){return/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(p)}
function ocultar(id){document.getElementById(id).classList.add('oculto')}
function mostrar(id){document.getElementById(id).classList.remove('oculto')}
function hide(id){const e=document.getElementById(id);if(e)e.style.display='none'}
function show(id,d='block'){const e=document.getElementById(id);if(e)e.style.display=d}

/* ── ESTADO GLOBAL ── */
const S={
  carrito: lsg('ps2_cart')||[],
  sesionCliente: lsg('ps2_ses')||null,
  adminActivo: lsg('ps2_adm')||false,
  clientes: lsg('ps2_cls')||[],
  pedidos: lsg('ps2_peds')||[],
  cfg: lsg('ps2_cfg')||{
    adminUser:'admin',
    adminPassH:h('Admin123'),
    nombre:'POLLO SABROSON',
    slogan:'Crujiente por fuera · Jugoso por dentro',
    wa:'https://wa.me/59178901234',
    fb:'https://facebook.com/',
    ig:'https://instagram.com/',
    mail:'contacto@pollosabroson.com',
    dir:'Warnes, Santa Cruz – Bolivia',
    mapUrl:'',mapLink:'https://maps.google.com',
    pagoQR:'',pagoTitular:'',pagoInstr:'',
  }
};
function guardar(){
  lss('ps2_cart',S.carrito);lss('ps2_ses',S.sesionCliente);
  lss('ps2_adm',S.adminActivo);lss('ps2_cls',S.clientes);
  lss('ps2_peds',S.pedidos);lss('ps2_cfg',S.cfg);
}

/* ── IMÁGENES DESDE HTML ──
   Lee los <img id="img-XXX"> definidos en index.html y
   aplica su src a las tarjetas de productos y secciones. */
function aplicarImagenes(){
  // Tarjetas de productos: cada <img data-src-id="img-XXX"> recibe
  // el src del elemento oculto con ese id.
  document.querySelectorAll('img[data-src-id]').forEach(img=>{
    const ref=document.getElementById(img.getAttribute('data-src-id'));
    if(ref&&ref.src){img.src=ref.src}
    img.onerror=function(){
      this.src='https://via.placeholder.com/400x200/1a1a1a/FF6000?text=🍗';
    };
  });
  // Hero background
  const hero=document.getElementById('img-hero');
  const heroFoto=$$('.hero-foto');
  if(hero&&hero.src&&heroFoto){
    heroFoto.querySelector('::after');// no aplica así
    // Ponemos la imagen como fondo del pseudo-elemento via JS directo:
    const styleEl=document.createElement('style');
    styleEl.textContent=`.hero-foto::after{background-image:url('${hero.src}')!important}`;
    document.head.appendChild(styleEl);
  }
  // QR de pago en sitio
  const qrRef=document.getElementById('img-qr-pago');
  // Se aplica también desde aplicarCfg() si hay QR en cfg
}

/* ── APLICA CONFIGURACIÓN AL SITIO ── */
function aplicarCfg(){
  const c=S.cfg;
  // Nombre y slogan
  const fn=document.getElementById('foot-nombre');if(fn)fn.textContent=c.nombre;
  const fs=document.getElementById('foot-slogan');if(fs)fs.textContent=c.slogan;
  const js=document.getElementById('js-slogan');if(js)js.textContent=c.slogan;
  // Contacto
  const wa=document.getElementById('lnk-wa');if(wa&&c.wa)wa.href=c.wa;
  const fb=document.getElementById('lnk-fb');if(fb&&c.fb)fb.href=c.fb;
  const ig=document.getElementById('lnk-ig');if(ig&&c.ig)ig.href=c.ig;
  const ml=document.getElementById('lnk-mail');if(ml&&c.mail)ml.href='mailto:'+c.mail;
  const lm=document.getElementById('lbl-mail');if(lm&&c.mail)lm.textContent=c.mail;
  // Ubicación
  const td=document.getElementById('txt-direccion');if(td&&c.dir)td.textContent=c.dir;
  const mi=document.getElementById('mapa-iframe');if(mi&&c.mapUrl)mi.src=c.mapUrl;
  const bm=document.getElementById('btn-maps');if(bm&&c.mapLink)bm.href=c.mapLink;
  // QR pago sitio
  const qrPag=document.getElementById('qr-pago-sitio');
  const qrVac=document.getElementById('qr-vacio-sitio');
  if(c.pagoQR&&qrPag){
    qrPag.src=c.pagoQR;show('qr-pago-sitio');if(qrVac)qrVac.style.display='none';
  }
  if(c.pagoTitular){const pt=document.getElementById('pago-titular');if(pt)pt.textContent=c.pagoTitular}
  if(c.pagoInstr){const pi=document.getElementById('pago-instr');if(pi)pi.textContent=c.pagoInstr}
}

/* =====================================================
   OVERLAY / MODALES
   ===================================================== */
function mostrarModal(id){
  cerrarTodosModales();
  const el=document.getElementById(id);
  if(el){el.hidden=false}
  document.getElementById('overlay').classList.add('vis');
}
function cerrar(id){
  const el=document.getElementById(id);
  if(el)el.hidden=true;
  // Si no quedan modales visibles, cierra overlay
  const abertos=[...document.querySelectorAll('.modal')].filter(m=>!m.hidden);
  if(!abertos.length)document.getElementById('overlay').classList.remove('vis');
}
function cerrarTodosModales(){
  document.querySelectorAll('.modal').forEach(m=>m.hidden=true);
  document.getElementById('overlay').classList.remove('vis');
}

/* ── TOGGLE VER CONTRASEÑA ── */
function verPass(id){
  const i=document.getElementById(id);
  i.type=i.type==='password'?'text':'password';
}

/* ── TABS CLIENTE ── */
function tab(t){
  const isLog=t==='login';
  document.getElementById('tab-login').classList.toggle('activo',isLog);
  document.getElementById('tab-registro').classList.toggle('activo',!isLog);
  document.getElementById('tbtn-login').classList.toggle('active',isLog);
  document.getElementById('tbtn-reg').classList.toggle('active',!isLog);
}

/* ── FORTALEZA CONTRASEÑA ── */
function nivelPass(p){
  const f=document.getElementById('barra-fill');if(!f)return;
  let n=0;
  if(p.length>=8)n++;if(/[A-Z]/.test(p))n++;if(/\d/.test(p))n++;if(/[^A-Za-z0-9]/.test(p))n++;
  const pcts=['0%','35%','60%','85%','100%'];
  const cols=['','#ef4444','#f97316','#eab308','#22c55e'];
  f.style.width=pcts[n];f.style.background=cols[n];
}

/* ── MI CUENTA ── */
function abrirCuenta(){
  if(S.sesionCliente){
    // Si ya hay sesión muestra opciones de sesión activa
    mostrarModal('modal-cuenta');
  } else {
    mostrarModal('modal-cuenta');
  }
}

/* =====================================================
   AUTENTICACIÓN CLIENTE
   ===================================================== */
function registrar(){
  let ok=true;
  const nom=$$('#rg-nombre').value.trim();
  const em=$$('#rg-email').value.trim();
  const p1=$$('#rg-pass').value;
  const p2=$$('#rg-pass2').value;
  ['err-rg-nombre','err-rg-email','err-rg-pass','err-rg-pass2'].forEach(clerr);
  msgForm('msg-reg','');

  if(!nom||!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(nom)){
    err('err-rg-nombre','Solo letras y espacios.');ok=false;
  }
  if(!emailOk(em)){err('err-rg-email','Correo inválido.');ok=false;}
  if(!passOk(p1)){err('err-rg-pass','Mín. 8 car., 1 mayúsc. y 1 número.');ok=false;}
  if(p1!==p2){err('err-rg-pass2','Las contraseñas no coinciden.');ok=false;}
  if(!ok)return;
  if(S.clientes.find(c=>c.email===em)){msgForm('msg-reg','Este correo ya existe.',false);return;}

  const cl={id:uid(),nombre:nom,email:em,passH:h(p1),fecha:new Date().toISOString()};
  S.clientes.push(cl);
  S.sesionCliente={id:cl.id,nombre:cl.nombre,email:cl.email};
  guardar();actualizarBtnCuenta();cerrarTodosModales();
  toast('¡Bienvenido '+nom+'! Cuenta creada 🎉','ok');
}

function loginCliente(){
  const em=$$('#li-email').value.trim();
  const p=$$('#li-pass').value;
  ['err-li-email','err-li-pass'].forEach(clerr);msgForm('msg-login','');
  if(!emailOk(em)){err('err-li-email','Correo inválido.');return;}
  if(!p){err('err-li-pass','Ingresa tu contraseña.');return;}
  const cl=S.clientes.find(c=>c.email===em&&c.passH===h(p));
  if(!cl){msgForm('msg-login','Correo o contraseña incorrectos.',false);return;}
  S.sesionCliente={id:cl.id,nombre:cl.nombre,email:cl.email};
  guardar();actualizarBtnCuenta();cerrarTodosModales();
  toast('¡Hola '+cl.nombre+'! 👋','ok');
}

function actualizarBtnCuenta(){
  const lbl=document.getElementById('lbl-cuenta');
  if(!lbl)return;
  lbl.textContent=S.sesionCliente?S.sesionCliente.nombre.split(' ')[0]:'Mi Cuenta';
}

/* =====================================================
   AUTENTICACIÓN ADMIN
   ===================================================== */
function loginAdmin(){
  const u=$$('#adm-user').value.trim();
  const p=$$('#adm-pass').value;
  ['err-adm-user','err-adm-pass'].forEach(clerr);msgForm('msg-admin-login','');
  if(!u){err('err-adm-user','Ingresa el usuario.');return;}
  if(!p){err('err-adm-pass','Ingresa la contraseña.');return;}
  if(u!==S.cfg.adminUser||h(p)!==S.cfg.adminPassH){
    msgForm('msg-admin-login','Credenciales incorrectas.',false);return;
  }
  S.adminActivo=true;guardar();cerrarTodosModales();
  abrirPanel();
}
function salirAdmin(){
  S.adminActivo=false;guardar();
  document.getElementById('panel-admin').style.display='none';
  document.getElementById('sitio').style.display='block';
  document.getElementById('header').style.display='';
  document.getElementById('footer').style.display='';
  toast('Sesión de administrador cerrada.');
}
function abrirPanel(){
  document.getElementById('sitio').style.display='none';
  document.getElementById('header').style.display='none';
  document.getElementById('footer').style.display='none';
  document.getElementById('panel-admin').style.display='flex';
  secAdmin('est');
  cargarAdmProds();cargarAdmPeds();cargarAdmStats();
  cargarAdmForms();
}

/* ── SIDEBAR MÓVIL ── */
function toggleSidebar(){
  document.getElementById('sidebar').classList.toggle('vis');
}

/* =====================================================
   ADMIN – SECCIONES
   ===================================================== */
function secAdmin(id){
  document.querySelectorAll('.asec').forEach(s=>s.classList.add('oculto'));
  document.querySelectorAll('.sbn').forEach(b=>b.classList.remove('activo'));
  const sec=document.getElementById('a-'+id);if(sec)sec.classList.remove('oculto');
  const btn=[...document.querySelectorAll('.sbn')].find(b=>b.getAttribute('onclick').includes("'"+id+"'"));
  if(btn)btn.classList.add('activo');
}

/* ── ESTADÍSTICAS ── */
function cargarAdmStats(){
  document.getElementById('st-pedidos').textContent=S.pedidos.length;
  document.getElementById('st-clientes').textContent=S.clientes.length;
  const tot=S.pedidos.reduce((s,p)=>s+(p.total||0),0);
  document.getElementById('st-ventas').textContent=tot+' Bs';
  const cnts={};
  S.pedidos.forEach(p=>(p.items||[]).forEach(i=>{
    cnts[i.nom]=(cnts[i.nom]||0)+i.qty;
  }));
  const sorted=Object.entries(cnts).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const c=document.getElementById('top-prods');
  c.innerHTML=sorted.length
    ?sorted.map(([n,q],i)=>`<div class="top-fila"><div class="top-num">${i+1}</div><div class="top-nom">${n}</div><span class="top-cnt">${q} pedido(s)</span></div>`).join('')
    :'<p style="color:#6b7280;font-size:.85rem">Sin pedidos aún.</p>';
}

/* ── PRODUCTOS ADMIN ── */
function cargarAdmProds(){
  const g=document.getElementById('lista-admin-prods');
  const prods=lsg('ps2_prods')||[];
  if(!prods.length){g.innerHTML='<p style="color:#6b7280">Sin productos. Usa el botón para agregar.</p>';return;}
  g.innerHTML=prods.map(p=>`
    <div class="adm-prod">
      <img src="${p.img||''}" alt="${p.nombre}"
        onerror="this.src='https://via.placeholder.com/220x130/1f2937/FF6000?text=Sin+imagen'"/>
      <div class="adm-prod-b">
        <strong>${p.nombre}</strong>
        <div class="precio">${p.precio} Bs</div>
        <div class="desc">${p.desc||''}</div>
        <div class="adm-acciones">
          <button class="btn-edit" onclick="abrirModalProd('${p.id}')"><i class="fas fa-pen"></i> Editar</button>
          <button class="btn-del"  onclick="eliminarProd('${p.id}')"><i class="fas fa-trash"></i> Borrar</button>
        </div>
      </div>
    </div>`).join('');
}

function abrirModalProd(id){
  const prods=lsg('ps2_prods')||[];
  if(id){
    const p=prods.find(x=>x.id===id);if(!p)return;
    document.getElementById('titulo-modal-prod').textContent='Editar producto';
    document.getElementById('prod-id-edit').value=p.id;
    document.getElementById('p-nombre').value=p.nombre;
    document.getElementById('p-cat').value=p.cat;
    document.getElementById('p-precio').value=p.precio;
    document.getElementById('p-desc').value=p.desc||'';
    document.getElementById('p-presas').value=(p.presas||[]).join(', ');
    document.getElementById('p-img').value=p.img||'';
  } else {
    document.getElementById('titulo-modal-prod').textContent='Nuevo producto';
    document.getElementById('prod-id-edit').value='';
    ['p-nombre','p-precio','p-desc','p-presas','p-img'].forEach(i=>document.getElementById(i).value='');
    document.getElementById('p-cat').value='brasa';
  }
  msgForm('msg-prod','');
  mostrarModal('modal-producto');
}

function guardarProducto(){
  const nom=$$('#p-nombre').value.trim();
  const prec=parseFloat($$('#p-precio').value);
  clerr('err-p-nombre');clerr('err-p-precio');msgForm('msg-prod','');
  if(!nom){err('err-p-nombre','El nombre es obligatorio.');return;}
  if(isNaN(prec)||prec<=0){err('err-p-precio','Precio inválido.');return;}
  const data={
    nombre:nom,cat:$$('#p-cat').value,precio:prec,
    desc:$$('#p-desc').value.trim(),
    presas:$$('#p-presas').value.split(',').map(s=>s.trim()).filter(Boolean),
    img:$$('#p-img').value.trim(),
  };
  const prods=lsg('ps2_prods')||[];
  const eid=$$('#prod-id-edit').value;
  if(eid){const idx=prods.findIndex(p=>p.id===eid);if(idx>=0)prods[idx]={...prods[idx],...data}}
  else prods.push({id:uid(),...data});
  lss('ps2_prods',prods);
  cargarAdmProds();cerrar('modal-producto');toast('Producto guardado ✅','ok');
}

function eliminarProd(id){
  if(!confirm('¿Eliminar este producto?'))return;
  const prods=(lsg('ps2_prods')||[]).filter(p=>p.id!==id);
  lss('ps2_prods',prods);cargarAdmProds();toast('Producto eliminado.');
}

/* ── PEDIDOS ADMIN ── */
function cargarAdmPeds(){
  const l=document.getElementById('lista-pedidos');
  if(!S.pedidos.length){l.innerHTML='<p style="color:#6b7280">Sin pedidos aún.</p>';return;}
  l.innerHTML=[...S.pedidos].reverse().map(p=>`
    <div class="ped-card">
      <div class="ped-header">
        <span class="ped-id">#${p.id.toUpperCase()}</span>
        <span class="ped-fecha">${new Date(p.fecha).toLocaleString('es-BO')}</span>
      </div>
      <div class="ped-cliente">👤 ${p.nombre} &nbsp;|&nbsp; 📱 ${p.cel}</div>
      <div class="ped-det">📍 ${p.dir}</div>
      <div class="ped-items">${(p.items||[]).map(i=>`${i.qty}× ${i.nom}${i.presa?' ('+i.presa+')':''}`).join(' · ')}</div>
      ${p.instr?`<div class="ped-det">💬 ${p.instr}</div>`:''}
      <div class="ped-total">Total: ${p.total} Bs</div>
    </div>`).join('');
}

/* ── FORMULARIOS ADMIN ── */
function cargarAdmForms(){
  const c=S.cfg;
  // ubicación
  if(document.getElementById('a-dir'))document.getElementById('a-dir').value=c.dir||'';
  if(document.getElementById('a-mapurl'))document.getElementById('a-mapurl').value=c.mapUrl||'';
  if(document.getElementById('a-maplink'))document.getElementById('a-maplink').value=c.mapLink||'';
  // contacto
  if(document.getElementById('a-wa'))document.getElementById('a-wa').value=c.wa||'';
  if(document.getElementById('a-fb'))document.getElementById('a-fb').value=c.fb||'';
  if(document.getElementById('a-ig'))document.getElementById('a-ig').value=c.ig||'';
  if(document.getElementById('a-mail'))document.getElementById('a-mail').value=c.mail||'';
  // pago
  if(document.getElementById('a-titular'))document.getElementById('a-titular').value=c.pagoTitular||'';
  if(document.getElementById('a-instr'))document.getElementById('a-instr').value=c.pagoInstr||'';
  if(c.pagoQR){
    const prev=document.getElementById('qr-prev');
    const ph=document.getElementById('qr-ph');
    if(prev){prev.src=c.pagoQR;prev.style.display='block'}
    if(ph)ph.style.display='none';
  }
  // config
  if(document.getElementById('c-nombre'))document.getElementById('c-nombre').value=c.nombre||'';
  if(document.getElementById('c-slogan'))document.getElementById('c-slogan').value=c.slogan||'';
}

function guardarUbic(){
  S.cfg.dir=document.getElementById('a-dir').value.trim();
  S.cfg.mapUrl=document.getElementById('a-mapurl').value.trim();
  S.cfg.mapLink=document.getElementById('a-maplink').value.trim();
  guardar();aplicarCfg();msgForm('msg-ubic','✅ Guardado.',true);toast('Ubicación actualizada ✅','ok');
}
function guardarContacto(){
  S.cfg.wa=document.getElementById('a-wa').value.trim();
  S.cfg.fb=document.getElementById('a-fb').value.trim();
  S.cfg.ig=document.getElementById('a-ig').value.trim();
  S.cfg.mail=document.getElementById('a-mail').value.trim();
  guardar();aplicarCfg();msgForm('msg-cont','✅ Guardado.',true);toast('Contacto actualizado ✅','ok');
}
function cargarQR(ev){
  const f=ev.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=e=>{
    S.cfg.pagoQR=e.target.result;
    const prev=document.getElementById('qr-prev');
    const ph=document.getElementById('qr-ph');
    if(prev){prev.src=e.target.result;prev.style.display='block'}
    if(ph)ph.style.display='none';
  };
  r.readAsDataURL(f);
}
function guardarPago(){
  S.cfg.pagoTitular=document.getElementById('a-titular').value.trim();
  S.cfg.pagoInstr=document.getElementById('a-instr').value.trim();
  guardar();aplicarCfg();msgForm('msg-pago','✅ Guardado.',true);toast('Pagos actualizados ✅','ok');
}
function guardarConf(){
  const nom=document.getElementById('c-nombre').value.trim();
  const slo=document.getElementById('c-slogan').value.trim();
  const po=document.getElementById('c-pass-old').value;
  const pn=document.getElementById('c-pass-new').value;
  const pn2=document.getElementById('c-pass-new2').value;
  msgForm('msg-conf','');
  if(nom)S.cfg.nombre=nom;
  if(slo)S.cfg.slogan=slo;
  if(po||pn||pn2){
    if(h(po)!==S.cfg.adminPassH){msgForm('msg-conf','Contraseña actual incorrecta.',false);return;}
    if(!passOk(pn)){msgForm('msg-conf','Nueva contraseña débil.',false);return;}
    if(pn!==pn2){msgForm('msg-conf','Las contraseñas no coinciden.',false);return;}
    S.cfg.adminPassH=h(pn);
    ['c-pass-old','c-pass-new','c-pass-new2'].forEach(i=>document.getElementById(i).value='');
  }
  guardar();aplicarCfg();msgForm('msg-conf','✅ Cambios guardados.',true);toast('Configuración guardada ✅','ok');
}

/* =====================================================
   FILTRO DE CATEGORÍAS
   ===================================================== */
function filtrar(btn){
  document.querySelectorAll('.fil').forEach(b=>b.classList.remove('activo'));
  btn.classList.add('activo');
  const cat=btn.getAttribute('data-cat');
  document.querySelectorAll('.tarjeta').forEach(t=>{
    const match=cat==='todos'||t.getAttribute('data-cat')===cat;
    t.style.display=match?'flex':'none';
  });
}

/* =====================================================
   CANTIDAD EN TARJETAS
   ===================================================== */
function cambQty(btn,delta){
  const caja=btn.closest('.cantidad');
  const span=caja.querySelector('span');
  let v=parseInt(span.textContent)+delta;
  if(v<1)v=1;if(v>99)v=99;
  span.textContent=v;
}

/* =====================================================
   CARRITO
   ===================================================== */
function agregar(btn){
  const tarjeta=btn.closest('.tarjeta');
  const nombre=tarjeta.querySelector('h3').textContent.trim();
  const precioTxt=tarjeta.querySelector('.t-precio').textContent.trim();
  const precio=parseFloat(precioTxt);
  const cantSpan=tarjeta.querySelector('.cantidad span');
  const qty=parseInt(cantSpan.textContent);
  const selPresa=tarjeta.querySelector('.sel-presa');
  const presa=selPresa?selPresa.value:'';
  const img=tarjeta.querySelector('.t-foto img').src||'';

  const key=nombre+(presa?'_'+presa:'');
  const exist=S.carrito.find(i=>i.key===key);
  if(exist){exist.qty+=qty}
  else S.carrito.push({key,nom:nombre+(presa?' – '+presa:''),presa,precio,qty,img});

  // reset cantidad
  cantSpan.textContent='1';
  guardar();renderCarrito();
  toast('🛒 '+nombre+(presa?' ('+presa+')?':'')+' agregado','ok');
  // animación badge
  const b=document.getElementById('badge');
  b.classList.remove('pump');void b.offsetWidth;b.classList.add('pump');
}

function renderCarrito(){
  const total=S.carrito.reduce((s,i)=>s+i.precio*i.qty,0);
  const count=S.carrito.reduce((s,i)=>s+i.qty,0);
  document.getElementById('badge').textContent=count;

  const vacio=document.getElementById('carrito-vacio');
  const wrap=document.getElementById('carrito-items-wrap');
  if(!S.carrito.length){
    show('carrito-vacio');hide('carrito-items-wrap');return;
  }
  hide('carrito-vacio');show('carrito-items-wrap');

  document.getElementById('carrito-items').innerHTML=S.carrito.map(i=>`
    <div class="item-c">
      <img class="item-c-img" src="${i.img||''}" alt="${i.nom}"
        onerror="this.src='https://via.placeholder.com/65/1a1a1a/FF6000?text=🍗'"/>
      <div class="item-c-info">
        <div class="item-c-nom">${i.nom}</div>
        <div class="item-c-precio">${i.precio*i.qty} Bs</div>
        <div class="item-c-unit">${i.precio} Bs c/u</div>
      </div>
      <div class="item-c-ctrl">
        <div class="cantidad">
          <button onclick="cambCart('${i.key}',-1)">−</button>
          <span>${i.qty}</span>
          <button onclick="cambCart('${i.key}',1)">+</button>
        </div>
        <button class="btn-quitar" onclick="quitarItem('${i.key}')">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>`).join('');

  document.getElementById('subtotal').textContent=total+' Bs';
  document.getElementById('total').textContent=total+' Bs';
}

function cambCart(key,d){
  const i=S.carrito.find(x=>x.key===key);if(!i)return;
  i.qty+=d;if(i.qty<=0){quitarItem(key);return;}
  guardar();renderCarrito();
}
function quitarItem(key){
  S.carrito=S.carrito.filter(i=>i.key!==key);
  guardar();renderCarrito();toast('Producto eliminado.');
}
function vaciarCarrito(){
  if(!confirm('¿Vaciar el carrito?'))return;
  S.carrito=[];guardar();renderCarrito();
}

/* =====================================================
   FLUJO PEDIDO → FORMULARIO → PAGO
   ===================================================== */
function irAFormulario(){
  if(!S.carrito.length){toast('El carrito está vacío.','mal');return;}
  if(S.sesionCliente)document.getElementById('f-nombre').value=S.sesionCliente.nombre;
  const res=S.carrito.map(i=>`${i.qty}× ${i.nom} (${i.precio*i.qty} Bs)`).join('\n');
  document.getElementById('f-resumen').value=res;
  ocultar('carrito');mostrar('formulario');
  document.getElementById('formulario').scrollIntoView({behavior:'smooth'});
}

function procesarPedido(){
  const nom=$$('#f-nombre').value.trim();
  const cel=$$('#f-cel').value.trim();
  const dir=$$('#f-dir').value.trim();
  const instr=$$('#f-instr').value.trim();
  ['err-f-nombre','err-f-cel','err-f-dir'].forEach(clerr);
  let ok=true;
  if(!nom||!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(nom)){
    err('err-f-nombre','Solo letras y espacios.');ok=false;
  }
  if(!cel||!/^\d{7,10}$/.test(cel)){
    err('err-f-cel','Número inválido (7-10 dígitos).');ok=false;
  }
  if(!dir){err('err-f-dir','La dirección es obligatoria.');ok=false;}
  if(!S.carrito.length){toast('El carrito está vacío.','mal');ok=false;}
  if(!ok)return;

  const total=S.carrito.reduce((s,i)=>s+i.precio*i.qty,0);
  const ped={
    id:uid(),fecha:new Date().toISOString(),
    nombre:nom,cel,dir,instr,
    items:S.carrito.map(i=>({nom:i.nom,presa:i.presa,qty:i.qty,precio:i.precio})),
    total,clienteId:S.sesionCliente?.id||null
  };
  S.pedidos.push(ped);guardar();

  document.getElementById('pago-monto').textContent=total+' Bs';
  ocultar('formulario');mostrar('pago');
  document.getElementById('pago').scrollIntoView({behavior:'smooth'});
  aplicarCfg();
}

function pedidoListo(){
  S.carrito=[];guardar();renderCarrito();
  ocultar('pago');mostrar('carrito');
  toast('🎉 ¡Pedido completado! Gracias por tu compra.','ok');
  document.getElementById('inicio').scrollIntoView({behavior:'smooth'});
}

/* ── Mostrar/ocultar secciones del flujo ── */
function mostrar(id){document.getElementById(id).classList.remove('oculto')}
function ocultar(id){document.getElementById(id).classList.add('oculto')}

/* =====================================================
   MENÚ HAMBURGUESA
   ===================================================== */
function toggleNav(){
  document.getElementById('nav').classList.toggle('vis');
  document.getElementById('ham').classList.toggle('abierto');
}
function cerrarNav(){
  document.getElementById('nav').classList.remove('vis');
  document.getElementById('ham').classList.remove('abierto');
}
document.addEventListener('click',e=>{
  const nav=document.getElementById('nav');
  const ham=document.getElementById('ham');
  if(nav&&ham&&nav.classList.contains('vis')&&!nav.contains(e.target)&&!ham.contains(e.target)){
    cerrarNav();
  }
});

/* HEADER scroll */
window.addEventListener('scroll',()=>{
  document.getElementById('header').classList.toggle('sombra',window.scrollY>40);
});

/* =====================================================
   INICIO
   ===================================================== */
document.addEventListener('DOMContentLoaded',()=>{
  aplicarImagenes();
  aplicarCfg();
  renderCarrito();
  actualizarBtnCuenta();
  // ocultar secciones de flujo de pedido al inicio
  ocultar('formulario');ocultar('pago');
  // Si admin estaba activo restablecer sesión
  if(S.adminActivo){abrirPanel()}

  console.log('🍗 Pollo Sabroson iniciado.');
  console.log('Admin: usuario=admin | contraseña=Admin123');
  console.log('Cambiar contraseña desde Panel → Configuración');
});