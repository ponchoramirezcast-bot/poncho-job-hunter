// ── PONCHO JOB HUNTER — panel.js v4.0 ────────────────────
// Análisis de compatibilidad con IA (OpenAI GPT-4o-mini)

// ── Perfil de Alfonso (base para el análisis) ─────────────
const PERFIL_CV = `
Nombre: José Alfonso Ramírez Castañeda
Puesto objetivo: Supervisor de Logística / Almacén / Manufactura
Ubicación: Aguascalientes, MX
Experiencia total: 12+ años

EXPERIENCIA:
1. Supervisor de Manejo de Materiales — Compas Manufacturing (Jul 2019 – May 2026)
   - Administración de almacén D3, modulación de partes en B&K
   - Supervisión de subensambles y pre-picking para líneas C5-C8
   - Monitoreo de Downtime, PPOF y DPHU
   - Liderazgo de 23 colaboradores
   - Áreas: Trim & Chassis y Estampado (industria automotriz)

2. Supervisor de Almacén Recibo — Nissan Mexicana (Dic 2014 – May 2019)
   - Implementación de sistema de digitalización de almacenes
   - Coordinación de recibo de materiales y control de inventarios
   - Conciliación de recibos con Finanzas
   - Coordinación de inventarios fiscales anuales
   - Liderazgo de 11 colaboradores

3. Jefe Logístico — Bonafont (Ene 2014 – Dic 2014)
   - Coordinación logística de 2 plantas (Aguascalientes y San Luis Potosí)
   - Gestión de 2 CEDIS (Zacatecas y Fresnillo)
   - Control de abastecimiento de productos de temporada

HABILIDADES TÉCNICAS:
- Excel Avanzado (95%), Gestión de Inventarios (90%), Lean Manufacturing (85%), Inglés Técnico (80%)
- Herramientas: Digitalización de almacenes, KPIs logísticos, 5S, Kaizen
- Industrias: Automotriz (Nissan, Compas), Consumo masivo (Bonafont)

EDUCACIÓN: Ingeniería Industrial — Instituto Tecnológico de Aguascalientes (2001-2005)
CERTIFICACIONES: 5 Reglas de Oro Admin. Almacenes, ISO 9000, Curso 5S, Excel Avanzado
`;

// ── Portales ──────────────────────────────────────────────
const BUSQUEDAS=[{"nombre":"OCC — Supervisor Logística AGS","url":"https://www.occ.com.mx/empleos/de-logistica-cadena-de-suministros/en-aguascalientes/","color":"#185FA5"},{"nombre":"OCC — Supervisor Almacén AGS","url":"https://www.occ.com.mx/empleos/de-almacen-inventarios/en-aguascalientes/","color":"#185FA5"},{"nombre":"OCC — Supervisor Manufactura AGS","url":"https://www.occ.com.mx/empleos/de-manufactura-produccion/en-aguascalientes/","color":"#185FA5"},{"nombre":"Indeed — Supervisor Logística AGS","url":"https://mx.indeed.com/jobs?q=supervisor+logistica+almacen&l=Aguascalientes&sort=date","color":"#E8AA14"},{"nombre":"Indeed — Ingeniero Industrial AGS","url":"https://mx.indeed.com/jobs?q=ingeniero+industrial+supervisor&l=Aguascalientes&sort=date","color":"#E8AA14"},{"nombre":"Computrabajo — Supervisor Logística","url":"https://www.computrabajo.com.mx/trabajo-de-supervisor-de-logistica-en-aguascalientes","color":"#E8540A"},{"nombre":"Computrabajo — Almacén AGS","url":"https://www.computrabajo.com.mx/trabajo-de-supervisor-de-almacen-en-aguascalientes","color":"#E8540A"},{"nombre":"LinkedIn — Supervisor Logística AGS","url":"https://www.linkedin.com/jobs/search/?keywords=supervisor%20logistica%20almacen&location=Aguascalientes%2C%20Mexico&f_TPR=r86400&sortBy=DD","color":"#0077B5"}];
const FC={OCC:'#185FA5',Indeed:'#E8AA14',Computrabajo:'#E8540A',LinkedIn:'#0077B5',Otro:'#888'};
const FB={OCC:'#E6F1FB',Indeed:'#FEF8E7',Computrabajo:'#FEF0E8',LinkedIn:'#E7F3FA',Otro:'#F1EFE8'};

