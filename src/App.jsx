import { useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Bell,
  CalendarDays, Check, ChevronDown, ChevronRight, ClipboardList,
  FileText, HeartPulse, LayoutDashboard, Menu, Package, Plus,
  Search, ShieldCheck, Stethoscope, Syringe, Users, X
} from 'lucide-react';

const navigation = [
  { title: 'Principal', items: [{ label: 'Panel general', icon: LayoutDashboard }] },
  { title: 'Enfermería', items: [
    { label: 'Atenciones', icon: Stethoscope },
    { label: 'Accidentes laborales', icon: AlertTriangle },
    { label: 'Curaciones y primeros auxilios', icon: HeartPulse },
    { label: 'Referencias médicas', icon: FileText },
  ]},
  { title: 'Suministros', items: [
    { label: 'Inventario', icon: Package },
    { label: 'Movimientos', icon: ArrowUpFromLine },
  ]},
  { title: 'Administración', items: [
    { label: 'Colaboradores', icon: Users },
    { label: 'Reportes', icon: ClipboardList },
  ]},
];

const initialStock = [
  { id: 1, name: 'Acetaminofén 500 mg', category: 'Analgésicos', lot: 'AC-2401', expiry: '2027-04-30', stock: 420, min: 100, unit: 'tabletas' },
  { id: 2, name: 'Ibuprofeno 400 mg', category: 'Antiinflamatorios', lot: 'IB-2318', expiry: '2027-06-30', stock: 85, min: 100, unit: 'tabletas' },
  { id: 3, name: 'Solución salina 0.9% 1000 ml', category: 'Sueros', lot: 'SS-0907', expiry: '2027-01-31', stock: 32, min: 15, unit: 'bolsas' },
  { id: 4, name: 'Guantes de nitrilo', category: 'Insumos médicos', lot: 'GN-5540', expiry: '2029-02-28', stock: 18, min: 40, unit: 'cajas' },
  { id: 5, name: 'Alcohol 70%', category: 'Antisépticos', lot: 'AL-1092', expiry: '2028-08-31', stock: 24, min: 10, unit: 'frascos' },
];

