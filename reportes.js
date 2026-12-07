const centro = [-12.0667,-75.2049], zoom = 14;
const map = L.map('map').setView(centro,zoom);
const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
const carto = estilo => L.tileLayer(`https://{s}.basemaps.cartocdn.com/${estilo}/{z}/{x}/{y}{r}.png`,{maxZoom:19,attribution:'&copy; OpenStreetMap contributors &copy; CARTO'});
const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics and GIS User Community'});
L.control.layers({'OpenStreetMap':osm,'Claro':carto('light_all'),'Oscuro':carto('dark_all'),'Satelital':sat}).addTo(map);
L.control.scale({imperial:false}).addTo(map);
const tipos={Bache:{color:'#f59e0b',icono:'⚠'},Fuga:{color:'#38bdf8',icono:'💧'},Luminaria:{color:'#a78bfa',icono:'💡'}};
const reportes=[['01','Bache',-12.0650,-75.2050,'Alta','Atendido'],['02','Fuga',-12.0680,-75.2030,'Alta','Pendiente'],['03','Luminaria',-12.0700,-75.2055,'Media','Pendiente'],['04','Bache',-12.0760,-75.2120,'Baja','Pendiente'],['05','Fuga',-12.0520,-75.2200,'Media','Pendiente'],['06','Luminaria',-12.0610,-75.2040,'Baja','Pendiente']].map(([id,tipo,lat,lng,prioridad,estado])=>({id,tipo,lat,lng,prioridad,estado}));
const grupo=L.featureGroup().addTo(map), marcadores=new Map();
const $=id=>document.getElementById(id);
function agregarMarcador(r){const t=tipos[r.tipo];const icon=L.divIcon({className:'',html:`<div class="pin" style="background:${t.color};width:36px;height:36px">${t.icono}</div>`,iconSize:[36,36],iconAnchor:[18,18],popupAnchor:[0,-18]});const m=L.marker([r.lat,r.lng],{icon,title:`${r.id} ${r.tipo}`}).addTo(grupo).bindPopup(`<b>Reporte ${r.id} · ${r.tipo}</b><br>Prioridad: ${r.prioridad}<br>Estado: ${r.estado}<br>Latitud: ${r.lat.toFixed(6)}<br>Longitud: ${r.lng.toFixed(6)}`);marcadores.set(r.id,m);return m;}
let siguienteId = 7;
function eliminarReporte(id){
 const i=reportes.findIndex(r=>r.id===id);
 if(i===-1 || !confirm(`¿Eliminar la incidencia ${id}?`)) return;
 grupo.removeLayer(marcadores.get(id));
 marcadores.delete(id);
 reportes.splice(i,1);
 actualizar();
 $('mensaje').textContent=`Reporte ${id} eliminado correctamente.`;
}
function actualizar(){
 $('total').textContent=reportes.length;
 for(const [tipo,id] of [['Bache','baches'],['Fuga','fugas'],['Luminaria','luminarias']]) $(id).textContent=reportes.filter(r=>r.tipo===tipo).length;
 $('list').replaceChildren();
 if(!reportes.length) $('list').textContent='No hay incidencias registradas.';
 reportes.forEach(r=>{
  const fila=document.createElement('div'); fila.className='report-row';
  const b=document.createElement('button'); b.className='report';
  b.textContent=`${tipos[r.tipo].icono} ${r.id} · ${r.tipo} — ${r.prioridad}`;
  b.onclick=()=>{map.setView([r.lat,r.lng],17);marcadores.get(r.id).openPopup()};
  const eliminar=document.createElement('button'); eliminar.className='delete-report'; eliminar.textContent='×';
  eliminar.title=`Eliminar incidencia ${r.id}`; eliminar.setAttribute('aria-label',eliminar.title);
  eliminar.onclick=()=>eliminarReporte(r.id);
  fila.append(b,eliminar); $('list').append(fila);
 });
}
reportes.forEach(agregarMarcador);actualizar();
let registrando=false;function modo(activo){registrando=activo;$('registrar').setAttribute('aria-pressed',String(activo));$('registrar').textContent=activo?'Cancelar registro':'＋ Registrar en mapa';map.getContainer().style.cursor=activo?'crosshair':'';}
$('registrar').onclick=()=>{if(registrando){modo(false);$('mensaje').textContent='Registro cancelado.';return}if(!tipos[$('tipo').value]){$('mensaje').textContent='Primero selecciona un tipo.';return}modo(true);$('mensaje').textContent='Haz clic en el mapa para ubicar el reporte.';};
map.on('click',e=>{if(!registrando)return;const tipo=$('tipo').value;if(!tipos[tipo]){modo(false);$('mensaje').textContent='Selecciona un tipo válido.';return}const r={id:String(siguienteId++).padStart(2,'0'),tipo,lat:e.latlng.lat,lng:e.latlng.lng,prioridad:'Por definir',estado:'Pendiente'};reportes.push(r);agregarMarcador(r).openPopup();actualizar();modo(false);$('mensaje').textContent=`Reporte ${r.id} registrado correctamente.`;});
$('todos').onclick=()=>{if(reportes.length)map.fitBounds(grupo.getBounds(),{padding:[45,45],maxZoom:17});else $('mensaje').textContent='No hay reportes para encuadrar.';};$('inicio').onclick=()=>map.flyTo(centro,zoom,{duration:1.3});
const leyenda=L.control({position:'bottomright'});leyenda.onAdd=()=>{const d=L.DomUtil.create('div','legend');d.innerHTML='<b>Tipo de incidencia</b><br>⚠ Bache<br>💧 Fuga<br>💡 Luminaria';return d};leyenda.addTo(map);