let vacantes=[], fE='todas', fF=null, fB='';

// ── Render portales ───────────────────────────────────────
const pg=document.getElementById('portalesGrid');
BUSQUEDAS.forEach(b=>{
  const a=document.createElement('a');
  a.className='portal'; a.href=b.url; a.target='_blank';
  a.innerHTML=`<div class="pdot" style="background:${b.color}"></div><span class="pname">${b.nombre}</span>`;
  pg.appendChild(a);
});

// ── Storage ───────────────────────────────────────────────
function cargar(cb){
  chrome.storage.local.get(['poncho_vacantes'],res=>{
    vacantes=res.poncho_vacantes||[];
    if(cb)cb();
  });
}
function guardar(toast=true){
  chrome.storage.local.set({poncho_vacantes:vacantes},()=>{
    if(toast)showToast('✓ Guardado');
  });
}

// ── API Key helpers ───────────────────────────────────────
function getApiKey(){
  return localStorage.getItem('poncho_openai_key')||'';
}
function setApiKey(k){
  localStorage.setItem('poncho_openai_key', k.trim());
}

// ── ANÁLISIS IA ───────────────────────────────────────────
async function analizarVacante(idx){
  const v = vacantes[idx];
  if(!v) return;

  const key = getApiKey();
  if(!key){
    abrirModalKey(idx);
    return;
  }

  // Mostrar loader en la card
  const card = document.querySelector(`.jcard[data-idx="${idx}"]`);
  const btnAnalizar = card ? card.querySelector('.btn-analizar') : null;
  if(btnAnalizar){ btnAnalizar.textContent='Analizando…'; btnAnalizar.disabled=true; }

  const descripcion = v.descripcion || v.titulo + ' en ' + (v.empresa||'');

  const prompt = `Eres un experto en recursos humanos y reclutamiento en México, especializado en industria manufacturera y logística.

Analiza la compatibilidad entre este CANDIDATO y esta VACANTE.

=== PERFIL DEL CANDIDATO ===
${PERFIL_CV}

=== VACANTE ===
Puesto: ${v.titulo}
Empresa: ${v.empresa||'No especificada'}
Descripción: ${descripcion}

=== INSTRUCCIONES ===
Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta:
{
  "score": <número 0-100>,
  "probabilidad": <"Alta" | "Media" | "Baja">,
  "probabilidad_pct": <número 0-100>,
  "tengo": ["punto 1", "punto 2", "punto 3"],
  "falta": ["punto 1", "punto 2"],
  "sugerencias_cv": ["sugerencia concreta 1", "sugerencia concreta 2", "sugerencia concreta 3"],
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "resumen": "Una frase de 15-20 palabras resumiendo el match"
}

Sé específico y práctico. Las sugerencias deben ser acciones concretas para mejorar el CV para ESTA vacante.`;

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 1024
      })
    });

    if(!res.ok){
      const err = await res.json();
      throw new Error(err.error?.message || 'Error API Groq');
    }

    const data = await res.json();
    const raw = data.choices[0].message.content.trim();
    // Limpiar posible markdown
    const jsonStr = raw.replace(/^```json\n?/,'').replace(/\n?```$/,'').trim();
    const analisis = JSON.parse(jsonStr);

    // Guardar análisis en la vacante
    vacantes[idx].analisis = analisis;
    guardar(false);
    renderAnalisis(idx, analisis);
    showToast('✓ Análisis completado');

  } catch(e){
    if(btnAnalizar){ btnAnalizar.textContent='🔍 Analizar con IA'; btnAnalizar.disabled=false; }
    if(e.message.includes('401')) {
      showToast('API Key incorrecta — verifica que empiece con gsk_');
      abrirModalKey(idx);
    } else {
      showToast('Error: ' + e.message.slice(0,50));
    }
  }
}

