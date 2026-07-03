const ADMIN_PASSWORD = "OB2026";
let uploadedImageUrls = [], selectedFiles = [], coloresVariantes = [], editColoresVariantes = [], editNuevosColores = [], colorImagesUrls = {};
let ultimoPedidoTimestamp = null;
if (Notification.permission !== 'denied' && Notification.permission !== 'granted') Notification.requestPermission();

function reproducirBip() { try { const a = new (window.AudioContext||window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value=800; o.type='square'; g.gain.value=0.3; o.start(); setTimeout(()=>{o.stop();a.close();},200); } catch(e) {} }

function iniciarVerificacionPedidos() { setInterval(async () => { try { const s = await db.collection('pedidos').orderBy('fechaPedido','desc').limit(1).get(); if (!s.empty) { const p = s.docs[0].data(), t = p.fechaPedido; if (ultimoPedidoTimestamp && t && t.seconds > ultimoPedidoTimestamp.seconds) { reproducirBip(); if (Notification.permission==='granted') new Notification('Nuevo Pedido', { body: `${p.producto} - $${(parseFloat(p.total)||0).toLocaleString('es-CO')}`, icon: 'https://via.placeholder.com/64' }); document.title = 'NUEVO PEDIDO'; setTimeout(()=>{document.title='Admin - Variedades OB';},3000); if (document.getElementById('tab-pedidos').classList.contains('active')) { loadPedidos(); cargarDashboard(); } } if (t) ultimoPedidoTimestamp = t; } } catch(e) {} }, 10000); }

if (localStorage.getItem('adminAuth')==='true') { document.getElementById('loginScreen').style.display='none'; document.getElementById('adminPanel').style.display='block'; const lastTab = localStorage.getItem('lastAdminTab') || 'productos'; setTimeout(() => { document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active')); document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active')); const tabBtn = document.querySelector(`[onclick="openTab('${lastTab}')"]`); const tabContent = document.getElementById(`tab-${lastTab}`); if (tabBtn) tabBtn.classList.add('active'); if (tabContent) tabContent.classList.add('active'); if (lastTab === 'productos') loadProducts(); if (lastTab === 'pedidos') { loadPedidos(); cargarDashboard(); } if (lastTab === 'pagos') cargarConfigPagos(); if (lastTab === 'logo') { loadLogo(); cargarWhatsApp(); cargarConfigTienda(); } }, 300); }

function login() { if(document.getElementById('adminPassword').value===ADMIN_PASSWORD){ localStorage.setItem('adminAuth','true'); document.getElementById('loginScreen').style.display='none'; document.getElementById('adminPanel').style.display='block'; loadProducts(); loadLogo(); } else { document.getElementById('loginError').style.display='block'; } }
function logout() { localStorage.removeItem('adminAuth'); localStorage.removeItem('lastAdminTab'); localStorage.removeItem('adminFilterCategory'); location.reload(); }
document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&document.getElementById('loginScreen').style.display!=='none') login(); });

