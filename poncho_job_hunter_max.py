"""
╔══════════════════════════════════════════════════════╗
║         PONCHO JOB HUNTER MAX  v3.0                  ║
║   Alfonso Ramírez Castañeda · Aguascalientes, MX     ║
╚══════════════════════════════════════════════════════╝

Ejecuta con:   python poncho_job_hunter_max.py
Qué hace:
  1. Abre en tu navegador las búsquedas ya filtradas en
     OCC, Indeed, Computrabajo y LinkedIn.
  2. Genera vacantes_HOY.html  — tu panel de seguimiento.
  3. Genera vacantes_HOY.xlsx  — respaldo en Excel.
"""

import webbrowser
import json
import time
from datetime import datetime
from pathlib import Path

# ─────────────────────────────────────────────
#  BÚSQUEDAS PRECONFIGURADAS PARA ALFONSO
# ─────────────────────────────────────────────
BUSQUEDAS = [
    {
        "nombre": "OCC — Supervisor Logística AGS",
        "url": "https://www.occ.com.mx/empleos/de-logistica-cadena-de-suministros/en-aguascalientes/",
        "color": "#185FA5",
    },
    {
        "nombre": "OCC — Supervisor Almacén AGS",
        "url": "https://www.occ.com.mx/empleos/de-almacen-inventarios/en-aguascalientes/",
        "color": "#185FA5",
    },
    {
        "nombre": "OCC — Supervisor Manufactura AGS",
        "url": "https://www.occ.com.mx/empleos/de-manufactura-produccion/en-aguascalientes/",
        "color": "#185FA5",
    },
    {
        "nombre": "Indeed — Supervisor Logística AGS",
        "url": "https://mx.indeed.com/jobs?q=supervisor+logistica+almacen&l=Aguascalientes&sort=date",
        "color": "#854F0B",
    },
    {
        "nombre": "Indeed — Ingeniero Industrial AGS",
        "url": "https://mx.indeed.com/jobs?q=ingeniero+industrial+supervisor&l=Aguascalientes&sort=date",
        "color": "#854F0B",
    },
    {
        "nombre": "Computrabajo — Supervisor Logística AGS",
        "url": "https://www.computrabajo.com.mx/trabajo-de-supervisor-de-logistica-en-aguascalientes",
        "color": "#3B6D11",
    },
    {
        "nombre": "Computrabajo — Almacén e Inventarios AGS",
        "url": "https://www.computrabajo.com.mx/trabajo-de-supervisor-de-almacen-en-aguascalientes",
        "color": "#3B6D11",
    },
    {
        "nombre": "LinkedIn — Supervisor Logística AGS",
        "url": "https://www.linkedin.com/jobs/search/?keywords=supervisor%20logistica%20almacen&location=Aguascalientes%2C%20Mexico&f_TPR=r86400&sortBy=DD",
        "color": "#0077B5",
    },
]