function renderAnalisis(idx, a){
  const card = document.querySelector(`.jcard[data-idx="${idx}"]`);
  if(!card) return;

  // Quitar panel previo si existe
  const prev = card.querySelector('.analisis-panel');
  if(prev) prev.remove();

  const color = a.score>=70 ? '#4EDB8A' : a.score>=45 ? '#FFB84D' : '#FF6B6B';
  const probColor = a.probabilidad==='Alta' ? '#4EDB8A' : a.probabilidad==='Media' ? '#FFB84D' : '#FF6B6B';

  const panel = document.createElement('div');
  panel.className = 'analisis-panel';
  panel.innerHTML = `
    <div class="an-header">
      <div class="an-score-wrap">
        <svg class="an-ring" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="3"/>
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="${color}" stroke-width="3"
            stroke-dasharray="${a.score} ${100-a.score}" stroke-dashoffset="25" stroke-linecap="round"/>
        </svg>
        <div class="an-score-num" style="color:${color}">${a.score}%</div>
      </div>
      <div class="an-header-text">
        <div class="an-resumen">${a.resumen}</div>
        <div class="an-prob" style="color:${probColor}">
          Probabilidad de contratación: <strong>${a.probabilidad}</strong> (${a.probabilidad_pct}%)
        </div>
      </div>
      <button class="an-close" data-action="cerrar-analisis" data-i="${idx}">×</button>
    </div>

    <div class="an-cols">
      <div class="an-col an-col-verde">
        <div class="an-col-title">✓ Lo que ya tienes</div>
        ${a.tengo.map(t=>`<div class="an-item">${t}</div>`).join('')}
      </div>
      <div class="an-col an-col-rojo">
        <div class="an-col-title">✗ Lo que te falta o debes resaltar</div>
        ${a.falta.map(t=>`<div class="an-item">${t}</div>`).join('')}
      </div>
    </div>

    <div class="an-section">
      <div class="an-sec-title">💡 Sugerencias para adaptar tu CV</div>
      ${a.sugerencias_cv.map((s,i)=>`<div class="an-sug"><span class="an-sug-num">${i+1}</span>${s}</div>`).join('')}
    </div>

    <div class="an-section">
      <div class="an-sec-title">🔑 Keywords que debes incluir en tu CV</div>
      <div class="an-keywords">
        ${a.keywords.map(k=>`<span class="an-kw">${k}</span>`).join('')}
      </div>
    </div>
  `;

  card.appendChild(panel);
}

// ── Modal: pedir descripción de vacante ───────────────────
function abrirModalDesc(idx){
  const v = vacantes[idx];
  const modal = document.getElementById('modalDesc');
  modal.dataset.idx = idx;
  document.getElementById('modalDescTitulo').textContent = v.titulo;
  document.getElementById('inputDesc').value = v.descripcion || '';
  modal.classList.add('visible');
}

// ── Modal: configurar API Key ─────────────────────────────
function abrirModalKey(pendingIdx){
  const modal = document.getElementById('modalKey');
  modal.dataset.pending = pendingIdx !== undefined ? pendingIdx : '';
  document.getElementById('inputKey').value = getApiKey();
  modal.classList.add('visible');
}