function openTab(tabName) { localStorage.setItem('lastAdminTab', tabName); document.querySelectorAll('.tab-content').forEach(t=>t.classList.remove('active')); document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active')); const tab = document.getElementById(`tab-${tabName}`); if(tab) tab.classList.add('active'); if(event.target) event.target.classList.add('active'); if(tabName==='productos') loadProducts(); if(tabName==='pedidos') { loadPedidos(); cargarDashboard(); } if(tabName==='pagos') cargarConfigPagos(); if(tabName==='logo') { loadLogo(); cargarWhatsApp(); cargarConfigTienda(); } }
function filtrarPorFechas() { loadPedidos(); cargarDashboard(); }

function zoomImagen(url) { const m=document.createElement('div'); m.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.9);z-index:9999;display:flex;align-items:center;justify-content:center;cursor:zoom-out;'; m.innerHTML=`<img src="${url}" style="max-width:95%;max-height:95%;object-fit:contain;"><button onclick="this.parentElement.remove()" style="position:absolute;top:20px;right:20px;background:red;color:white;border:none;width:40px;height:40px;border-radius:50%;font-size:1.5rem;">X</button>`; m.onclick=function(){this.remove();}; document.body.appendChild(m); }

// ========== AGREGAR PRODUCTO ==========
function addVarianteColor() {
    const c = document.getElementById('variantesContainer'), i = coloresVariantes.length;
    coloresVariantes.push({ nombre:'', imagenes:[], opciones:{ marcas:[], materiales:[], alturas:[], anchos:[], cantidades:[] } });
    colorImagesUrls[i] = [];
    const d = document.createElement('div'); d.className='variante-item'; d.id=`variante-${i}`;
    d.innerHTML = `
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
            <input type="text" class="color-name" placeholder="Nombre del color (Ej: Negro)" style="flex:1;" onchange="coloresVariantes[${i}].nombre=this.value">
            <button type="button" class="btn btn-red btn-sm" onclick="removeVariante(${i})">X</button>
        </div>
        <div class="upload-area" onclick="document.getElementById('colorImages-${i}').click()" style="margin-top:8px;"><p>📸 Click para fotos</p><input type="file" id="colorImages-${i}" accept="image/*" multiple style="display:none;" onchange="uploadColorImages(${i},this.files)"></div>
        <div class="images-preview" id="preview-${i}"></div>
        <div class="progress-bar" id="progress-${i}"><div class="progress-fill"></div></div>
        <div class="sortable-images" id="sortable-${i}"></div>
        <div style="margin-top:10px;padding:10px;background:#fff;border-radius:8px;border:1px solid #ddd;"><h5>🏷️ Marcas</h5><div id="opcionesMarca-${i}"></div><button class="btn btn-green btn-sm" onclick="addOpcionColor(${i},'marca')">+ Marca</button></div>
        <div style="margin-top:8px;padding:10px;background:#fff;border-radius:8px;border:1px solid #ddd;"><h5>🪵 Materiales</h5><div id="opcionesMaterial-${i}"></div><button class="btn btn-green btn-sm" onclick="addOpcionColor(${i},'material')">+ Material</button></div>
        <div style="margin-top:8px;padding:10px;background:#fff;border-radius:8px;border:1px solid #ddd;"><h5>📏 Alturas</h5><div id="opcionesAltura-${i}"></div><button class="btn btn-green btn-sm" onclick="addOpcionColor(${i},'altura')">+ Altura</button></div>
        <div style="margin-top:8px;padding:10px;background:#fff;border-radius:8px;border:1px solid #ddd;"><h5>↔️ Anchos</h5><div id="opcionesAncho-${i}"></div><button class="btn btn-green btn-sm" onclick="addOpcionColor(${i},'ancho')">+ Ancho</button></div>
        <div style="margin-top:8px;padding:10px;background:#fff;border-radius:8px;border:1px solid #ddd;"><h5>📦 Cantidades</h5><div id="opcionesCantidad-${i}"></div><button class="btn btn-green btn-sm" onclick="addOpcionColor(${i},'cantidad')">+ Cantidad</button></div>
    `;
    c.appendChild(d);
}

function addOpcionColor(colorIndex, tipo) {
    const container = document.getElementById(`opciones${tipo.charAt(0).toUpperCase()+tipo.slice(1)}-${colorIndex}`);
    if(!container) return;
    const div = document.createElement('div'); div.className='feature-row'; div.style.margin='3px 0';
    div.innerHTML = `<input type="text" class="opcion-${tipo}-nombre" placeholder="Nombre" style="flex:1;"><input type="number" class="opcion-${tipo}-precio" placeholder="Precio" style="flex:1;" value="0"><button type="button" class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button>`;
    container.appendChild(div);
}

function removeVariante(i) { coloresVariantes.splice(i,1); delete colorImagesUrls[i]; const e=document.getElementById(`variante-${i}`); if(e) e.remove(); }
async function uploadColorImages(i, files) { if(!files||files.length===0) return; const pb=document.getElementById(`progress-${i}`), pf=pb?pb.querySelector('.progress-fill'):null; if(pb) pb.style.display='block'; if(!colorImagesUrls[i]) colorImagesUrls[i]=[]; for(let j=0;j<files.length;j++){ if(pf) pf.style.width=`${((j+1)/files.length)*100}%`; try{ const fd=new FormData(); fd.append('image',files[j]); const r=await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,{method:'POST',body:fd}); const d=await r.json(); if(d.success) colorImagesUrls[i].push(d.data.url); } catch(e){} } actualizarPreviewAgregar(i); setTimeout(()=>{if(pb)pb.style.display='none';if(pf)pf.style.width='0%';},1000); showAlert('success',`${files.length} imagenes subidas`); }
function actualizarPreviewAgregar(i) { const p=document.getElementById(`preview-${i}`); if(!p) return; const urls=colorImagesUrls[i]||[]; p.innerHTML=urls.map(u=>`<div class="image-preview-item"><img src="${u}" onclick="zoomImagen('${u}')" style="cursor:zoom-in;"></div>`).join(''); const s=document.getElementById(`sortable-${i}`); if(s&&urls.length>0) s.innerHTML='<small>Ordenar:</small>'+urls.map((u,j)=>`<div class="image-container" style="display:inline-block;margin:5px;"><img src="${u}" style="width:60px;height:60px;object-fit:contain;cursor:zoom-in;" onclick="zoomImagen('${u}')"><div class="image-actions">${j>0?`<button class="btn-move" onclick="moverImagenAgregar(${i},${j},'up')">Arriba</button>`:''}${j<urls.length-1?`<button class="btn-move" onclick="moverImagenAgregar(${i},${j},'down')">Abajo</button>`:''}<button class="btn-move" onclick="eliminarImagenAgregar(${i},${j})" style="color:red;">X</button></div></div>`).join(''); }
function moverImagenAgregar(i,j,d) { const imgs=colorImagesUrls[i]; if(!imgs) return; if(d==='up'&&j>0) [imgs[j],imgs[j-1]]=[imgs[j-1],imgs[j]]; else if(d==='down'&&j<imgs.length-1) [imgs[j],imgs[j+1]]=[imgs[j+1],imgs[j]]; actualizarPreviewAgregar(i); }
function eliminarImagenAgregar(i,j) { if(confirm('Eliminar?')){ colorImagesUrls[i].splice(j,1); actualizarPreviewAgregar(i); } }
function addFeature() { const c=document.getElementById('featuresContainer'); const d=document.createElement('div'); d.className='feature-row'; d.innerHTML=`<input type="text" class="feature-input" placeholder="Nueva caracteristica"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button>`; c.appendChild(d); }
async function uploadToImgBB(file) { const fd=new FormData(); fd.append('image',file); const r=await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,{method:'POST',body:fd}); const d=await r.json(); if(d.success) return d.data.url; throw new Error('Error'); }
async function uploadLogo() { const f=document.getElementById('logoFile').files[0]; if(!f) return; const pb=document.getElementById('logoProgress'), pf=pb.querySelector('.progress-fill'); pb.style.display='block'; pf.style.width='50%'; try{ const url=await uploadToImgBB(f); pf.style.width='100%'; await db.collection('settings').doc('company').set({logoUrl:url,name:'Variedades OB'},{merge:true}); document.getElementById('currentLogo').src=url; document.getElementById('currentLogo').style.display='block'; showAlert('success','Logo subido!'); } catch(e){ showAlert('error','Error'); } finally { setTimeout(()=>{pb.style.display='none';pf.style.width='0%';},1000); } }