function App() {
  const [active, setActive] = useState('Panel general');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [stock, setStock] = useState(initialStock);
  const [showMovement, setShowMovement] = useState(false);
  const [movementType, setMovementType] = useState('Entrada');
  const [selectedProduct, setSelectedProduct] = useState('1');
  const [quantity, setQuantity] = useState('1');
  const [notice, setNotice] = useState('');

  const filteredStock = useMemo(() => stock.filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase()) ||
    item.lot.toLowerCase().includes(query.toLowerCase())
  ), [stock, query]);

  const lowStock = stock.filter(item => item.stock <= item.min).length;
  const totalUnits = stock.reduce((sum, item) => sum + item.stock, 0);

  function saveMovement(event) {
    event.preventDefault();
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount <= 0) {
      setNotice('Ingresa una cantidad válida.');
      return;
    }
    const product = stock.find(item => item.id === Number(selectedProduct));
    if (!product) return;
    if (movementType === 'Salida' && amount > product.stock) {
      setNotice('La cantidad supera las existencias disponibles.');
      return;
    }
    setStock(current => current.map(item => item.id === product.id
      ? { ...item, stock: movementType === 'Entrada' ? item.stock + amount : item.stock - amount }
      : item
    ));
    setShowMovement(false);
    setNotice(`${movementType} registrada en la demostración: ${amount} ${product.unit} de ${product.name}.`);
    setQuantity('1');
  }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><HeartPulse size={22} strokeWidth={2.4} /></div>
          <div><strong>CayoSalud</strong><span>AGROINDUSTRIAS CAYO BLANCO</span></div>
          <button className="icon-button close-menu" onClick={() => setMobileOpen(false)} aria-label="Cerrar menú"><X size={19}/></button>
        </div>
        <div className="workspace"><span className="workspace-dot" /> Entorno de demostración <ChevronDown size={14}/></div>
        <nav className="nav">
          {navigation.map(group => <div className="nav-group" key={group.title}>
            <p className="nav-heading">{group.title}</p>
            {group.items.map(item => {
              const Icon = item.icon;
              return <button key={item.label} className={`nav-link ${active === item.label ? 'active' : ''}`} onClick={() => { setActive(item.label); setMobileOpen(false); }}>
                <Icon size={18}/><span>{item.label}</span>{active === item.label && <span className="active-dot"/>}
              </button>;
            })}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note"><ShieldCheck size={17}/><span>Acceso controlado<br/><b>Datos protegidos</b></span></div>
          <div className="profile"><div className="avatar">EN</div><div><b>Enfermería</b><span>Usuario operativo</span></div><ChevronDown size={16}/></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button menu-trigger" onClick={() => setMobileOpen(true)} aria-label="Abrir menú"><Menu size={21}/></button><span className="breadcrumb">CayoSalud <ChevronRight size={14}/> <b>{active}</b></span></div>
          <div className="topbar-right"><span className="today"><CalendarDays size={16}/> {new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium' }).format(new Date())}</span><button className="icon-button notification" aria-label="Notificaciones"><Bell size={19}/><i/></button><div className="top-avatar">EN</div></div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div><div className="eyebrow">SISTEMA DE GESTIÓN DE ENFERMERÍA</div><h1>{active === 'Panel general' ? 'Panel general' : active}</h1><p>Control y seguimiento de la salud ocupacional en Cayo Blanco.</p></div>
            <div className="welcome-actions"><button className="button button-secondary" onClick={() => { setMovementType('Entrada'); setShowMovement(true); }}><Plus size={17}/> Registrar movimiento</button><button className="button button-primary" onClick={() => setActive('Atenciones')}><Plus size={17}/> Nueva atención</button></div>
          </div>

          {notice && <div className="notice"><Check size={17}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={16}/></button></div>}

          <section className="stats-grid">
            <article className="stat-card"><div className="stat-top"><span>Productos registrados</span><span className="stat-icon mint"><Package size={19}/></span></div><strong>{stock.length}</strong><small>Productos de muestra</small></article>
            <article className="stat-card"><div className="stat-top"><span>Unidades disponibles</span><span className="stat-icon blue"><Activity size={19}/></span></div><strong>{totalUnits.toLocaleString('es-HN')}</strong><small>Existencias de demostración</small></article>
            <article className="stat-card"><div className="stat-top"><span>Inventario bajo</span><span className="stat-icon amber"><AlertTriangle size={19}/></span></div><strong>{lowStock}</strong><small>Productos en nivel de alerta</small></article>
            <article className="stat-card"><div className="stat-top"><span>Atenciones registradas</span><span className="stat-icon violet"><Stethoscope size={19}/></span></div><strong>—</strong><small>Pendiente de conexión a base de datos</small></article>
          </section>

          <section className="content-grid">
            <article className="panel inventory-panel">
              <div className="panel-heading"><div><h2>Inventario médico</h2><p>Resumen de productos y existencias por lote</p></div><button className="text-button" onClick={() => setActive('Inventario')}>Ver inventario <ChevronRight size={16}/></button></div>
              <div className="table-tools"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar producto, categoría o lote..." /></div><button className="filter-button"><span>Todos los productos</span><ChevronDown size={15}/></button></div>
              <div className="table-wrap"><table><thead><tr><th>PRODUCTO</th><th>LOTE</th><th>VENCIMIENTO</th><th>EXISTENCIAS</th><th>ESTADO</th></tr></thead><tbody>
                {filteredStock.map(item => <tr key={item.id}><td><b>{item.name}</b><small>{item.category}</small></td><td><span className="lot">{item.lot}</span></td><td>{new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium' }).format(new Date(item.expiry + 'T12:00:00'))}</td><td><b>{item.stock}</b> <span className="unit">{item.unit}</span></td><td>{item.stock <= item.min ? <span className="status status-low">Stock bajo</span> : <span className="status status-ok">Disponible</span>}</td></tr>)}
                {filteredStock.length === 0 && <tr><td colSpan="5" className="empty">No se encontraron productos.</td></tr>}
              </tbody></table></div>
              <div className="panel-foot"><span>Mostrando {filteredStock.length} de {stock.length} productos de ejemplo</span><button onClick={() => setShowMovement(true)}>Gestionar movimientos <ChevronRight size={15}/></button></div>
            </article>
            <aside className="right-column">
              <article className="panel quick-panel"><div className="panel-heading"><div><h2>Accesos rápidos</h2><p>Registros frecuentes</p></div></div>
                <button className="quick-action" onClick={() => {setMovementType('Entrada');setShowMovement(true);}}><span className="quick-icon green"><ArrowDownToLine size={18}/></span><span><b>Registrar entrada</b><small>Ingreso de medicamentos e insumos</small></span><ChevronRight size={17}/></button>
                <button className="quick-action" onClick={() => {setMovementType('Salida');setShowMovement(true);}}><span className="quick-icon orange"><ArrowUpFromLine size={18}/></span><span><b>Registrar salida</b><small>Entrega o consumo de productos</small></span><ChevronRight size={17}/></button>
                <button className="quick-action" onClick={() => setActive('Accidentes laborales')}><span className="quick-icon red"><AlertTriangle size={18}/></span><span><b>Reportar accidente</b><small>Registrar un incidente laboral</small></span><ChevronRight size={17}/></button>
                <button className="quick-action" onClick={() => setActive('Curaciones y primeros auxilios')}><span className="quick-icon purple"><Syringe size={18}/></span><span><b>Primeros auxilios</b><small>Registrar procedimiento o curación</small></span><ChevronRight size={17}/></button>
              </article>
              <article className="tip-card"><div className="tip-icon"><ShieldCheck size={20}/></div><div><b>Control por fecha de vencimiento</b><p>El sistema priorizará los lotes próximos a vencer (FEFO) y permitirá seleccionar otro lote cuando sea necesario.</p></div></article>
            </aside>
          </section>
          <footer className="footer"><span>© {new Date().getFullYear()} CayoSalud · Agroindustrias Cayo Blanco</span><span>Versión inicial · Entorno de demostración</span></footer>
        </div>
      </main>

      {showMovement && <div className="modal-backdrop" onMouseDown={e => {if (e.target === e.currentTarget) setShowMovement(false);}}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="movement-title">
        <div className="modal-head"><div><span className="eyebrow">INVENTARIO MÉDICO</span><h2 id="movement-title">Registrar movimiento</h2><p>Completa los datos del movimiento de prueba.</p></div><button className="icon-button" onClick={() => setShowMovement(false)} aria-label="Cerrar"><X size={19}/></button></div>
        <form onSubmit={saveMovement}>
          <label>Tipo de movimiento</label><div className="choice-row"><button type="button" className={movementType === 'Entrada' ? 'choice selected' : 'choice'} onClick={() => setMovementType('Entrada')}><ArrowDownToLine size={17}/> Entrada</button><button type="button" className={movementType === 'Salida' ? 'choice selected' : 'choice'} onClick={() => setMovementType('Salida')}><ArrowUpFromLine size={17}/> Salida</button></div>
          <label htmlFor="product">Producto y lote</label><select id="product" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>{stock.map(item => <option key={item.id} value={item.id}>{item.name} · {item.lot} · {item.stock} {item.unit}</option>)}</select>
          <label htmlFor="quantity">Cantidad</label><input id="quantity" type="number" min="1" step="1" value={quantity} onChange={e => setQuantity(e.target.value)} required/>
          <div className="modal-note"><ShieldCheck size={16}/><span>Demostración local: los cambios no se guardan en una base de datos.</span></div>
          <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setShowMovement(false)}>Cancelar</button><button type="submit" className="button button-primary">Guardar movimiento</button></div>
        </form>
      </section></div>}
    </div>
  );
}

export default App;