// ── Render principal ──────────────────────────────────────
function render(){
  const grid=document.getElementById('jGrid');
  grid.innerHTML='';
  let vis=0;
  const bl=fB.toLowerCase();

  vacantes.forEach((v,i)=>{
    if(fE!=='todas'&&v.estado!==fE)return;
    if(fF&&v.fuente!==fF)return;
    if(fB&&!(v.titulo+v.empresa).toLowerCase().includes(bl))return;
    vis++;

    const clr=FC[v.fuente]||'#888';
    const opts=['sin_aplicar','aplicado','entrevista','rechazado','descartado']
      .map(e=>`<option value="${e}" ${v.estado===e?'selected':''}>${e.replace('_',' ')}</option>`).join('');
    const etag=v.estado==='aplicado'?'<span class="tag apl">Aplicado</span>'
      :v.estado==='entrevista'?'<span class="tag ent">Entrevista</span>'
      :v.estado==='rechazado'?'<span class="tag rec">Rechazado</span>':'';

    // Badge de score IA si ya fue analizado
    const scoreIA = v.analisis
      ? `<span class="tag-score" style="color:${v.analisis.score>=70?'#4EDB8A':v.analisis.score>=45?'#FFB84D':'#FF6B6B'}">${v.analisis.score}% match</span>`
      : '';

    const c=document.createElement('div');
    c.className='jcard';
    c.style.animationDelay=(vis*40)+'ms';
    c.dataset.idx=i;
    c.innerHTML=`
      <div class="sbadge" style="background:${clr}22;color:${clr};border:1px solid ${clr}33">${v.fuente.slice(0,4).toUpperCase()}</div>
      <div class="jbody">
        <div class="jtitle">${v.titulo}</div>
        <div class="jcomp">${v.empresa||'—'}</div>
        <div class="jtags">
          <span class="tag src" style="background:${clr}18;color:${clr}">${v.fuente}</span>
          <span class="tag">${v.fecha||''}</span>${etag}${scoreIA}
        </div>
      </div>
      <div class="jact">
        <button class="bdel" data-action="del" data-i="${i}" title="Eliminar">×</button>
        <select class="esel" data-action="estado" data-i="${i}">${opts}</select>
        <button class="btn-analizar" data-action="analizar" data-i="${i}">
          ${v.analisis ? '↻ Re-analizar' : '🔍 Analizar con IA'}
        </button>
        ${v.link?`<a class="bver" href="${v.link}" target="_blank">Ver ↗</a>`:''}
        <input class="ninp" type="text" placeholder="Notas…" value="${v.notas||''}" data-action="nota" data-i="${i}">
      </div>`;

    grid.appendChild(c);

    // Si ya tiene análisis guardado, mostrarlo
    if(v.analisis) renderAnalisis(i, v.analisis);
  });

  document.getElementById('emptyMsg').style.display=vis===0?'block':'none';
  document.getElementById('jMeta').textContent=`${vis} vacante${vis!==1?'s':''}`;
  stats();
}

function stats(){
  document.getElementById('sT').textContent=vacantes.length;
  document.getElementById('sS').textContent=vacantes.filter(v=>v.estado==='sin_aplicar').length;
  document.getElementById('sA').textContent=vacantes.filter(v=>v.estado==='aplicado').length;
  document.getElementById('sE').textContent=vacantes.filter(v=>v.estado==='entrevista').length;
}

function agregar(){
  const t=document.getElementById('inT').value.trim();
  if(!t){showToast('Escribe el título');return;}
  vacantes.unshift({titulo:t,empresa:document.getElementById('inE').value.trim(),
    link:document.getElementById('inL').value.trim(),
    fuente:document.getElementById('inF').value,
    estado:'sin_aplicar',notas:'',fecha:new Date().toLocaleDateString('es-MX')});
  guardar(false);
  ['inT','inE','inL'].forEach(id=>document.getElementById(id).value='');
  render();showToast('✓ Vacante agregada');
}

function del(i){if(!confirm('¿Eliminar?'))return;vacantes.splice(i,1);guardar(false);render();}
function setEstado(i,v){vacantes[i].estado=v;guardar(false);stats();}
function setNota(i,v){vacantes[i].notas=v;}
function filtrar(el,v,c){document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active','orange','blue','green'));el.classList.add('active');if(c)el.classList.add(c);fE=v;fF=null;render();}
function filtrarF(el,f){document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active','orange','blue','green'));el.classList.add('active');fF=f;fE='todas';render();}
function buscar(v){fB=v;render();}

function exportarCSV(){
  const cols=['titulo','empresa','fuente','estado','fecha','notas','link'];
  const rows=[cols.join(','),...vacantes.map(v=>cols.map(c=>`"${String(v[c]||'').replace(/"/g,'""')}"`).join(','))];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8;'}));
  a.download=`vacantes_${new Date().toISOString().slice(0,10)}.csv`;a.click();
  showToast('✓ CSV descargado');
}

function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2800);
}