async function saveProduct() {
    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value) || 0;
    const descuento = parseInt(document.getElementById('productDescuento').value) || 0;
    const destacado = document.getElementById('productDestacado').checked;
    const novedad = document.getElementById('productNovedad').checked;
    const description = document.getElementById('productDescription').value.trim();
    
    if (!name || !category || !price || !description) { showAlert('error','Llena todos los campos obligatorios'); return; }
    
    coloresVariantes.forEach((color, index) => {
        color.imagenes = [...(colorImagesUrls[index] || [])];
        if (!color.opciones) color.opciones = { marcas:[], materiales:[], alturas:[], anchos:[], cantidades:[] };
        ['marca','material','altura','ancho','cantidad'].forEach(tipo => {
            const container = document.getElementById(`opciones${tipo.charAt(0).toUpperCase()+tipo.slice(1)}-${index}`);
            const key = tipo + 's';
            color.opciones[key] = [];
            if (container) {
                const nombres = container.querySelectorAll(`.opcion-${tipo}-nombre`);
                const precios = container.querySelectorAll(`.opcion-${tipo}-precio`);
                nombres.forEach((inp, i) => {
                    const nombre = inp.value.trim();
                    const precioAd = parseFloat(precios[i]?.value) || 0;
                    if (nombre) color.opciones[key].push({ nombre, precio: precioAd });
                });
            }
        });
    });
    
    const validas = coloresVariantes.filter(v => v.nombre && v.imagenes && v.imagenes.length > 0);
    if (validas.length === 0) { showAlert('error','Agrega al menos un color con imágenes'); return; }
    
    const btn = document.getElementById('saveButton'); btn.disabled = true; btn.textContent = 'Guardando...';
    try {
        const fi = document.querySelectorAll('.feature-input'), features = Array.from(fi).map(i=>i.value.trim()).filter(v=>v!==''), img = validas[0].imagenes[0];
        await db.collection('products').add({name, category, price, descuento, destacado, novedad, description, features, colores:validas, imageUrl:img, createdAt:firebase.firestore.FieldValue.serverTimestamp()});
        showAlert('success','Producto guardado!');
        document.getElementById('productName').value=''; document.getElementById('productCategory').value=''; document.getElementById('productPrice').value=''; document.getElementById('productDescuento').value='0'; document.getElementById('productDestacado').checked=false; document.getElementById('productNovedad').checked=false; document.getElementById('productDescription').value=''; document.getElementById('variantesContainer').innerHTML='';
        coloresVariantes=[]; colorImagesUrls={}; document.getElementById('featuresContainer').innerHTML=`<div class="feature-row"><input type="text" class="feature-input" placeholder="Ej: Material: Algodon"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button></div>`;
        loadProducts();
    } catch(e) { showAlert('error','Error: '+e.message); } finally { btn.disabled = false; btn.textContent = 'Guardar Producto'; }
}

// ========== PRODUCTOS ==========
async function loadProducts() { try { const s=await db.collection('products').orderBy('createdAt','desc').get(), l=document.getElementById('productsList'); if(s.empty){ l.innerHTML='<p style="color:#999;">No hay productos</p>'; return; } window.allProducts=[]; s.forEach(d=>{ window.allProducts.push({id:d.id,...d.data()}); }); actualizarFiltroCategorias(); const sc=localStorage.getItem('adminFilterCategory'); if(sc) document.getElementById('filterCategory').value=sc; mostrarProductos(window.allProducts); if(sc) filterProductsList(); } catch(e){ l.innerHTML='<p style="color:red;">Error</p>'; } }
function actualizarFiltroCategorias() { const cats=[...new Set(window.allProducts.map(p=>p.category))]; const s=document.getElementById('filterCategory'); if(s) s.innerHTML='<option value="">Todas</option>'+cats.sort().map(c=>`<option value="${c}">${c}</option>`).join(''); }
function mostrarProductos(productos) { const l=document.getElementById('productsList'); if(productos.length===0){ l.innerHTML='<p style="color:#999;">No se encontraron</p>'; return; } l.innerHTML=productos.map(p=>{ const cc=p.colores?p.colores.length:1; return `<div class="product-item"><img src="${p.imageUrl||'https://via.placeholder.com/60'}" onerror="this.src='https://via.placeholder.com/60'"><div class="product-item-info"><strong>${p.name}</strong><small>${p.category} - $${parseFloat(p.price).toLocaleString('es-CO')} | ${cc} color(es)</small>${p.descuento?`<small style="color:#FF6B00;">Desc: ${p.descuento}%</small>`:''}<div>${p.destacado?'<span style="background:#FF6B00;color:white;padding:2px 8px;border-radius:5px;">Destacado</span> ':''}${p.novedad?'<span style="background:#3b82f6;color:white;padding:2px 8px;border-radius:5px;">Novedad</span>':''}</div></div><div style="display:flex;gap:5px;"><button class="btn btn-green btn-sm" onclick="openEditModal('${p.id}')">Editar</button><button class="btn btn-red btn-sm" onclick="deleteProduct('${p.id}')">X</button></div></div>`; }).join(''); }
function filterProductsList() { const s=document.getElementById('searchProducts').value.toLowerCase(), c=document.getElementById('filterCategory').value; let f=window.allProducts||[]; if(c) f=f.filter(p=>p.category===c); if(s) f=f.filter(p=>p.name.toLowerCase().includes(s)||p.category.toLowerCase().includes(s)); localStorage.setItem('adminFilterCategory',c); mostrarProductos(f); }
async function deleteProduct(id) { if(!confirm('Eliminar?')) return; try{ await db.collection('products').doc(id).delete(); showAlert('success','Eliminado'); loadProducts(); } catch(e){ showAlert('error','Error'); } }

// ========== EDITAR PRODUCTO ==========
async function openEditModal(id) { try { const d=await db.collection('products').doc(id).get(); if(!d.exists){ showAlert('error','No encontrado'); return; } const p=d.data(); document.getElementById('editProductId').value=id; document.getElementById('editProductName').value=p.name||''; document.getElementById('editProductCategory').value=p.category||''; document.getElementById('editProductPrice').value=p.price||0; document.getElementById('editProductDescuento').value=p.descuento||0; document.getElementById('editProductDestacado').checked=p.destacado||false; document.getElementById('editProductNovedad').checked=p.novedad||false; document.getElementById('editProductDescription').value=p.description||''; const fc=document.getElementById('editFeaturesContainer'); fc.innerHTML=''; if(p.features&&p.features.length>0) p.features.forEach(f=>{ const div=document.createElement('div'); div.className='feature-row'; div.innerHTML=`<input type="text" class="edit-feature-input" value="${f}"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button>`; fc.appendChild(div); }); else fc.innerHTML=`<div class="feature-row"><input type="text" class="edit-feature-input" placeholder="Caracteristica"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button></div>`; editColoresVariantes=p.colores?JSON.parse(JSON.stringify(p.colores)):[]; editNuevosColores=[]; renderColoresEdit(); document.getElementById('editNuevoColorContainer').innerHTML=''; document.getElementById('editModal').style.display='flex'; } catch(e){ showAlert('error','Error al cargar'); } }