# ─────────────────────────────────────────────
#  PANEL HTML DE SEGUIMIENTO
# ─────────────────────────────────────────────
def generar_panel(archivo: str):
    fecha_gen = datetime.now().strftime("%d de %B de %Y, %H:%M")
    busq_js   = json.dumps(BUSQUEDAS, ensure_ascii=False)

    html = f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Poncho Job Hunter</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{{--bg:#F6F5F0;--surface:#fff;--border:#E2E0D8;--text:#1A1916;--muted:#7A7870;--accent:#185FA5;--accent-bg:#E6F1FB;--green:#3B6D11;--green-bg:#EAF3DE;--amber:#854F0B;--amber-bg:#FAEEDA;--red:#A32D2D;--r:10px;--rl:14px}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);font-size:14px;line-height:1.6}}
.topbar{{background:var(--surface);border-bottom:1px solid var(--border);padding:14px 28px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}}
.logo-title{{font-weight:600;font-size:15px;letter-spacing:-.3px}}
.logo-sub{{font-size:11px;color:var(--muted);margin-top:1px;font-family:'DM Mono',monospace}}
.topbar-actions{{display:flex;gap:8px}}
.btn{{padding:7px 14px;border-radius:var(--r);border:1px solid var(--border);background:var(--surface);font-family:'DM Sans',sans-serif;font-size:13px;cursor:pointer;color:var(--text);transition:background .15s}}
.btn:hover{{background:var(--bg)}}
.btn-primary{{background:var(--text);color:#fff;border-color:var(--text)}}
.btn-primary:hover{{background:#333}}
.stats{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:20px 28px}}
.stat{{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:16px 18px}}
.stat-label{{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;margin-bottom:6px}}
.stat-value{{font-size:28px;font-weight:600;letter-spacing:-1px;line-height:1}}
.stat-sub{{font-size:11px;color:var(--muted);margin-top:4px}}
.green{{color:var(--green)}}.blue{{color:var(--accent)}}.amber{{color:var(--amber)}}
.sec-title{{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;padding:0 28px 10px;font-family:'DM Mono',monospace}}
.busq-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;padding:0 28px 24px}}
.busq-card{{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:12px 14px;display:flex;align-items:center;gap:10px;cursor:pointer;text-decoration:none;color:var(--text);transition:border-color .15s}}
.busq-card:hover{{border-color:#aaa}}
.busq-dot{{width:10px;height:10px;border-radius:50%;flex-shrink:0}}
.busq-name{{font-size:12px;line-height:1.3}}
.filter-bar{{padding:0 28px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}}
.chip{{padding:5px 13px;border-radius:99px;border:1px solid var(--border);background:var(--surface);font-size:12px;cursor:pointer;color:var(--muted);transition:all .15s;user-select:none}}
.chip:hover{{border-color:#aaa;color:var(--text)}}
.chip.active{{background:var(--text);color:#fff;border-color:var(--text)}}
.sep{{width:1px;height:22px;background:var(--border);margin:0 4px}}
.search-input{{margin-left:auto;padding:5px 12px;border-radius:var(--r);border:1px solid var(--border);font-family:'DM Sans',sans-serif;font-size:13px;width:200px;outline:none}}
.search-input:focus{{border-color:var(--accent)}}
.add-bar{{padding:0 28px 16px;display:flex;gap:8px;flex-wrap:wrap}}
.add-input{{padding:7px 12px;border-radius:var(--r);border:1px solid var(--border);font-family:'DM Sans',sans-serif;font-size:13px;outline:none;flex:1;min-width:140px}}
.add-input:focus{{border-color:var(--accent)}}
.add-select{{padding:7px 10px;border-radius:var(--r);border:1px solid var(--border);font-family:'DM Sans',sans-serif;font-size:13px;background:var(--surface);color:var(--text)}}
.job-section{{padding:0 28px 32px}}
.sec-meta{{font-size:11px;color:var(--muted);margin-bottom:14px;font-family:'DM Mono',monospace}}
.job-grid{{display:flex;flex-direction:column;gap:8px}}
.job-card{{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:14px 16px;display:flex;gap:14px;align-items:flex-start;transition:box-shadow .15s}}
.job-card:hover{{box-shadow:0 2px 12px rgba(0,0,0,.06);border-color:#ccc}}
.score-badge{{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;flex-shrink:0;font-family:'DM Mono',monospace;text-align:center;line-height:1.2}}
.job-body{{flex:1;min-width:0}}
.job-title{{font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:2px}}
.job-company{{font-size:13px;color:var(--muted)}}
.job-tags{{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}}
.tag{{font-size:11px;padding:3px 8px;border-radius:5px;border:1px solid var(--border);color:var(--muted)}}
.tag.src{{border:none;font-weight:500}}
.job-actions{{display:flex;flex-direction:column;gap:6px;align-items:flex-end;flex-shrink:0}}
.estado-sel{{font-size:11px;padding:5px 8px;border-radius:var(--r);border:1px solid var(--border);background:var(--surface);color:var(--text);cursor:pointer;font-family:'DM Sans',sans-serif;max-width:130px}}
.btn-ver{{font-size:11px;padding:5px 12px;border-radius:var(--r);border:1px solid #85B7EB;background:var(--accent-bg);color:var(--accent);cursor:pointer;text-decoration:none;white-space:nowrap;display:inline-block}}
.nota-inp{{font-size:11px;padding:4px 8px;border-radius:var(--r);border:1px solid var(--border);background:var(--bg);width:130px;font-family:'DM Sans',sans-serif;color:var(--text)}}
.nota-inp:focus{{outline:none;border-color:var(--accent)}}
.btn-del{{font-size:20px;line-height:1;color:var(--muted);background:none;border:none;cursor:pointer;padding:0 2px}}
.btn-del:hover{{color:var(--red)}}
.empty{{text-align:center;padding:48px;color:var(--muted)}}
footer{{text-align:center;padding:20px;font-size:11px;color:var(--muted);border-top:1px solid var(--border);font-family:'DM Mono',monospace}}
.toast{{position:fixed;bottom:24px;right:24px;background:var(--text);color:#fff;padding:10px 18px;border-radius:var(--r);font-size:13px;opacity:0;transition:opacity .3s;pointer-events:none;z-index:999}}
.toast.show{{opacity:1}}
@media(max-width:640px){{.stats{{grid-template-columns:repeat(2,1fr)}}.topbar,.stats,.filter-bar,.job-section,.busq-grid,.add-bar,.sec-title{{padding-left:16px;padding-right:16px}}}}
</style>
</head>
<body>
<header class="topbar">
  <div>
    <div class="logo-title">Poncho Job Hunter</div>
    <div class="logo-sub">Aguascalientes · {fecha_gen}</div>
  </div>
  <div class="topbar-actions">
    <button class="btn" onclick="exportarCSV()">Exportar CSV</button>
    <button class="btn btn-primary" onclick="guardar()">Guardar todo</button>
  </div>
</header>

<div class="stats">
  <div class="stat"><div class="stat-label">Registradas</div><div class="stat-value" id="sTotal">0</div><div class="stat-sub">en tu panel</div></div>
  <div class="stat"><div class="stat-label">Aplicaciones</div><div class="stat-value blue" id="sAplicadas">0</div><div class="stat-sub">enviadas</div></div>
  <div class="stat"><div class="stat-label">Entrevistas</div><div class="stat-value green" id="sEntrevistas">0</div><div class="stat-sub">agendadas</div></div>
  <div class="stat"><div class="stat-label">Sin aplicar</div><div class="stat-value amber" id="sSinAplicar">0</div><div class="stat-sub">pendientes</div></div>
</div>

<p class="sec-title">Búsquedas rápidas — clic para abrir en el portal</p>
<div class="busq-grid" id="busqGrid"></div>

<p class="sec-title" style="padding-top:4px">Agregar vacante encontrada</p>
<div class="add-bar">
  <input class="add-input" id="inTitulo" placeholder="Título del puesto" />
  <input class="add-input" id="inEmpresa" placeholder="Empresa" />
  <input class="add-input" id="inLink" placeholder="Link de la vacante (opcional)" />
  <select class="add-select" id="inFuente">
    <option>OCC</option><option>Indeed</option><option>Computrabajo</option><option>LinkedIn</option><option>Otro</option>
  </select>
  <button class="btn btn-primary" onclick="agregar()">+ Agregar</button>
</div>

<div class="filter-bar">
  <span class="chip active" onclick="filtrar(this,'todas')">Todas</span>
  <span class="chip" onclick="filtrar(this,'sin_aplicar')">Sin aplicar</span>
  <span class="chip" onclick="filtrar(this,'aplicado')">Aplicado</span>
  <span class="chip" onclick="filtrar(this,'entrevista')">Entrevista</span>
  <span class="sep"></span>
  <span class="chip" onclick="filtrarF(this,'OCC')">OCC</span>
  <span class="chip" onclick="filtrarF(this,'Indeed')">Indeed</span>
  <span class="chip" onclick="filtrarF(this,'Computrabajo')">Computrabajo</span>
  <span class="chip" onclick="filtrarF(this,'LinkedIn')">LinkedIn</span>
  <input class="search-input" type="text" placeholder="Buscar…" oninput="buscar(this.value)">
</div>

<section class="job-section">
  <div class="sec-meta" id="secMeta">0 vacantes</div>
  <div class="job-grid" id="jobGrid"></div>
  <div class="empty" id="emptyMsg">
    <div style="font-size:28px;margin-bottom:10px">📋</div>
    Abre los portales de arriba, encuentra vacantes y agrégalas aquí para darles seguimiento.
  </div>
</section>

<footer>Poncho Job Hunter v3.0 · Alfonso Ramírez Castañeda · Aguascalientes, MX</footer>
<div class="toast" id="toast"></div>

<script>
const BUSQUEDAS={busq_js};
const FCOLORES={{OCC:'#185FA5',Indeed:'#854F0B',Computrabajo:'#3B6D11',LinkedIn:'#0077B5',Otro:'#5F5E5A'}};
// Carga desde localStorage (panel directo) — la extensión de Chrome
// usa chrome.storage.local; al abrir el panel en Chrome desde el script,
// el botón "Sincronizar extensión" trae esas vacantes aquí también.
let vacantes=JSON.parse(localStorage.getItem('poncho_v3')||'[]');
let fEstado='todas',fFuente=null,fBusq='';

const bg=document.getElementById('busqGrid');
BUSQUEDAS.forEach(b=>{{
  const a=document.createElement('a');
  a.className='busq-card';a.href=b.url;a.target='_blank';
  a.innerHTML=`<div class="busq-dot" style="background:${{b.color}}"></div><span class="busq-name">${{b.nombre}}</span>`;
  bg.appendChild(a);
}});

function render(){{
  const grid=document.getElementById('jobGrid');
  grid.innerHTML='';let vis=0;const bl=fBusq.toLowerCase();
  vacantes.forEach((v,i)=>{{
    if(fEstado!=='todas'&&v.estado!==fEstado)return;
    if(fFuente&&v.fuente!==fFuente)return;
    if(fBusq&&!(v.titulo+v.empresa).toLowerCase().includes(bl))return;
    vis++;
    const estados=['sin_aplicar','aplicado','entrevista','rechazado','descartado'];
    const opts=estados.map(e=>`<option value="${{e}}" ${{v.estado===e?'selected':''}}>${{e.replace('_',' ')}}</option>`).join('');
    const clr=FCOLORES[v.fuente]||'#5F5E5A';
    const card=document.createElement('div');
    card.className='job-card';
    card.innerHTML=`
      <div class="score-badge" style="background:${{clr}}22;color:${{clr}}">${{v.fuente.slice(0,4)}}</div>
      <div class="job-body">
        <div class="job-title">${{v.titulo}}</div>
        <div class="job-company">${{v.empresa||'—'}}</div>
        <div class="job-tags">
          <span class="tag src" style="background:${{clr}}22;color:${{clr}}">${{v.fuente}}</span>
          <span class="tag">${{v.fecha||''}}</span>
          ${{v.estado==='entrevista'?'<span class="tag" style="background:#EAF3DE;color:#3B6D11;border:none">Entrevista</span>':''}}
          ${{v.estado==='aplicado'?'<span class="tag" style="background:#E6F1FB;color:#185FA5;border:none">Aplicado</span>':''}}
        </div>
      </div>
      <div class="job-actions">
        <button class="btn-del" onclick="del(${{i}})">×</button>
        <select class="estado-sel" onchange="setEstado(${{i}},this.value)">${{opts}}</select>
        ${{v.link?`<a class="btn-ver" href="${{v.link}}" target="_blank">Ver ↗</a>`:''}}
        <input class="nota-inp" type="text" placeholder="Notas…" value="${{v.notas||''}}" oninput="setNota(${{i}},this.value)">
      </div>`;
    grid.appendChild(card);
  }});
  document.getElementById('emptyMsg').style.display=vis===0?'block':'none';
  document.getElementById('secMeta').textContent=`${{vis}} vacante${{vis!==1?'s':''}}`;
  stats();
}}

function stats(){{
  document.getElementById('sTotal').textContent=vacantes.length;
  document.getElementById('sAplicadas').textContent=vacantes.filter(v=>v.estado==='aplicado').length;
  document.getElementById('sEntrevistas').textContent=vacantes.filter(v=>v.estado==='entrevista').length;
  document.getElementById('sSinAplicar').textContent=vacantes.filter(v=>v.estado==='sin_aplicar').length;
}}

function agregar(){{
  const t=document.getElementById('inTitulo').value.trim();
  if(!t){{toast('Escribe el título');return;}}
  vacantes.unshift({{titulo:t,empresa:document.getElementById('inEmpresa').value.trim(),link:document.getElementById('inLink').value.trim(),fuente:document.getElementById('inFuente').value,estado:'sin_aplicar',notas:'',fecha:new Date().toLocaleDateString('es-MX')}});
  save(false);
  ['inTitulo','inEmpresa','inLink'].forEach(id=>document.getElementById(id).value='');
  render();toast('✓ Vacante agregada');
}}

function del(i){{if(!confirm('¿Eliminar?'))return;vacantes.splice(i,1);save(false);render();}}
function setEstado(i,v){{vacantes[i].estado=v;save(false);stats();}}
function setNota(i,v){{vacantes[i].notas=v;}}
function save(t=true){{localStorage.setItem('poncho_v3',JSON.stringify(vacantes));if(t)toast('✓ Guardado');}}
function filtrar(el,v){{document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');fEstado=v;fFuente=null;render();}}
function filtrarF(el,v){{document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));el.classList.add('active');fFuente=v;fEstado='todas';render();}}
function buscar(v){{fBusq=v;render();}}
function exportarCSV(){{
  const cols=['titulo','empresa','fuente','estado','fecha','notas','link'];
  const rows=[cols.join(','),...vacantes.map(v=>cols.map(c=>`"${{String(v[c]||'').replace(/"/g,'""')}}"`).join(','))];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([rows.join('\\n')],{{type:'text/csv;charset=utf-8;'}}));
  a.download=`vacantes_${{new Date().toISOString().slice(0,10)}}.csv`;a.click();toast('✓ CSV descargado');
}}
function toast(msg){{const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500);}}
render();
</script>
</body>
</html>"""

    Path(archivo).write_text(html, encoding="utf-8")
    print(f"  ✅ Panel generado: {archivo}")


CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

def abrir_en_chrome(urls: list):
    """Abre todas las URLs en Chrome, sin importar el navegador predeterminado."""
    import subprocess, os
    # Verificar que Chrome existe
    if not os.path.exists(CHROME_PATH):
        print(f"  ⚠️  No encontré Chrome en {CHROME_PATH}")
        print("     Edita la variable CHROME_PATH al inicio del script.")
        # Fallback al navegador predeterminado
        for url in urls:
            webbrowser.open(url)
        return
    # Abrir todas las URLs en una sola ventana de Chrome con múltiples pestañas
    subprocess.Popen([CHROME_PATH] + urls)
    print(f"  ✅ Abriendo {len(urls)} pestañas en Chrome…")

def abrir_busquedas():
    print("\n  Abriendo búsquedas en Chrome…")
    urls = [b["url"] for b in BUSQUEDAS]
    for b in BUSQUEDAS:
        print(f"     → {b['nombre']}")
    abrir_en_chrome(urls)


def exportar_excel_vacio(archivo: str):
    try:
        import pandas as pd
        cols = ["Vacante", "Empresa", "Fuente", "Estado", "Fecha", "Notas", "Link"]
        pd.DataFrame(columns=cols).to_excel(archivo, index=False)
        print(f"  ✅ Excel listo: {archivo}")
    except ImportError:
        pass


if __name__ == "__main__":
    print("\n" + "="*52)
    print("  PONCHO JOB HUNTER MAX  v3.0")
    print(f"  {datetime.now().strftime('%A %d %B %Y, %H:%M')}")
    print("="*52)

    fecha_hoy    = datetime.now().strftime("%Y-%m-%d")
    archivo_html = f"vacantes_{fecha_hoy}.html"
    archivo_xlsx = f"vacantes_{fecha_hoy}.xlsx"

    print("\nGenerando panel de seguimiento…")
    generar_panel(archivo_html)
    exportar_excel_vacio(archivo_xlsx)

    print("\nAbriendo panel y portales en Chrome…")
    abrir_busquedas()
    # Abrir también el panel en Chrome
    import os
    panel_abs = str(Path(archivo_html).resolve())
    if os.path.exists(CHROME_PATH):
        import subprocess
        subprocess.Popen([CHROME_PATH, panel_abs])
    else:
        try:
            os.startfile(panel_abs)
        except Exception:
            pass

    print(f"\n¡Todo listo, Alfonso!")
    print(f"  1. Revisa las pestanas que se abrieron (OCC, Indeed, etc.)")
    print(f"  2. Cuando encuentres algo interesante, abre {archivo_html}")
    print(f"     y agrega la vacante con el formulario de arriba.")
    print(f"  3. El panel guarda tu seguimiento automaticamente.\n")