// ── Event delegation ──────────────────────────────────────
document.getElementById('jGrid').addEventListener('click', e=>{
  const el=e.target.closest('[data-action]');
  if(!el)return;
  const i=parseInt(el.dataset.i);
  if(el.dataset.action==='del') del(i);
  else if(el.dataset.action==='analizar'){
    const v = vacantes[i];
    if(!v.descripcion){
      abrirModalDesc(i);
    } else {
      analizarVacante(i);
    }
  }
  else if(el.dataset.action==='cerrar-analisis'){
    const card=document.querySelector(`.jcard[data-idx="${i}"]`);
    if(card){const p=card.querySelector('.analisis-panel');if(p)p.remove();}
  }
});
document.getElementById('jGrid').addEventListener('change',e=>{
  const sel=e.target.closest('[data-action="estado"]');
  if(sel)setEstado(parseInt(sel.dataset.i),sel.value);
});
document.getElementById('jGrid').addEventListener('input',e=>{
  const inp=e.target.closest('[data-action="nota"]');
  if(inp)setNota(parseInt(inp.dataset.i),inp.value);
});

// ── Escuchar cambios en tiempo real ───────────────────────
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==='local'&&changes.poncho_vacantes){
    vacantes=changes.poncho_vacantes.newValue||[];
    render();
  }
});

// ── Init ──────────────────────────────────────────────────
function init(){
  chrome.storage.local.get(['poncho_vacantes'],res=>{
    vacantes=res.poncho_vacantes||[];
    render();
    if(vacantes.length===0){
      setTimeout(()=>{
        chrome.storage.local.get(['poncho_vacantes'],res2=>{
          const v2=res2.poncho_vacantes||[];
          if(v2.length>0){vacantes=v2;render();}
        });
      },600);
    }
  });
  // Mostrar indicador de API key
  actualizarIndicadorKey();
}

function actualizarIndicadorKey(){
  const ind = document.getElementById('keyIndicator');
  if(!ind) return;
  const k = getApiKey();
  if(k){
    ind.textContent='IA activa';
    ind.className='key-badge key-ok';
  } else {
    ind.textContent='Configurar IA';
    ind.className='key-badge key-off';
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('btnGuardar').addEventListener('click',()=>guardar());
  document.getElementById('btnCSV').addEventListener('click',exportarCSV);
  document.getElementById('btnAgregar').addEventListener('click',agregar);
  document.getElementById('inputBuscar').addEventListener('input',e=>buscar(e.target.value));
  document.getElementById('keyIndicator').addEventListener('click',()=>abrirModalKey());

  document.querySelectorAll('[data-filter]').forEach(el=>{
    el.addEventListener('click',()=>filtrar(el,el.dataset.filter,el.dataset.color));
  });
  document.querySelectorAll('[data-fuente]').forEach(el=>{
    el.addEventListener('click',()=>filtrarF(el,el.dataset.fuente));
  });

  // Modal descripción
  document.getElementById('btnDescCancelar').addEventListener('click',()=>{
    document.getElementById('modalDesc').classList.remove('visible');
  });
  document.getElementById('btnDescAnalizar').addEventListener('click',()=>{
    const modal=document.getElementById('modalDesc');
    const idx=parseInt(modal.dataset.idx);
    const desc=document.getElementById('inputDesc').value.trim();
    if(!desc){showToast('Pega la descripción de la vacante');return;}
    vacantes[idx].descripcion=desc;
    guardar(false);
    modal.classList.remove('visible');
    analizarVacante(idx);
  });

  // Modal API Key
  document.getElementById('btnKeyCancelar').addEventListener('click',()=>{
    document.getElementById('modalKey').classList.remove('visible');
  });
  document.getElementById('btnKeyGuardar').addEventListener('click',()=>{
    const modal=document.getElementById('modalKey');
    const k=document.getElementById('inputKey').value.trim();
    if(!k.startsWith('gsk_')){showToast('La key debe empezar con gsk_');return;}
    setApiKey(k);
    actualizarIndicadorKey();
    modal.classList.remove('visible');
    showToast('✓ API Key guardada');
    const pending=modal.dataset.pending;
    if(pending!=='')analizarVacante(parseInt(pending));
  });

  init();
});