function renderColoresEdit() {
    const c = document.getElementById('editColoresTallasContainer'); if(!c) return; c.innerHTML='';
    if(editColoresVariantes.length>0) editColoresVariantes.forEach((co,i)=>{
        const div = document.createElement('div'); div.className='color-edit-item'; div.id=`edit-color-${i}`;
        let opcionesHTML = '';
        const tipos = [
            { key:'marca', emoji:'🏷️', label:'Marcas', plural:'marcas' },
            { key:'material', emoji:'🪵', label:'Materiales', plural:'materiales' },
            { key:'altura', emoji:'📏', label:'Alturas', plural:'alturas' },
            { key:'ancho', emoji:'↔️', label:'Anchos', plural:'anchos' },
            { key:'cantidad', emoji:'📦', label:'Cantidades', plural:'cantidades' }
        ];
        tipos.forEach(t => {
            const ops = co.opciones ? (co.opciones[t.plural] || []) : [];
            opcionesHTML += `
                <div style="margin-top:6px;padding:8px;background:#fff;border-radius:6px;border:1px solid #ddd;">
                    <h5>${t.emoji} ${t.label}</h5>
                    <div id="editOpciones${t.key.charAt(0).toUpperCase()+t.key.slice(1)}-${i}">
                        ${ops.map((op,j)=>`<div class="feature-row" style="margin:2px 0;"><input type="text" class="edit-opcion-${t.key}-nombre" value="${op.nombre}" style="flex:1;"><input type="number" class="edit-opcion-${t.key}-precio" value="${op.precio||0}" style="flex:1;"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button></div>`).join('')}
                    </div>
                    <button class="btn btn-green btn-sm" onclick="addEditOpcionColor(${i},'${t.key}')">+</button>
                </div>`;
        });
        div.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><input type="text" value="${co.nombre}" placeholder="Nombre del color" style="flex:1;font-weight:bold;" onchange="editColoresVariantes[${i}].nombre=this.value"><button class="btn btn-red btn-sm" onclick="eliminarColorEdit(${i})">Eliminar</button></div><div class="color-edit-images" id="edit-images-${i}">${co.imagenes.map((img,j)=>`<div class="image-container"><img src="${img}" onclick="zoomImagen('${img}')" style="cursor:zoom-in;"><div class="image-actions">${j>0?`<button class="btn-move" onclick="moverImagenEdit(${i},${j},'up')">Arriba</button>`:''}${j<co.imagenes.length-1?`<button class="btn-move" onclick="moverImagenEdit(${i},${j},'down')">Abajo</button>`:''}<button class="btn-move" onclick="eliminarImagenEdit(${i},${j})" style="color:red;">X</button></div></div>`).join('')}</div><div class="upload-area" onclick="document.getElementById('editColorImages-${i}').click()" style="margin-top:8px;padding:10px;"><small>Agregar mas fotos</small><input type="file" id="editColorImages-${i}" accept="image/*" multiple style="display:none;" onchange="uploadEditColorImages(${i},this.files)"></div><div class="progress-bar" id="editProgress-${i}"><div class="progress-fill"></div></div>${opcionesHTML}`;
        c.appendChild(div);
    }); else c.innerHTML='<p style="color:#999;">No hay colores</p>';
}

function addEditOpcionColor(colorIndex, tipo) {
    const container = document.getElementById(`editOpciones${tipo.charAt(0).toUpperCase()+tipo.slice(1)}-${colorIndex}`);
    if(!container) return;
    const div = document.createElement('div'); div.className='feature-row'; div.style.margin='2px 0';
    div.innerHTML = `<input type="text" class="edit-opcion-${tipo}-nombre" placeholder="Nombre" style="flex:1;"><input type="number" class="edit-opcion-${tipo}-precio" placeholder="Precio" style="flex:1;" value="0"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button>`;
    container.appendChild(div);
}

function addNuevoColorEdit() {
    const c = document.getElementById('editNuevoColorContainer'), i = editNuevosColores.length;
    editNuevosColores.push({ nombre:'', imagenes:[], opciones:{ marcas:[], materiales:[], alturas:[], anchos:[], cantidades:[] } });
    const d = document.createElement('div'); d.className='variante-item'; d.id=`edit-nuevo-${i}`;
    let opsHTML = '';
    const tipos = [
        { key:'marca', emoji:'🏷️', label:'Marcas' }, { key:'material', emoji:'🪵', label:'Materiales' },
        { key:'altura', emoji:'📏', label:'Alturas' }, { key:'ancho', emoji:'↔️', label:'Anchos' }, { key:'cantidad', emoji:'📦', label:'Cantidades' }
    ];
    tipos.forEach(t => { opsHTML += `<div style="margin-top:6px;padding:8px;background:#fff;border-radius:6px;border:1px solid #ddd;"><h5>${t.emoji} ${t.label}</h5><div id="editNuevoOpciones${t.key.charAt(0).toUpperCase()+t.key.slice(1)}-${i}"></div><button class="btn btn-green btn-sm" onclick="addEditNuevoOpcion(${i},'${t.key}')">+</button></div>`; });
    d.innerHTML = `<div style="display:flex;gap:10px;align-items:center;"><input type="text" class="edit-nuevo-color-name" placeholder="Nombre del color" style="flex:1;" onchange="if(editNuevosColores[${i}])editNuevosColores[${i}].nombre=this.value"><button class="btn btn-red btn-sm" onclick="this.parentElement.parentElement.remove();editNuevosColores.splice(${i},1)">X</button></div><div class="upload-area" onclick="document.getElementById('editNuevoColorImages-${i}').click()" style="margin-top:8px;"><p>📸 Click para fotos</p><input type="file" id="editNuevoColorImages-${i}" accept="image/*" multiple style="display:none;" onchange="uploadEditNuevoColorImages(${i},this.files)"></div><div class="images-preview" id="editNuevoPreview-${i}"></div>${opsHTML}`;
    c.appendChild(d);
}

function addEditNuevoOpcion(colorIndex, tipo) {
    const container = document.getElementById(`editNuevoOpciones${tipo.charAt(0).toUpperCase()+tipo.slice(1)}-${colorIndex}`);
    if(!container) return;
    const div = document.createElement('div'); div.className='feature-row'; div.style.margin='2px 0';
    div.innerHTML = `<input type="text" class="edit-nuevo-opcion-${tipo}-nombre" placeholder="Nombre" style="flex:1;"><input type="number" class="edit-nuevo-opcion-${tipo}-precio" placeholder="Precio" style="flex:1;" value="0"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button>`;
    container.appendChild(div);
}

function eliminarColorEdit(i) { if(confirm('Eliminar?')){ editColoresVariantes.splice(i,1); renderColoresEdit(); } }
function closeEditModal() { document.getElementById('editModal').style.display='none'; }
function addEditFeature() { const c=document.getElementById('editFeaturesContainer'); const d=document.createElement('div'); d.className='feature-row'; d.innerHTML=`<input type="text" class="edit-feature-input" placeholder="Nueva"><button class="btn btn-red btn-sm" onclick="this.parentElement.remove()">X</button>`; c.appendChild(d); }
async function uploadEditColorImages(i,files) { if(!files||files.length===0) return; for(let j=0;j<files.length;j++){ try{ const fd=new FormData(); fd.append('image',files[j]); const r=await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,{method:'POST',body:fd}); const d=await r.json(); if(d.success) editColoresVariantes[i].imagenes.push(d.data.url); } catch(e){} } actualizarVistaEdit(i); showAlert('success',`${files.length} imagenes agregadas`); }
async function uploadEditNuevoColorImages(i,files) { if(!files||files.length===0) return; const urls=[]; for(let j=0;j<files.length;j++){ try{ const fd=new FormData(); fd.append('image',files[j]); const r=await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,{method:'POST',body:fd}); const d=await r.json(); if(d.success) urls.push(d.data.url); } catch(e){} } if(editNuevosColores[i]) editNuevosColores[i].imagenes=urls; const p=document.getElementById(`editNuevoPreview-${i}`); if(p) p.innerHTML=urls.map(u=>`<div class="image-preview-item"><img src="${u}" onclick="zoomImagen('${u}')" style="cursor:zoom-in;"></div>`).join(''); }
function moverImagenEdit(i,j,d) { const imgs=editColoresVariantes[i].imagenes; if(d==='up'&&j>0) [imgs[j],imgs[j-1]]=[imgs[j-1],imgs[j]]; else if(d==='down'&&j<imgs.length-1) [imgs[j],imgs[j+1]]=[imgs[j+1],imgs[j]]; actualizarVistaEdit(i); }
function eliminarImagenEdit(i,j) { if(confirm('Eliminar?')){ editColoresVariantes[i].imagenes.splice(j,1); actualizarVistaEdit(i); } }
function actualizarVistaEdit(i) { const c=document.getElementById(`edit-images-${i}`); if(!c) return; const co=editColoresVariantes[i]; c.innerHTML=co.imagenes.map((img,j)=>`<div class="image-container"><img src="${img}" onclick="zoomImagen('${img}')" style="cursor:zoom-in;"><div class="image-actions">${j>0?`<button class="btn-move" onclick="moverImagenEdit(${i},${j},'up')">Arriba</button>`:''}${j<co.imagenes.length-1?`<button class="btn-move" onclick="moverImagenEdit(${i},${j},'down')">Abajo</button>`:''}<button class="btn-move" onclick="eliminarImagenEdit(${i},${j})" style="color:red;">X</button></div></div>`).join(''); }

async function updateProduct() {
    const id = document.getElementById('editProductId').value, name = document.getElementById('editProductName').value.trim(), category = document.getElementById('editProductCategory').value.trim(), price = parseFloat(document.getElementById('editProductPrice').value)||0, descuento = parseInt(document.getElementById('editProductDescuento').value)||0, destacado = document.getElementById('editProductDestacado').checked, novedad = document.getElementById('editProductNovedad').checked, description = document.getElementById('editProductDescription').value.trim();
    if(!name||!category||!price||!description){ showAlert('error','Llena todos los campos'); return; }
    const fi = document.querySelectorAll('.edit-feature-input'), features = Array.from(fi).map(i=>i.value.trim()).filter(v=>v!=='');
    
    ['marca','material','altura','ancho','cantidad'].forEach(tipo => {
        const key = tipo + 's';
        editColoresVariantes.forEach((color, index) => {
            if (!color.opciones) color.opciones = {};
            color.opciones[key] = [];
            const container = document.getElementById(`editOpciones${tipo.charAt(0).toUpperCase()+tipo.slice(1)}-${index}`);
            if (container) {
                const nombres = container.querySelectorAll(`.edit-opcion-${tipo}-nombre`);
                const precios = container.querySelectorAll(`.edit-opcion-${tipo}-precio`);
                nombres.forEach((inp, i) => { const nombre = inp.value.trim(); const precioAd = parseFloat(precios[i]?.value)||0; if(nombre) color.opciones[key].push({nombre, precio:precioAd}); });
            }
        });
        editNuevosColores.forEach((color, index) => {
            if (!color.opciones) color.opciones = {};
            color.opciones[key] = [];
            const container = document.getElementById(`editNuevoOpciones${tipo.charAt(0).toUpperCase()+tipo.slice(1)}-${index}`);
            if (container) {
                const nombres = container.querySelectorAll(`.edit-nuevo-opcion-${tipo}-nombre`);
                const precios = container.querySelectorAll(`.edit-nuevo-opcion-${tipo}-precio`);
                nombres.forEach((inp, i) => { const nombre = inp.value.trim(); const precioAd = parseFloat(precios[i]?.value)||0; if(nombre) color.opciones[key].push({nombre, precio:precioAd}); });
            }
        });
    });
    
    const nv = editNuevosColores.filter(c=>c.nombre&&c.imagenes.length>0), todos = [...editColoresVariantes, ...nv];
    if(todos.length===0){ showAlert('error','Debe haber al menos un color'); return; }
    try { await db.collection('products').doc(id).update({name,category,price,descuento,destacado,novedad,description,features,colores:todos,imageUrl:todos[0].imagenes[0]}); showAlert('success','Actualizado!'); closeEditModal(); loadProducts(); } catch(e){ showAlert('error','Error: '+e.message); }
}

// ========== PEDIDOS ==========
async function loadPedidos() { try { const s=await db.collection('pedidos').orderBy('fechaPedido','desc').get(), l=document.getElementById('pedidosList'); if(s.empty){ l.innerHTML='<p style="color:#999;">No hay pedidos</p>'; return; } const fd=document.getElementById('fechaDesde')?.value, fh=document.getElementById('fechaHasta')?.value; let pedidos=[]; s.docs.forEach(d=>pedidos.push({id:d.id,...d.data()})); if(fd||fh) pedidos=pedidos.filter(p=>{ if(!p.fechaPedido) return true; const f=new Date(p.fechaPedido.seconds*1000); f.setHours(0,0,0,0); if(fd&&fh) return f>=new Date(fd+'T00:00:00')&&f<=new Date(fh+'T23:59:59'); if(fd) return f>=new Date(fd+'T00:00:00'); return f<=new Date(fh+'T23:59:59'); }); if(pedidos.length===0){ l.innerHTML='<p style="color:#999;">No hay pedidos en este periodo</p>'; return; } l.innerHTML=pedidos.map(p=>{ const f=p.fechaPedido?new Date(p.fechaPedido.seconds*1000).toLocaleString('es-CO'):'Sin fecha', ec=p.estado==='pendiente'?'#f59e0b':p.estado==='confirmado'?'#10b981':'#6b7280', tl=(p.cliente?.telefono||'').replace(/\+/g,''); const ph=(p.producto||'Sin producto').split(', ').map(pr=>`• ${pr}`).join('<br>'); return `<div class="pedido-item"><div class="pedido-header"><strong>${p.producto||'Sin producto'}</strong><span class="pedido-estado" style="background:${ec};">${p.estado}</span></div><div class="pedido-body"><div style="background:#f8f9fa;padding:10px;border-radius:8px;margin:5px 0;"><strong>Productos:</strong><br>${ph}</div>${p.color?`<p><strong>Color:</strong> ${p.color}</p>`:''}${p.opciones?`<p><strong>Opciones:</strong> ${p.opciones}</p>`:''}<p><strong>Valor:</strong> $${(parseFloat(p.precio)||0).toLocaleString('es-CO')}</p><p><strong>Cantidad:</strong> ${p.cantidad||1}</p><p><strong>Total:</strong> <span style="color:#FF6B00;font-weight:bold;">$${(parseFloat(p.total)||0).toLocaleString('es-CO')}</span></p><p><strong>Pago:</strong> ${p.metodoPago}</p><hr><p><strong>Cliente:</strong> ${p.cliente?.nombre||'N/A'}</p><p><strong>Tel:</strong> ${p.cliente?.telefono||'N/A'}</p><p><strong>Dir:</strong> ${p.cliente?.direccion||''}, ${p.cliente?.ciudad||''}</p>${p.cliente?.nota?`<p><strong>Nota:</strong> ${p.cliente.nota}</p>`:''}<p style="color:#999;font-size:0.85rem;"><strong>Fecha:</strong> ${f}</p></div><div class="pedido-actions"><a href="https://wa.me/${tl}" target="_blank" class="btn btn-green btn-sm">Contactar</a><button class="btn btn-green btn-sm" onclick="openEditPedidoModal('${p.id}')">Editar</button><button class="btn btn-green btn-sm" onclick="cambiarEstado('${p.id}','confirmado')">Confirmar</button><button class="btn btn-red btn-sm" onclick="cambiarEstado('${p.id}','cancelado')">Cancelar</button><button class="btn btn-red btn-sm" onclick="eliminarPedido('${p.id}')" style="background:#991b1b;">Eliminar</button></div></div>`; }).join(''); } catch(e){} }
async function cambiarEstado(id,e) { try{ await db.collection('pedidos').doc(id).update({estado:e}); showAlert('success',`Pedido ${e}`); loadPedidos(); cargarDashboard(); } catch(e){ showAlert('error','Error'); } }
async function eliminarPedido(id) { if(!confirm('Eliminar?')) return; try{ await db.collection('pedidos').doc(id).delete(); showAlert('success','Eliminado'); loadPedidos(); cargarDashboard(); } catch(e){ showAlert('error','Error'); } }
async function openEditPedidoModal(id) { try{ const d=await db.collection('pedidos').doc(id).get(); if(!d.exists) return; const p=d.data(); document.getElementById('editPedidoId').value=id; document.getElementById('editPedidoProducto').value=p.producto||''; document.getElementById('editPedidoColor').value=p.color||''; document.getElementById('editPedidoTalla').value=p.opciones||p.talla||''; document.getElementById('editPedidoCantidad').value=p.cantidad||1; document.getElementById('editPedidoPrecio').value=p.precio||0; document.getElementById('editPedidoTotal').value=p.total||p.precio||0; document.getElementById('editPedidoMetodo').value=p.metodoPago||'Nequi'; document.getElementById('editPedidoEstado').value=p.estado||'pendiente'; document.getElementById('editPedidoClienteNombre').value=p.cliente?p.cliente.nombre||'':''; document.getElementById('editPedidoClienteTelefono').value=p.cliente?p.cliente.telefono||'':''; document.getElementById('editPedidoClienteDireccion').value=p.cliente?p.cliente.direccion||'':''; document.getElementById('editPedidoClienteCiudad').value=p.cliente?p.cliente.ciudad||'':''; document.getElementById('editPedidoClienteNota').value=p.cliente?p.cliente.nota||'':''; document.getElementById('editPedidoModal').style.display='flex'; } catch(e){} }
function closeEditPedidoModal() { document.getElementById('editPedidoModal').style.display='none'; }
async function updatePedido() { const id=document.getElementById('editPedidoId').value, data={ producto:document.getElementById('editPedidoProducto').value.trim(), color:document.getElementById('editPedidoColor').value.trim(), opciones:document.getElementById('editPedidoTalla').value.trim(), cantidad:parseInt(document.getElementById('editPedidoCantidad').value)||1, precio:parseFloat(document.getElementById('editPedidoPrecio').value)||0, total:parseFloat(document.getElementById('editPedidoTotal').value)||0, metodoPago:document.getElementById('editPedidoMetodo').value, estado:document.getElementById('editPedidoEstado').value, cliente:{ nombre:document.getElementById('editPedidoClienteNombre').value.trim(), telefono:document.getElementById('editPedidoClienteTelefono').value.trim(), direccion:document.getElementById('editPedidoClienteDireccion').value.trim(), ciudad:document.getElementById('editPedidoClienteCiudad').value.trim(), nota:document.getElementById('editPedidoClienteNota').value.trim() } }; if(!data.producto||!data.cliente.nombre){ showAlert('error','Llena los campos'); return; } try{ await db.collection('pedidos').doc(id).update(data); showAlert('success','Actualizado!'); closeEditPedidoModal(); loadPedidos(); cargarDashboard(); } catch(e){ showAlert('error','Error'); } }

// ========== DASHBOARD ==========
async function cargarDashboard() { try { const h=new Date(); h.setHours(0,0,0,0); const im=new Date(h.getFullYear(),h.getMonth(),1); const fd=document.getElementById('fechaDesde')?.value, fh=document.getElementById('fechaHasta')?.value; const s=await db.collection('pedidos').get(); let ph=0,pm=0,vm=0,pe=0; s.forEach(d=>{ const p=d.data(); if(p.estado==='pendiente') pe++; if(p.fechaPedido){ const f=new Date(p.fechaPedido.seconds*1000); if(f>=h) ph++; if(f>=im){ pm++; if(p.estado==='confirmado') vm+=(p.total||p.precio||0); } } }); if(fd||fh){ let pmF=0,vmF=0; s.forEach(d=>{ const p=d.data(); if(p.fechaPedido){ const f=new Date(p.fechaPedido.seconds*1000); const dD=fd?new Date(fd+'T00:00:00'):null, dH=fh?new Date(fh+'T23:59:59'):null; if((!dD||f>=dD)&&(!dH||f<=dH)){ pmF++; if(p.estado==='confirmado') vmF+=(p.total||p.precio||0); } } }); if(document.getElementById('dashMes')) document.getElementById('dashMes').textContent=pmF; if(document.getElementById('dashTotal')) document.getElementById('dashTotal').textContent='$'+vmF.toLocaleString('es-CO'); } else { if(document.getElementById('dashMes')) document.getElementById('dashMes').textContent=pm; if(document.getElementById('dashTotal')) document.getElementById('dashTotal').textContent='$'+vm.toLocaleString('es-CO'); } if(document.getElementById('dashHoy')) document.getElementById('dashHoy').textContent=ph; if(document.getElementById('dashPendientes')) document.getElementById('dashPendientes').textContent=pe; } catch(e){} }

// ========== PDF ==========
async function descargarPDF() { try { const fd=document.getElementById('fechaDesde').value, fh=document.getElementById('fechaHasta').value; const s=await db.collection('pedidos').orderBy('fechaPedido','desc').get(); if(s.empty){ showAlert('error','No hay pedidos'); return; } const tp=[]; s.docs.forEach(d=>tp.push({id:d.id,...d.data()})); let fl=tp; if(fd||fh) fl=tp.filter(p=>{ if(!p.fechaPedido) return true; const f=new Date(p.fechaPedido.seconds*1000); f.setHours(0,0,0,0); if(fd&&fh) return f>=new Date(fd+'T00:00:00')&&f<=new Date(fh+'T23:59:59'); if(fd) return f>=new Date(fd+'T00:00:00'); return f<=new Date(fh+'T23:59:59'); }); const co=fl.filter(p=>p.estado==='confirmado'), pe=fl.filter(p=>p.estado!=='confirmado'); const {jsPDF}=window.jspdf; const doc=new jsPDF(); let y=20; doc.setFontSize(18); doc.setTextColor(255,107,0); doc.text('VARIEDADES OB',14,y); y+=8; doc.setFontSize(11); doc.setTextColor(100); doc.text('Reporte de Ventas',14,y); y+=6; doc.text('Fecha: '+new Date().toLocaleDateString('es-CO'),14,y); if(fd||fh){ y+=6; doc.text('Filtro: '+(fd?'Desde '+new Date(fd+'T00:00:00').toLocaleDateString('es-CO')+' ':'')+(fh?'Hasta '+new Date(fh+'T00:00:00').toLocaleDateString('es-CO'):''),14,y); } y+=5; doc.line(14,y,196,y); y+=8; doc.setFontSize(12); doc.setTextColor(26,26,46); doc.text('RESUMEN',14,y); y+=7; doc.setFontSize(10); doc.text(`Total: ${fl.length} | Confirmados: ${co.length} | Pendientes: ${pe.length}`,14,y); y+=10; if(co.length>0){ let tc=0; const rows=co.map(p=>{ const f=p.fechaPedido?new Date(p.fechaPedido.seconds*1000).toLocaleDateString('es-CO'):'Sin fecha', t=p.total||p.precio; tc+=t; return[f,p.producto,p.color||'-',p.opciones||p.talla||'-',p.cantidad||1,`$${(parseFloat(p.precio)||0).toLocaleString('es-CO')}`,`$${(parseFloat(t)||0).toLocaleString('es-CO')}`,p.metodoPago,p.cliente.nombre]; }); doc.autoTable({startY:y,head:[['Fecha','Producto','Color','Opciones','Cant.','Valor','Total','Pago','Cliente']],body:rows,styles:{fontSize:7},headStyles:{fillColor:[16,185,129],textColor:255}}); y=doc.lastAutoTable.finalY+8; doc.setFontSize(12); doc.setTextColor(16,185,129); doc.text(`TOTAL: $${tc.toLocaleString('es-CO')}`,14,y); } const pg=doc.internal.getNumberOfPages(); for(let i=1;i<=pg;i++){ doc.setPage(i); doc.setFontSize(8); doc.setTextColor(150); doc.text('Variedades OB - '+new Date().toLocaleString('es-CO'),14,285); } doc.save('VariedadesOB_Reporte.pdf'); showAlert('success','Reporte descargado!'); } catch(e){ showAlert('error','Error al generar PDF'); } }

// ========== PAGOS ==========
async function cargarConfigPagos() { try{ const d=await db.collection('settings').doc('pagos').get(); if(d.exists){ const dt=d.data(); document.getElementById('configNequiNumero').value=dt.nequiNumero||''; document.getElementById('configNequiTitular').value=dt.nequiTitular||''; document.getElementById('configDaviplataNumero').value=dt.daviplataNumero||''; document.getElementById('configDaviplataTitular').value=dt.daviplataTitular||''; document.getElementById('configBanco1').value=dt.banco1||'Bancolombia'; document.getElementById('configCuenta1').value=dt.cuenta1||''; document.getElementById('configTipoCuenta1').value=dt.tipoCuenta1||'Ahorros'; document.getElementById('configTitular1').value=dt.titular1||''; document.getElementById('configBanco2').value=dt.banco2||''; document.getElementById('configCuenta2').value=dt.cuenta2||''; document.getElementById('configTipoCuenta2').value=dt.tipoCuenta2||'Ahorros'; document.getElementById('configTitular2').value=dt.titular2||''; } } catch(e){} }
async function guardarConfigPagos() { const data={ nequiNumero:document.getElementById('configNequiNumero').value.trim(), nequiTitular:document.getElementById('configNequiTitular').value.trim(), daviplataNumero:document.getElementById('configDaviplataNumero').value.trim(), daviplataTitular:document.getElementById('configDaviplataTitular').value.trim(), banco1:document.getElementById('configBanco1').value, cuenta1:document.getElementById('configCuenta1').value.trim(), tipoCuenta1:document.getElementById('configTipoCuenta1').value, titular1:document.getElementById('configTitular1').value.trim(), banco2:document.getElementById('configBanco2').value, cuenta2:document.getElementById('configCuenta2').value.trim(), tipoCuenta2:document.getElementById('configTipoCuenta2').value, titular2:document.getElementById('configTitular2').value.trim() }; try{ await db.collection('settings').doc('pagos').set(data); showAlert('success','Configuracion guardada!'); } catch(e){ showAlert('error','Error'); } }

// ========== TIENDA ==========
async function cargarConfigTienda() { try{ const d=await db.collection('settings').doc('company').get(); if(d.exists){ const dt=d.data(); if(document.getElementById('configTiendaNombre')) document.getElementById('configTiendaNombre').value=dt.tiendaNombre||'Variedades OB'; if(document.getElementById('configTiendaEslogan')) document.getElementById('configTiendaEslogan').value=dt.tiendaEslogan||''; if(document.getElementById('configBannerTexto')) document.getElementById('configBannerTexto').value=dt.bannerTexto||''; if(document.getElementById('configBannerBoton')) document.getElementById('configBannerBoton').value=dt.bannerBoton||'Ver Productos'; if(document.getElementById('configColorPrincipal')) document.getElementById('configColorPrincipal').value=dt.colorPrincipal||'#FF6B00'; if(document.getElementById('configColorSecundario')) document.getElementById('configColorSecundario').value=dt.colorSecundario||'#1a1a2e'; if(dt.bannerUrl){ const b=document.getElementById('currentBanner'); if(b){ b.src=dt.bannerUrl; b.style.display='block'; } } } } catch(e){} }
async function guardarConfigTienda() { const n=document.getElementById('configTiendaNombre').value.trim(), e=document.getElementById('configTiendaEslogan').value.trim(); try{ await db.collection('settings').doc('company').set({tiendaNombre:n,tiendaEslogan:e},{merge:true}); showAlert('success','Guardado!'); } catch(e){ showAlert('error','Error'); } }
async function uploadBanner() { const f=document.getElementById('bannerFile').files[0]; if(!f) return; try{ const url=await uploadToImgBB(f); await db.collection('settings').doc('company').set({bannerUrl:url},{merge:true}); document.getElementById('currentBanner').src=url; document.getElementById('currentBanner').style.display='block'; showAlert('success','Banner subido!'); } catch(e){ showAlert('error','Error'); } }
async function guardarBanner() { const t=document.getElementById('configBannerTexto').value.trim(), b=document.getElementById('configBannerBoton').value.trim(); try{ await db.collection('settings').doc('company').set({bannerTexto:t,bannerBoton:b},{merge:true}); showAlert('success','Guardado!'); } catch(e){ showAlert('error','Error'); } }
async function guardarColores() { const p=document.getElementById('configColorPrincipal').value, s=document.getElementById('configColorSecundario').value; try{ await db.collection('settings').doc('company').set({colorPrincipal:p,colorSecundario:s},{merge:true}); showAlert('success','Colores guardados!'); } catch(e){ showAlert('error','Error'); } }
async function cargarWhatsApp() { try{ const d=await db.collection('settings').doc('company').get(); if(d.exists&&d.data().whatsapp){ document.getElementById('configWhatsApp').value=d.data().whatsapp; document.getElementById('currentWhatsApp').textContent=d.data().whatsapp; } else { document.getElementById('currentWhatsApp').textContent=WHATSAPP_EMPRESA||'No configurado'; } } catch(e){} }
async function guardarWhatsApp() { const w=document.getElementById('configWhatsApp').value.trim(); if(!w){ showAlert('error','Ingresa un numero'); return; } try{ await db.collection('settings').doc('company').set({whatsapp:w},{merge:true}); document.getElementById('currentWhatsApp').textContent=w; showAlert('success','Guardado!'); } catch(e){ showAlert('error','Error'); } }
async function loadLogo() { try{ const d=await db.collection('settings').doc('company').get(); if(d.exists&&d.data().logoUrl){ const l=document.getElementById('currentLogo'); if(l){ l.src=d.data().logoUrl; l.style.display='block'; } } } catch(e){} }
function showAlert(type, message) { const id=type==='success'?'alertSuccess':'alertError'; const a=document.getElementById(id); if(a){ a.textContent=message; a.style.display='block'; setTimeout(()=>{a.style.display='none';},3000); } }

loadProducts(); loadLogo(); iniciarVerificacionPedidos();