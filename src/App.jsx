import { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import logoAsset from '../Logo.png';
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowUpFromLine, CalendarDays, Check,
  ChevronRight, ClipboardList, FileText, HeartPulse, LayoutDashboard, LogOut,
  Menu, Package, Plus, Search, ShieldCheck, Stethoscope, Users, X
} from 'lucide-react';
import { supabase } from './lib/supabase.js';

const localDateTime = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,16); };
const dateLabel = (value) => value ? new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium' }).format(new Date(value)) : '—';
const nurseSections = [
  { label: 'Panel de Enfermería', icon: LayoutDashboard },
  { label: 'Atenciones', icon: Stethoscope },
  { label: 'Colaboradores', icon: Users },
  { label: 'Inventario médico', icon: Package },
  { label: 'Accidentes laborales', icon: AlertTriangle },
  { label: 'Referencias médicas', icon: FileText },
  { label: 'Reportes operativos', icon: ClipboardList },
];
const hrSections = [
  { label: 'Panel de RR. HH.', icon: LayoutDashboard },
  { label: 'Directorio de colaboradores', icon: Users },
  { label: 'Consulta de atenciones', icon: Stethoscope },
  { label: 'Consulta de accidentes', icon: AlertTriangle },
  { label: 'Consulta de referencias', icon: FileText },
  { label: 'Reportes administrativos', icon: ClipboardList },
  { label: 'Carga de inventario', icon: Package },
];

function Login({ onLogin }) {
  const [username, setUsername] = useState('ENFERMERIA');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const account = {
      ENFERMERIA: 'enfermeria@cayosalud.invalid',
      RRHH: 'rrhh@cayosalud.invalid',
    }[username];
    const { data, error } = await supabase.auth.signInWithPassword({
      email: account,
      password: pin.trim(),
    });
    if (error) {
      setError('Usuario o PIN incorrecto. Verifica tus datos e inténtalo nuevamente.');
    } else {
      // Entregar directamente la sesión devuelta por Supabase al componente raíz.
      // Así el panel no depende únicamente del evento de autenticación.
      await onLogin(data?.session ?? null);
    }
    setBusy(false);
  }

  return <div className="login-screen">
    <div className="login-layout">
      <section className="login-visual"><div className="visual-overlay"></div><div className="visual-content">
        <div className="visual-brand"><span><img src={logoAsset} alt="Agroindustrias Cayo Blanco"/></span><b>CayoSalud</b></div>
        <div className="visual-copy"><span className="visual-kicker">AGROINDUSTRIAS CAYO BLANCO</span>
          <h2>Cuidamos la salud.<br/><em>Fortalecemos nuestro equipo.</em></h2>
          <p>Un espacio para gestionar, registrar y dar seguimiento a la salud ocupacional de nuestros colaboradores.</p>
          <div className="visual-points"><span><ShieldCheck size={17}/> Información protegida</span><span><Activity size={17}/> Atención y seguimiento</span></div>
        </div><div className="visual-footer">SISTEMA DE ATENCIÓN Y CONTROL DE SALUD OCUPACIONAL</div>
      </div></section>
      <section className="login-side"><div className="login-card">
        <div className="login-brand"><span><HeartPulse size={27}/></span><div><b>CayoSalud</b><small>AGROINDUSTRIAS CAYO BLANCO</small></div></div>
        <p className="eyebrow">PORTAL DE ACCESO</p><h1>Bienvenido</h1><p className="login-copy">Ingresa con tus credenciales para continuar.</p>
        <form onSubmit={submit}>
          <label>Usuario</label><select value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username">
            <option value="ENFERMERIA">ENFERMERÍA</option><option value="RRHH">RECURSOS HUMANOS</option>
          </select>
          <label>PIN de acceso</label><input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,8))} required minLength="8" maxLength="8" placeholder="Ingresa tu PIN de 8 dígitos"/>
          {error&&<p className="form-error">{error}</p>}
          <button className="button button-primary login-submit" disabled={busy||pin.length!==8}>{busy?'Ingresando…':'Iniciar sesión'}</button>
        </form>
        <div className="login-foot"><ShieldCheck size={15}/> Acceso privado para personal autorizado</div>
        <p className="login-copyright">© Agroindustrias Cayo Blanco · CayoSalud</p>
      </div></section>
    </div>
  </div>;
}
function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState('Panel de Enfermería');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [employees, setEmployees] = useState([]);
  const [cares, setCares] = useState([]);
  const [items, setItems] = useState([]);
  const [lots, setLots] = useState([]);
  const [inventoryMovements, setInventoryMovements] = useState([]);
  const [stockCounts, setStockCounts] = useState([]);
  const [movementProductFilter, setMovementProductFilter] = useState('all');
  const [movementTypeFilter, setMovementTypeFilter] = useState('all');
  const [stockCountForm, setStockCountForm] = useState({lot_id:'',counted_quantity:'',reason:''});
  const [accidents, setAccidents] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [incapacities, setIncapacities] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState('');
  const [saving, setSaving] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const [importFileName, setImportFileName] = useState('');
  const [importBusy, setImportBusy] = useState(false);
  const [inventoryImportPreview, setInventoryImportPreview] = useState(null);
  const [employeeForm, setEmployeeForm] = useState({employee_code:'',identity_number:'',full_name:'',job_title:'',department:'',work_site:''});
  const [careForm, setCareForm] = useState({employee_id:'',care_type:'consultation',reason:'',symptoms:'',assessment:'',treatment:'',recommendations:'',attended_at:localDateTime(),location:'Cayo Blanco',patient_age:'',patient_sex:'',temperature_c:'',blood_pressure:'',respiratory_rate:'',pulse_bpm:'',blood_glucose:'',oxygen_saturation:'',incapacity_days:'',incapacity_type:'Enfermedad común',incapacity_start:'',incapacity_end:'',accident_date:'',referral_destination:''});
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedCare, setSelectedCare] = useState(null);
  const medicationCatalog = [
  {group:'Analgésicos y antiinflamatorios',items:['Ibuprofeno','Diclofenac Capsulas Sodio','Diclofenac Tabletas Potasio','Diclofenac Ampollas','Panadol Extra Fuerte','Panadol Utra','Delor Flex','Musflex','Desquetoprofeno','Cikalma','Tevirin','Dicoflenac sodico en crema','Pepto Bismol','Acido Menfemanico','Musculare','Metocarban','Enantyum','Conflexil plus','Acetaminofen','Sertal Compuesto']},
  {group:'Antibióticos',items:['Amoxiciciina','Dicloxacilina','Acitromicina','Ranitidina','Panadol mujer','Otolit','Trimetroprin Sulfa','Dexametazona Ampolla']},
  {group:'Alergias y resfriados comunes',items:['Sudagrip','Panadol Multisintomas','Dolofin Antigripal','Loratadina Tabletas','Alergil Tableta','Alergi Frasco CC','Salbutamol Puff','Sudagrio Sobre','Tabcin','Dipirona Ampolla','Difedriaminas Tabletas','Butam']},
  {group:'Diarrea y rehidratación',items:['Alka-AD','Lopar-AD','Antiacido','Alka-Seltzer','Alka-Seltzer Boots','Suero Oral Fresa']},
  {group:'Sueros intravenosos',items:['Solucion Salina 1000 Ml','Solucion Salina 500 Ml','Solucion Lactato de Ringer 1000 ML','Destrosa 5% 1000 Ml']},
  {group:'Vitaminas',items:['Tiamina','Complejo B CC']}
];
const [itemForm, setItemForm] = useState({item_code:'',name:'',item_type:'medication',active_ingredient:'',concentration:'',presentation:'',unit_of_measure:'unidades',minimum_stock:'0'});
  const [lotForm, setLotForm] = useState({item_id:'',lot_code:'',expiry_date:'',quantity_received:'',supplier:''});
  const [movementForm, setMovementForm] = useState({item_id:'',lot_id:'',quantity:'',reason:'',reference_code:''});
  const isNurse = profile?.role === 'nurse';
  const roleName = isNurse ? 'Enfermería' : 'Recursos Humanos';
  const visibleSections = isNurse ? nurseSections : hrSections;
  const homeSection = isNurse ? 'Panel de Enfermería' : 'Panel de RR. HH.';
  useEffect(() => { if (profile) setActive(profile.role === 'nurse' ? 'Panel de Enfermería' : 'Panel de RR. HH.'); }, [profile?.role]);

  const loadedUserRef = useRef(null);

  useEffect(() => {
    let alive = true;
    // Recuperar explícitamente la sesión persistida al iniciar la aplicación.
    // No depender exclusivamente del evento INITIAL_SESSION.
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) {
        console.error('No se pudo recuperar la sesión:', error);
        setError('No se pudo verificar la sesión. Recarga la aplicación e inténtalo de nuevo.');
      }
      setSession(current => data?.session ?? current);
      setLoading(false);
    }).catch((error) => {
      if (!alive) return;
      console.error('Error recuperando la sesión:', error);
      setError('No se pudo verificar la sesión. Comprueba tu conexión.');
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!alive) return;
      setSession(next ?? null);
      if (!next) {
        loadedUserRef.current = null;
        setProfile(null);
        clearData();
        setLoading(false);
      }
    });
    return () => {
      alive = false;
      data?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || loadedUserRef.current === userId) return;
    loadedUserRef.current = userId;
    let active = true;
    setLoading(true);
    setError('');
    loadProfile(userId).catch((err) => {
      console.error('Error al cargar el perfil:', err);
      if (active) {
        loadedUserRef.current = null;
        setError('No se pudo cargar tu perfil. Comprueba la conexión e inténtalo de nuevo.');
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [session?.user?.id]);

  async function loadProfile(userId) {
    // Roles vinculados a los UUID de las cuentas creadas en Supabase Auth.
    // El UUID procede de la sesión JWT validada por Supabase, no del formulario.
    const knownProfiles = {
      '252fb1f8-bbd5-4445-b7d2-6a2b25193956': {
        display_name: 'Enfermería',
        role: 'nurse',
        active: true,
      },
      '780c8de8-b842-42c8-9d62-8764357e8470': {
        display_name: 'Recursos Humanos',
        role: 'hr',
        active: true,
      },
    };

    const currentProfile = knownProfiles[userId];
    if (!currentProfile) {
      console.error('La sesión pertenece a una cuenta sin rol configurado:', userId);
      setProfile(null);
      setError('Esta cuenta no tiene un rol autorizado en CayoSalud.');
      return;
    }

    setError('');
    setProfile(currentProfile);
    try {
      const loaded = await loadData(currentProfile.role);
      if (!loaded) throw new Error('La consulta de datos no se completó.');
    } catch (err) {
      console.error('Error al cargar los datos iniciales:', err);
      setError('El acceso está habilitado, pero hubo un problema al cargar los datos: ' + (err?.message || 'error desconocido'));
    }
  }
  function clearData(){setEmployees([]);setCares([]);setItems([]);setLots([]);setInventoryMovements([]);setStockCounts([]);setAccidents([]);setReferrals([]);setIncapacities([]);}
  async function loadData(role = profile?.role) {
    setError('');
    const requests = [
      supabase.from('incapacity_records').select('id,employee_id,care_record_id,issued_at,incapacity_type,start_date,end_date,days_granted,accident_date,diagnosis,employees(full_name,employee_code)').order('issued_at',{ascending:false}).limit(500),
      supabase.from('employees').select('id,employee_code,identity_number,full_name,job_title,department,work_site,record_status,hire_date').order('full_name'),
      supabase.from('care_records').select('id,employee_id,care_type,attended_at,location,patient_age,patient_sex,reason,symptoms,assessment,treatment,recommendations,referral_destination,temperature_c,blood_pressure,respiratory_rate,pulse_bpm,blood_glucose,oxygen_saturation,incapacity_days,incapacity_type,incapacity_start,incapacity_end,accident_date,employees(full_name,employee_code,identity_number,department,work_site)').order('attended_at',{ascending:false}).limit(500),
      (role === 'nurse' || role === 'hr') ? supabase.from('inventory_items').select('id,item_code,name,item_type,active_ingredient,concentration,presentation,unit_of_measure,minimum_stock,active').eq('active',true).order('name') : Promise.resolve({data:[],error:null}),
      (role === 'nurse' || role === 'hr') ? supabase.from('inventory_lots').select('id,item_id,lot_code,expiry_date,quantity_available,received_at,supplier,inventory_items(name,unit_of_measure)').order('expiry_date',{ascending:true}) : Promise.resolve({data:[],error:null}),
      (role === 'nurse' || role === 'hr') ? supabase.from('inventory_movements').select('id,item_id,lot_id,movement_type,quantity,movement_at,reason,reference_code,inventory_items(name,unit_of_measure),inventory_lots(lot_code)').order('movement_at',{ascending:false}).limit(1000) : Promise.resolve({data:[],error:null}),
      supabase.from('occupational_accidents').select('id,occurred_at,work_site,incident_location,description,injury_type,body_part_affected,lost_time,report_status,employees(full_name,employee_code)').order('occurred_at',{ascending:false}).limit(100),
      supabase.from('medical_referrals').select('id,referred_at,destination_name,destination_type,reason,urgency,referral_status,employees(full_name,employee_code)').order('referred_at',{ascending:false}).limit(100),
      (role === 'nurse' || role === 'hr') ? supabase.from('inventory_stock_counts').select('id,item_id,lot_id,counted_at,system_quantity,counted_quantity,difference,reason,inventory_items(name,unit_of_measure),inventory_lots(lot_code)').order('counted_at',{ascending:false}).limit(500) : Promise.resolve({data:[],error:null}),
    ];
    try {
      const results = await Promise.all(requests);
      const failed = results.find(x => x.error);
      if (failed) {
        console.error('No se pudieron cargar los datos de CayoSalud:', failed.error);
        setError(failed.error?.name === 'AbortError' ? 'La conexión se interrumpió durante la carga. Vuelve a intentarlo.' : 'No se pudieron cargar los datos: ' + (failed.error?.message || 'error desconocido'));
        return false;
      }
      setIncapacities(results[0].data||[]); setEmployees(results[1].data||[]); setCares(results[2].data||[]); setItems(results[3].data||[]); setLots(results[4].data||[]); setInventoryMovements(results[5].data||[]); setAccidents(results[6].data||[]); setReferrals(results[7].data||[]); setStockCounts(results[8].data||[]);
      return true;
    } catch (err) {
      console.error('Error inesperado al cargar CayoSalud:', err);
      setError(err?.name === 'AbortError' ? 'La conexión se interrumpió durante la carga. Vuelve a intentarlo.' : 'No se pudieron cargar los datos. Comprueba tu conexión e inténtalo de nuevo.');
      return false;
    }
  }
  async function signOut(){await supabase.auth.signOut();}
  function normalizeHeader(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase();}
  async function previewEmployeeFile(file){
    setError('');setNotice('');setImportPreview(null);setImportFileName(file.name);setForm('import');
    try{
      const workbook=XLSX.read(await file.arrayBuffer(),{type:'array'});
      const rows=XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]],{header:1,defval:'',raw:false});
      const headerIndex=rows.findIndex(row=>{const h=row.map(normalizeHeader);return (h.includes('CODIGO')||h.includes('CODE'))&&(h.includes('IDENTIDAD')||h.includes('IDENTITY'))&&(h.includes('NOMBRE')||h.includes('NAME'));});
      if(headerIndex<0)throw new Error('No se encontraron las columnas CODIGO, IDENTIDAD y NOMBRE en la primera hoja.');
      const headers=rows[headerIndex].map(normalizeHeader);
      const find=(...names)=>names.map(n=>headers.indexOf(n)).find(i=>i>=0)??-1;
      const indexes={code:find('CODIGO','CODE'),identity:find('IDENTIDAD','IDENTITY'),name:find('NOMBRE','NAME'),position:find('PUESTO','POSITION','JOB TITLE'),department:find('DEPARTAMENTO','DEPARTMENT'),division:find('DIVISION','DIVISIÓN'),workSite:find('FINCA','WORK SITE','WORK_SITE')};
      const parsed=rows.slice(headerIndex+1).map(row=>({employee_code:String(row[indexes.code]??'').trim(),identity_number:String(row[indexes.identity]??'').trim(),full_name:String(row[indexes.name]??'').trim(),job_title:indexes.position>=0?String(row[indexes.position]??'').trim():null,department:indexes.department>=0?String(row[indexes.department]??'').trim():null,work_site:indexes.workSite>=0?String(row[indexes.workSite]??'').trim():(indexes.department>=0?String(row[indexes.department]??'').trim():null)})).filter(x=>x.employee_code&&x.identity_number&&x.full_name);
      if(!parsed.length)throw new Error('No se encontraron colaboradores completos.');
      const seenCodes=new Set(),seenIds=new Set(),unique=[];let repeated=0;
      parsed.forEach(x=>{if(seenCodes.has(x.employee_code)||seenIds.has(x.identity_number)){repeated++;return;}seenCodes.add(x.employee_code);seenIds.add(x.identity_number);unique.push(x);});
      setImportPreview({rows:unique,duplicatesInFile:repeated});
    }catch(err){setError('No se pudo leer el archivo: '+(err?.message||'formato no válido'));}
  }
  function parseInventoryDate(value){
    if(!value)return null;
    const v=String(value).trim();
    let m=v.match(/^(\d{1,2})[\\/-](\d{1,2})[\\/-](\d{4})$/);
    if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
    m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if(m)return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;
    const d=new Date(v);return Number.isNaN(d.getTime())?null:d.toISOString().slice(0,10);
  }
  async function previewInventoryFile(file){
    setError('');setNotice('');setInventoryImportPreview(null);setImportFileName(file.name);setForm('inventoryImport');
    try{
      const workbook=XLSX.read(await file.arrayBuffer(),{type:'array'});
      const rows=XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]],{header:1,defval:'',raw:false});
      const headerIndex=rows.findIndex(row=>{const h=row.map(normalizeHeader);return h.includes('NOMBRE_PRODUCTO')&&h.includes('CODIGO_LOTE')&&h.includes('CANTIDAD_RECIBIDA');});
      if(headerIndex<0)throw new Error('No se reconocen los encabezados de la plantilla de inventario. Usa la plantilla oficial de CayoSalud.');
      const headers=rows[headerIndex].map(normalizeHeader);
      const find=(...names)=>names.map(n=>headers.indexOf(n)).find(i=>i>=0)??-1;
      const ix={code:find('CODIGO_PRODUCTO'),name:find('NOMBRE_PRODUCTO'),type:find('TIPO_PRODUCTO'),ingredient:find('PRINCIPIO_ACTIVO'),concentration:find('CONCENTRACION'),presentation:find('PRESENTACION'),unit:find('UNIDAD_MEDIDA'),minimum:find('STOCK_MINIMO'),lot:find('CODIGO_LOTE'),expiry:find('FECHA_VENCIMIENTO'),quantity:find('CANTIDAD_RECIBIDA'),supplier:find('PROVEEDOR')};
      const parsed=rows.slice(headerIndex+1).filter(row=>row.some(v=>String(v??'').trim())).map((row,n)=>{
        const val=k=>ix[k]>=0?String(row[ix[k]]??'').trim():'';
        const rawQty=Number(String(val('quantity')).replace(',','.'));
        const rawMin=val('minimum')===''?0:Number(String(val('minimum')).replace(',','.'));
        const typeText=normalizeHeader(val('type'));
        return {line:n+headerIndex+2,item_code:val('code')||null,name:val('name'),item_type:typeText.includes('MEDICAMENTO')?'medication':typeText.includes('MATERIAL')||typeText.includes('INSUMO')?'medical_supply':typeText.includes('EQUIPO')?'equipment':'other',active_ingredient:val('ingredient')||null,concentration:val('concentration')||null,presentation:val('presentation')||null,unit_of_measure:val('unit')||'unidades',minimum_stock:rawMin,lot_code:val('lot'),expiry_date:parseInventoryDate(val('expiry')),expiry_invalid:Boolean(val('expiry')&&!parseInventoryDate(val('expiry'))),quantity_received:rawQty,supplier:val('supplier')||null};
      });
      if(!parsed.length)throw new Error('El archivo no contiene filas con productos.');
      const invalid=parsed.filter(x=>!x.name||!x.lot_code||!Number.isFinite(x.quantity_received)||x.quantity_received<=0||!Number.isFinite(x.minimum_stock)||x.minimum_stock<0||x.expiry_invalid);
      const seen=new Set();let duplicates=0;
      for(const row of parsed){const key=`${row.item_code||row.name.toLocaleLowerCase('es')}|${row.lot_code.toLocaleLowerCase('es')}`;if(seen.has(key))duplicates++;seen.add(key);}
      setInventoryImportPreview({rows:parsed,invalidLines:invalid.map(x=>x.line),duplicatesInFile:duplicates});
    }catch(err){setError('No se pudo leer el Excel: '+(err?.message||'formato no válido'));}
  }
  async function importInventory(){
    if(!inventoryImportPreview?.rows?.length||inventoryImportPreview.invalidLines.length||inventoryImportPreview.duplicatesInFile)return;
    setImportBusy(true);setError('');setNotice('');
    let productsAdded=0,lotsAdded=0,lotsSkipped=0;
    try{
      const {data:existingItems,error:itemReadError}=await supabase.from('inventory_items').select('id,item_code,name,item_type,active_ingredient,concentration,presentation,unit_of_measure,minimum_stock');if(itemReadError)throw itemReadError;
      const itemCache=[...(existingItems||[])];
      for(const row of inventoryImportPreview.rows){
        let item=itemCache.find(x=>row.item_code&&x.item_code&&x.item_code.toLowerCase()===row.item_code.toLowerCase());
        if(!item)item=itemCache.find(x=>x.name.trim().toLocaleLowerCase('es')===row.name.trim().toLocaleLowerCase('es')&&(x.presentation||'').toLocaleLowerCase('es')===(row.presentation||'').toLocaleLowerCase('es')&&(x.concentration||'').toLocaleLowerCase('es')===(row.concentration||'').toLocaleLowerCase('es'));
        if(!item){const payload={item_code:row.item_code,name:row.name,item_type:row.item_type,active_ingredient:row.active_ingredient,concentration:row.concentration,presentation:row.presentation,unit_of_measure:row.unit_of_measure,minimum_stock:row.minimum_stock,active:true};const {data,error}=await supabase.from('inventory_items').insert(payload).select('id,item_code,name,item_type,active_ingredient,concentration,presentation,unit_of_measure,minimum_stock').single();if(error)throw new Error(`Fila ${row.line}: ${error.message}`);item=data;itemCache.push(item);productsAdded++;}
        const {data:oldLot,error:lotReadError}=await supabase.from('inventory_lots').select('id').eq('item_id',item.id).eq('lot_code',row.lot_code).maybeSingle();if(lotReadError)throw lotReadError;
        if(oldLot){lotsSkipped++;continue;}
        const {data:lot,error:lotError}=await supabase.from('inventory_lots').insert({item_id:item.id,lot_code:row.lot_code,expiry_date:row.expiry_date,quantity_received:row.quantity_received,quantity_available:row.quantity_received,supplier:row.supplier,created_by:session.user.id}).select('id').single();if(lotError)throw new Error(`Fila ${row.line}: ${lotError.message}`);
        const {error:movementError}=await supabase.from('inventory_movements').insert({item_id:item.id,lot_id:lot.id,movement_type:'IN',quantity:row.quantity_received,reason:'Carga inicial desde Excel de RR. HH.',performed_by:session.user.id});if(movementError)throw new Error(`El lote de la fila ${row.line} se creó, pero no se registró su movimiento: ${movementError.message}`);
        lotsAdded++;
      }
      setInventoryImportPreview(null);setImportFileName('');setForm('');setNotice(`Carga finalizada: ${productsAdded} productos nuevos, ${lotsAdded} lotes ingresados y ${lotsSkipped} lotes omitidos porque ya existían. Enfermería podrá verlos al actualizar su inventario.`);
    }catch(err){setError('La carga se detuvo. '+(err?.message||'Error desconocido')+` Se alcanzaron a crear ${productsAdded} productos y ${lotsAdded} lotes; revisa antes de volver a importar para evitar duplicados.`);}
    finally{setImportBusy(false);}
  }
  async function importEmployees(){
    if(!importPreview?.rows?.length)return;setImportBusy(true);setError('');setNotice('');
    try{
      const {data:existing,error:readError}=await supabase.from('employees').select('employee_code,identity_number');if(readError)throw readError;
      const codes=new Set((existing||[]).map(x=>String(x.employee_code||''))),ids=new Set((existing||[]).map(x=>String(x.identity_number||'')));
      const fresh=importPreview.rows.filter(x=>!codes.has(x.employee_code)&&!ids.has(x.identity_number));const existingByCode=new Map((existing||[]).map(x=>[String(x.employee_code||''),x]));const skipped=importPreview.rows.length-fresh.length;let inserted=0,updated=0;
      for(const row of importPreview.rows){const match=existingByCode.get(row.employee_code);if(match&&(row.department||row.work_site||row.job_title)){const patch={};if(row.department)patch.department=row.department;if(row.work_site)patch.work_site=row.work_site;if(row.job_title)patch.job_title=row.job_title;if(Object.keys(patch).length){const {error}=await supabase.from('employees').update(patch).eq('employee_code',row.employee_code);if(error)throw error;updated++;}}}
      for(let i=0;i<fresh.length;i+=100){const batch=fresh.slice(i,i+100).map(x=>({...x,record_status:'pending_validation',created_by:session.user.id}));const {data,error}=await supabase.from('employees').insert(batch).select('id');if(error)throw error;inserted+=data?.length||batch.length;}
      await loadData();setImportPreview(null);setImportFileName('');setForm('');setNotice('Importación completada: '+inserted+' colaboradores agregados, '+updated+' registros existentes actualizados con departamento/finca y '+skipped+' omitidos por código o identidad.');
    }catch(err){setError('No se completó la importación: '+(err?.message||'error desconocido'));}finally{setImportBusy(false);}
  }
  async function saveEmployee(e){
    e.preventDefault(); setSaving(true); setError('');
    const cleanEmployee={...employeeForm,created_by:session.user.id};
    ['identity_number','job_title','department','work_site'].forEach(k=>{if(!cleanEmployee[k])cleanEmployee[k]=null;});
    const {error}=await supabase.from('employees').insert(cleanEmployee);
    if(error)setError(error.message); else {setNotice('Colaborador guardado correctamente.');setForm('');setEmployeeForm({employee_code:'',identity_number:'',full_name:'',job_title:'',department:'',work_site:''});await loadData();}
    setSaving(false);
  }
  async function saveCare(e){
    e.preventDefault(); setError('');
    const pulse=careForm.pulse_bpm===''?null:Number(careForm.pulse_bpm);
    if(pulse!==null&&(!Number.isFinite(pulse)||pulse<20||pulse>250)){setError('La frecuencia cardíaca debe estar entre 20 y 250 latidos por minuto. Si no tienes el dato, deja el campo vacío.');return;}
    setSaving(true);
    const payload={...careForm,recorded_by:session.user.id,attended_at:new Date(careForm.attended_at).toISOString(),patient_age:careForm.patient_age?Number(careForm.patient_age):null,temperature_c:careForm.temperature_c?Number(careForm.temperature_c):null,respiratory_rate:careForm.respiratory_rate?Number(careForm.respiratory_rate):null,pulse_bpm:careForm.pulse_bpm?Number(careForm.pulse_bpm):null,blood_glucose:careForm.blood_glucose?Number(careForm.blood_glucose):null,oxygen_saturation:careForm.oxygen_saturation?Number(careForm.oxygen_saturation):null,incapacity_days:careForm.incapacity_days?Number(careForm.incapacity_days):null,incapacity_type:careForm.incapacity_days?careForm.incapacity_type:null,incapacity_start:careForm.incapacity_days?careForm.incapacity_start||null:null,incapacity_end:careForm.incapacity_days?careForm.incapacity_end||null:null,accident_date:careForm.accident_date||null,referral_destination:careForm.referral_destination||null};
    Object.keys(payload).forEach(k=>{if(payload[k]==='')payload[k]=null;});
    const {data:careData,error}=await supabase.from('care_records').insert(payload).select('id').single();
    if(error)setError(error.message); else {
      if(careForm.incapacity_days){const {error:incError}=await supabase.from('incapacity_records').insert({employee_id:careForm.employee_id,care_record_id:careData.id,issued_at:careForm.attended_at.slice(0,10),incapacity_type:careForm.incapacity_type,start_date:careForm.incapacity_start,end_date:careForm.incapacity_end,days_granted:Number(careForm.incapacity_days),accident_date:careForm.accident_date||null,diagnosis:careForm.reason||careForm.assessment||null,recorded_by:session.user.id});if(incError)setError('La atención se guardó, pero no se pudo generar la incapacidad: '+incError.message);}
      if(careForm.referral_destination){const dest=careForm.referral_destination==='ihss'?'IHSS':'Hospital San Francisco';const {error:refError}=await supabase.from('medical_referrals').insert({employee_id:careForm.employee_id,care_record_id:careData.id,referred_at:new Date(careForm.attended_at).toISOString(),destination_name:dest,destination_type:careForm.referral_destination,reason:careForm.reason||careForm.symptoms||careForm.assessment||'Referencia desde hoja de atención',urgency:'routine',recorded_by:session.user.id});if(refError)setError('La atención se guardó, pero no se pudo generar la referencia: '+refError.message);}
      setNotice('Atención registrada. Se generaron los documentos relacionados con los datos de esta hoja.');setForm('');setCareForm({employee_id:'',care_type:'consultation',reason:'',symptoms:'',assessment:'',treatment:'',recommendations:'',attended_at:localDateTime(),location:'Cayo Blanco',patient_age:'',patient_sex:'',temperature_c:'',blood_pressure:'',respiratory_rate:'',pulse_bpm:'',blood_glucose:'',oxygen_saturation:'',incapacity_days:'',incapacity_type:'Enfermedad común',incapacity_start:'',incapacity_end:'',accident_date:'',referral_destination:''});await loadData();}
    setSaving(false);
  }
  async function saveItem(e){
    e.preventDefault(); setSaving(true); setError('');
    const payload={...itemForm,item_code:itemForm.item_code||null,minimum_stock:Number(itemForm.minimum_stock)};
    const {data,error}=await supabase.from('inventory_items').insert(payload).select('id').single();
    if(error)setError(error.message); else {setNotice('Producto registrado. Ahora agrega su primer lote.');setForm('lot');setLotForm({...lotForm,item_id:data.id});setItemForm({item_code:'',name:'',item_type:'medication',active_ingredient:'',concentration:'',presentation:'',unit_of_measure:'unidades',minimum_stock:'0'});await loadData();}
    setSaving(false);
  }
  async function saveLot(e){
    e.preventDefault(); setSaving(true); setError('');
    const qty=Number(lotForm.quantity_received);
    const {data,error}=await supabase.from('inventory_lots').insert({item_id:lotForm.item_id,lot_code:lotForm.lot_code,expiry_date:lotForm.expiry_date||null,quantity_received:qty,quantity_available:qty,supplier:lotForm.supplier||null,created_by:session.user.id}).select('id,item_id').single();
    if(error)setError(error.message); else {
      const {error:movementError}=await supabase.from('inventory_movements').insert({item_id:data.item_id,lot_id:data.id,movement_type:'IN',quantity:qty,reason:'Ingreso inicial de lote',performed_by:session.user.id});
      if(movementError)setError('El lote se creó, pero no se pudo registrar el movimiento: '+movementError.message);
      else {setNotice('Lote y entrada de inventario guardados.');setForm('');setLotForm({item_id:'',lot_code:'',expiry_date:'',quantity_received:'',supplier:''});await loadData();}
    }
    setSaving(false);
  }
  async function saveInventoryMovement(e){
    e.preventDefault(); setSaving(true); setError(''); setNotice('');
    const qty=Number(movementForm.quantity);
    const lot=lots.find(x=>x.id===movementForm.lot_id);
    if(!lot||!Number.isFinite(qty)||qty<=0){setError('Selecciona un lote e ingresa una cantidad mayor que cero.');setSaving(false);return;}
    const available=Number(lot.quantity_available||0);
    if(qty>available){setError('La cantidad supera las existencias disponibles de este lote ('+available+').');setSaving(false);return;}
    const next=available-qty;
    const {data:updated,error:updateError}=await supabase.from('inventory_lots').update({quantity_available:next}).eq('id',lot.id).gte('quantity_available',qty).select('id,quantity_available').maybeSingle();
    if(updateError||!updated){setError(updateError?.message||'No se pudo descontar el inventario. Actualiza la pantalla e inténtalo nuevamente.');setSaving(false);return;}
    const {error:movementError}=await supabase.from('inventory_movements').insert({item_id:lot.item_id,lot_id:lot.id,movement_type:'OUT',quantity:qty,reason:movementForm.reason||'Salida de inventario',reference_code:movementForm.reference_code||null,performed_by:session.user.id});
    if(movementError){
      await supabase.from('inventory_lots').update({quantity_available:available}).eq('id',lot.id);
      setError('No se pudo guardar el movimiento; se intentó restaurar la existencia anterior. Verifica el lote antes de repetir: '+movementError.message);
    }else{
      setNotice('Salida registrada. Se actualizaron las existencias del lote.');
      setForm('');
      setMovementForm({item_id:'',lot_id:'',quantity:'',reason:'',reference_code:''});
      await loadData();
    }
    setSaving(false);
  }
  async function saveStockCount(e){
    e.preventDefault();setSaving(true);setError('');setNotice('');
    const qty=Number(stockCountForm.counted_quantity);
    if(!stockCountForm.lot_id||!Number.isFinite(qty)||qty<0){setError('Ingresa una cantidad contada válida (cero o mayor).');setSaving(false);return;}
    const {data,error:countError}=await supabase.rpc('register_inventory_stock_count',{p_lot_id:stockCountForm.lot_id,p_counted_quantity:qty,p_reason:stockCountForm.reason||null});
    if(countError){setError('No se pudo registrar el conteo físico: '+countError.message);setSaving(false);return;}
    setNotice(Number(data?.difference||0)===0?'Conteo registrado. La cantidad coincide con el sistema.':'Conteo registrado y existencia ajustada. Se generó un movimiento de ajuste en el Kardex.');
    setForm('');setStockCountForm({lot_id:'',counted_quantity:'',reason:''});await loadData();setSaving(false);
  }
  const filteredInventoryMovements=useMemo(()=>inventoryMovements.filter(m=>(movementProductFilter==='all'||m.item_id===movementProductFilter)&&(movementTypeFilter==='all'||m.movement_type===movementTypeFilter)),[inventoryMovements,movementProductFilter,movementTypeFilter]);
  const totalStock=lots.reduce((s,l)=>s+Number(l.quantity_available||0),0);
  const lowStock=items.filter(i=>lots.filter(l=>l.item_id===i.id).reduce((s,l)=>s+Number(l.quantity_available||0),0)<=Number(i.minimum_stock||0)).length;
  const filteredEmployees=useMemo(()=>employees.filter(e=>[e.full_name,e.employee_code,e.department,e.identity_number].some(v=>(v||'').toLowerCase().includes(search.toLowerCase()))),[employees,search]);
  const filteredCares=useMemo(()=>cares.filter(c=>[c.employees?.full_name,c.employees?.employee_code,c.care_type,c.reason].some(v=>(v||'').toLowerCase().includes(search.toLowerCase()))),[cares,search]);
  const title=active;
  if(loading)return <div className="loading-screen">Cargando CayoSalud…</div>;
  if(!session)return <Login onLogin={nextSession=>{if(nextSession)setSession(nextSession);}}/>;
  if(!profile)return <div className="login-screen"><div className="login-card"><div className="login-brand"><span><HeartPulse size={27}/></span><div><b>CayoSalud</b><small>AGROINDUSTRIAS CAYO BLANCO</small></div></div><h1>Acceso pendiente</h1><p className="login-copy">Tu cuenta inició sesión, pero todavía no tiene un perfil activo asignado. Solicita a la persona responsable que te habilite como Enfermería o Recursos Humanos.</p><button className="button button-secondary login-submit" onClick={signOut}>Cerrar sesión</button></div></div>;

  return <div className="app-shell">
    {mobileOpen&&<button className="mobile-scrim" aria-label="Cerrar menú" onClick={()=>setMobileOpen(false)}/>}
    <aside className={`sidebar ${mobileOpen?'sidebar-open':''}`}>
      <div className="brand"><div className="brand-mark" style={{width:39,minWidth:39,height:39,flex:"0 0 39px",overflow:"hidden",display:"grid",placeItems:"center"}}><img src={logoAsset} alt="Agroindustrias Cayo Blanco" style={{display:"block",width:"100%",height:"100%",maxWidth:"100%",maxHeight:"100%",objectFit:"contain"}}/></div><div><strong>CayoSalud</strong><span>AGROINDUSTRIAS CAYO BLANCO</span></div><button className="icon-button close-menu" onClick={()=>setMobileOpen(false)}><X size={19}/></button></div>
      <div className="workspace"><span className="workspace-dot"/> Sistema conectado <span className="connection-dot"/></div>
      <nav className="nav"><p className="nav-heading">{isNurse ? "GESTIÓN DE ENFERMERÍA" : "GESTIÓN ADMINISTRATIVA"}</p>
        {visibleSections.map(s=>{const Icon=s.icon;return <button key={s.label} className={`nav-link ${active===s.label?'active':''}`} onClick={()=>{setActive(s.label);setSearch('');setMobileOpen(false);}}><Icon size={18}/><span>{s.label}</span>{active===s.label&&<span className="active-dot"/>}</button>;})}
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span>Acceso controlado<br/><b>Información protegida</b></span></div><div className="profile"><div className="avatar">{isNurse?'EN':'RH'}</div><div><b>{profile.display_name||roleName}</b><span>{roleName}</span></div><button className="icon-button logout-icon" onClick={signOut} title="Cerrar sesión"><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="topbar-left"><button className="icon-button menu-trigger" onClick={()=>setMobileOpen(true)}><Menu size={21}/></button><span className="breadcrumb">CayoSalud <ChevronRight size={14}/><b>{title}</b></span></div><div className="topbar-right"><span className="today"><CalendarDays size={16}/> {dateLabel(new Date())}</span><span className="role-pill">{roleName}</span><button className="icon-button" onClick={signOut} title="Cerrar sesión"><LogOut size={17}/></button></div></header>
      <div className="page-content">
        <div className="welcome-row"><div><div className="eyebrow">SISTEMA DE GESTIÓN DE SALUD OCUPACIONAL</div><h1>{title}</h1><p>{isNurse?'Registra y da seguimiento a la atención de los colaboradores.':'Consulta la información registrada por Enfermería.'}</p></div>{isNurse&&<div className="welcome-actions"><button className="button button-secondary" onClick={()=>setForm('employee')}><Plus size={16}/> Colaborador</button><button className="button button-primary" onClick={()=>setForm('care')}><Plus size={16}/> Nueva atención</button></div>}</div>
        {notice&&<div className="notice"><Check size={17}/><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
        {error&&<div className="form-error global-error">{error}</div>}
        {active===homeSection&&<>{isNurse?<><section className="stats-grid">
          <Stat label="Colaboradores" value={employees.length} icon={Users} tone="mint"/>
          <Stat label="Atenciones registradas" value={cares.length} icon={Stethoscope} tone="blue"/>
          <Stat label="Productos en inventario" value={items.length} icon={Package} tone="violet"/>
          <Stat label="Existencias disponibles" value={totalStock.toLocaleString('es-HN')} icon={Activity} tone="amber"/>
        </section><section className="content-grid"><article className="panel"><div className="panel-heading"><div><h2>Últimas atenciones</h2><p>Registros recientes de enfermería</p></div><button className="text-button" onClick={()=>setActive('Atenciones')}>Ver registros <ChevronRight size={15}/></button></div><CareTable data={cares.slice(0,6)}/></article><aside className="right-column"><article className="panel quick-panel"><div className="panel-heading"><div><h2>Control de recursos</h2><p>Estado del inventario médico</p></div></div><div className="summary-line"><span>Accidentes laborales</span><b>{accidents.length}</b></div><div className="summary-line"><span>Referencias médicas</span><b>{referrals.length}</b></div><div className="summary-line"><span>Productos con stock bajo</span><b>{lowStock}</b></div></article><div className="tip-card"><ShieldCheck size={20}/><div><b>Gestión de Enfermería</b><p>Registra las atenciones y mantiene actualizado el control de los recursos de salud.</p></div></div></aside></section></>:<><section className="stats-grid">
          <Stat label="Colaboradores" value={employees.length} icon={Users} tone="mint"/>
          <Stat label="Atenciones para consulta" value={cares.length} icon={Stethoscope} tone="blue"/>
          <Stat label="Accidentes registrados" value={accidents.length} icon={AlertTriangle} tone="amber"/>
          <Stat label="Referencias médicas" value={referrals.length} icon={FileText} tone="violet"/>
        </section><section className="content-grid"><article className="panel"><div className="panel-heading"><div><h2>Resumen administrativo</h2><p>Información disponible para revisión de Recursos Humanos</p></div></div><div className="summary-line"><span>Colaboradores en directorio</span><b>{employees.length}</b></div><div className="summary-line"><span>Atenciones registradas</span><b>{cares.length}</b></div><div className="summary-line"><span>Accidentes laborales</span><b>{accidents.length}</b></div><div className="summary-line"><span>Referencias médicas</span><b>{referrals.length}</b></div></article><aside className="right-column"><div className="tip-card"><ShieldCheck size={20}/><div><b>Consulta administrativa</b><p>Este módulo permite revisar información autorizada y reportes, sin modificar los registros operativos de Enfermería.</p></div></div></aside></section></>}</>}{active===(isNurse?'Atenciones':'Consulta de atenciones')&&<PanelTable title={isNurse?"Atenciones de enfermería":"Consulta de atenciones"} subtitle={isNurse?"Registra y consulta las atenciones realizadas":"Consulta administrativa de los registros autorizados"} action={isNurse?()=>setForm('care'):null} actionText="Nueva atención"><SearchBar value={search} onChange={setSearch}/><CareTable data={filteredCares}/></PanelTable>}
        {active==='Carga de inventario'&&!isNurse&&<PanelTable title="Carga de inventario médico" subtitle="Importa productos, lotes y existencias para que Enfermería los gestione"><div className="employee-toolbar"><label className="button button-primary import-button"><ArrowUpFromLine size={15}/> Seleccionar Excel de inventario<input type="file" accept=".xlsx,.xls" onChange={e=>{const f=e.target.files?.[0];if(f)previewInventoryFile(f);e.target.value='';}}/></label><span className="muted-note">Usa la plantilla oficial de CayoSalud. La carga agrega productos y lotes; los registros de lote ya existentes se omiten para no duplicar cantidades.</span></div><div className="welcome-actions"><button className="button button-primary" onClick={()=>printInventoryReport(items,lots,inventoryMovements,logoAsset)}><FileText size={16}/> Generar reporte imprimible</button></div><div className="stats-grid inventory-stats"><Stat label="Productos activos" value={items.length} icon={Package} tone="blue"/><Stat label="Unidades disponibles" value={lots.reduce((sum,l)=>sum+Number(l.quantity_available||0),0).toLocaleString('es-HN')} icon={Activity} tone="mint"/><Stat label="Bajo stock mínimo" value={items.filter(i=>lots.filter(l=>l.item_id===i.id).reduce((sum,l)=>sum+Number(l.quantity_available||0),0)<=Number(i.minimum_stock||0)).length} icon={AlertTriangle} tone="amber"/><Stat label="Lotes vencidos" value={lots.filter(l=>l.expiry_date&&new Date(l.expiry_date+'T00:00:00')<new Date(new Date().toDateString())).length} icon={CalendarDays} tone="violet"/></div><div className="section-heading"><h3>Historial de entradas y salidas</h3><span className="muted-note">Últimos {inventoryMovements.length} movimientos registrados</span></div><div className="table-wrap"><table><thead><tr><th>FECHA Y HORA</th><th>PRODUCTO / LOTE</th><th>TIPO</th><th>CANTIDAD</th><th>MOTIVO</th><th>REFERENCIA</th></tr></thead><tbody>{inventoryMovements.map(m=><tr key={m.id}><td data-label="Fecha">{new Intl.DateTimeFormat("es-HN",{dateStyle:"short",timeStyle:"short"}).format(new Date(m.movement_at))}</td><td data-label="Producto"><b>{m.inventory_items?.name||"Producto no disponible"}</b><small>Lote: {m.inventory_lots?.lot_code||"—"}</small></td><td data-label="Tipo">{m.movement_type==="IN"?"Entrada":m.movement_type==="OUT"?"Salida":m.movement_type}</td><td data-label="Cantidad"><b>{Number(m.quantity||0).toLocaleString("es-HN")} {m.inventory_items?.unit_of_measure||""}</b></td><td data-label="Motivo">{m.reason||"—"}</td><td data-label="Referencia">{m.reference_code||"—"}</td></tr>)}{!inventoryMovements.length&&<Empty cols="6"/>}</tbody></table></div><div className="table-wrap"><table><thead><tr><th>PRODUCTO</th><th>LOTES</th><th>EXISTENCIAS</th><th>STOCK MÍNIMO</th></tr></thead><tbody>{items.map(item=>{const productLots=lots.filter(l=>l.item_id===item.id);const quantity=productLots.reduce((sum,l)=>sum+Number(l.quantity_available||0),0);return <tr key={item.id}><td data-label="Producto"><b>{item.name}</b><small>{item.item_code||item.presentation||'Producto médico'}</small></td><td data-label="Lotes">{productLots.length}</td><td data-label="Existencias"><b>{quantity.toLocaleString('es-HN')} {item.unit_of_measure}</b></td><td data-label="Stock mínimo">{Number(item.minimum_stock||0).toLocaleString('es-HN')}</td></tr>;})}{!items.length&&<Empty cols="4"/>}</tbody></table></div></PanelTable>}{active===(isNurse?'Colaboradores':'Directorio de colaboradores')&&<PanelTable title="Colaboradores" subtitle={isNurse?"Directorio para la gestión de atención":"Selecciona un colaborador para consultar su hoja de atención completa"} action={isNurse?()=>setForm('employee'):null} actionText="Agregar colaborador"><div className="employee-toolbar">{!isNurse&&<label className="button button-primary import-button"><ArrowUpFromLine size={15}/> Importar desde Excel<input type="file" accept=".xlsx,.xls,.csv" onChange={e=>{const f=e.target.files?.[0];if(f)previewEmployeeFile(f);e.target.value='';}}/></label>}<SearchBar value={search} onChange={setSearch}/></div><div className="table-wrap"><table><thead><tr><th>CÓDIGO</th><th>NOMBRE</th><th>PUESTO</th><th>DEPARTAMENTO</th><th>ESTADO</th>{!isNurse&&<th>REPORTE</th>}</tr></thead><tbody>{filteredEmployees.map(e=><tr key={e.id}><td data-label="Código">{e.employee_code}</td><td data-label="Nombre"><b>{e.full_name}</b><small>{e.identity_number||'Sin identidad registrada'}</small></td><td data-label="Puesto">{e.job_title||'—'}</td><td data-label="Departamento">{e.department||'—'}</td><td data-label="Estado"><span className="status status-ok">{e.record_status==='validated'?'Validado':e.record_status==='inactive'?'Inactivo':'Pendiente'}</span></td>{!isNurse&&<td data-label="Reporte"><button className="text-button" onClick={()=>{setSelectedEmployee(e);setSelectedCare(null);}}>Abrir expediente <ChevronRight size={14}/></button></td>}</tr>)}{!filteredEmployees.length&&<Empty cols={isNurse?"5":"6"}/>}</tbody></table></div>{!isNurse&&selectedEmployee&&<section className="care-employee-report"><div className="panel-heading"><div><span className="eyebrow">EXPEDIENTE DE ATENCIONES</span><h2>{selectedEmployee.full_name}</h2><p>{selectedEmployee.employee_code} · {selectedEmployee.identity_number||'Sin identidad'} · {selectedEmployee.department||selectedEmployee.work_site||'Sin departamento'}</p></div><button className="button button-secondary" onClick={()=>{setSelectedEmployee(null);setSelectedCare(null);}}>Cerrar</button></div><div className="summary-line"><span>Hojas de atención registradas</span><b>{cares.filter(c=>c.employee_id===selectedEmployee.id).length}</b></div>{cares.filter(c=>c.employee_id===selectedEmployee.id).length===0?<p className="muted-note">Este colaborador todavía no tiene hojas de atención registradas.</p>:cares.filter(c=>c.employee_id===selectedEmployee.id).map(c=><article className="care-report-card" key={c.id}><button className="care-report-trigger" onClick={()=>setSelectedCare(selectedCare?.id===c.id?null:c)}><span><b>{dateLabel(c.attended_at)}</b><small>{c.reason||'Atención de enfermería'}</small></span><span className="status status-ok">{c.incapacity_days?'Incapacidad: '+c.incapacity_days+' día(s)':'Ver reporte completo'}</span><ChevronRight size={16}/></button>{selectedCare?.id===c.id&&<div className="care-report-detail"><div className="care-section-title">1. DATOS DEL PACIENTE</div><div className="care-detail-grid"><p><b>Fecha:</b> {dateLabel(c.attended_at)}</p><p><b>Lugar:</b> {c.location||'—'}</p><p><b>Nombre:</b> {selectedEmployee.full_name}</p><p><b>Identidad:</b> {selectedEmployee.identity_number||'—'}</p><p><b>Edad:</b> {c.patient_age||'—'}</p><p><b>Sexo:</b> {c.patient_sex||'—'}</p><p><b>Finca / Departamento:</b> {selectedEmployee.work_site||selectedEmployee.department||'—'}</p></div><div className="care-section-title">2. CONDICIÓN ACTUAL</div><p><b>Diagnóstico:</b> {c.reason||'—'}</p><p><b>Descripción:</b> {c.assessment||'—'}</p><p><b>Síntomas:</b> {c.symptoms||'—'}</p><p><b>Tratamiento aplicado:</b> {c.treatment||'—'}</p><p><b>Recomendaciones:</b> {c.recommendations||'—'}</p><div className="care-section-title">SIGNOS VITALES Y MEDICIONES</div><div className="care-detail-grid"><p><b>Temperatura:</b> {c.temperature_c??'—'} °C</p><p><b>Presión arterial:</b> {c.blood_pressure||'—'}</p><p><b>Frecuencia respiratoria:</b> {c.respiratory_rate??'—'}</p><p><b>Glucemia:</b> {c.blood_glucose??'—'}</p><p><b>Frecuencia cardiaca:</b> {c.pulse_bpm??'—'}</p><p><b>Saturación O₂:</b> {c.oxygen_saturation??'—'}%</p></div><div className="care-section-title">3. INCAPACIDAD</div><p>{c.incapacity_days?'Se procedió a incapacidad por '+c.incapacity_days+' día(s).':'No se registró incapacidad.'}</p>{incapacities.filter(x=>x.care_record_id===c.id).map(x=><p><b>REMG.01 generado:</b> {x.incapacity_type} · Desde {x.start_date} hasta {x.end_date} · {x.days_granted} días · Diagnóstico: {x.diagnosis||'—'}</p>)}{referrals.filter(x=>x.care_record_id===c.id).map(x=><p><b>Referencia generada:</b> {x.destination_name} · {x.reason}</p>)}</div>}</article>)}</section>}</PanelTable>}{isNurse&&selectedEmployee&&<EmployeeDossier employee={selectedEmployee} cares={cares} incapacities={incapacities} accidents={accidents} referrals={referrals} onClose={()=>setSelectedEmployee(null)}/>}{active==='Inventario médico'&&<PanelTable title="Inventario médico" subtitle="Existencias por lote, vencimientos y movimientos de almacén" action={isNurse?()=>setForm('item'):null} actionText="Nuevo producto">
          <div className="stats-grid inventory-stats">
            <Stat label="Productos activos" value={items.length} icon={Package} tone="blue"/>
            <Stat label="Unidades disponibles" value={totalStock.toLocaleString('es-HN')} icon={Activity} tone="mint"/>
            <Stat label="Bajo mínimo" value={lowStock} icon={AlertTriangle} tone="amber"/>
            <Stat label="Lotes vencidos" value={lots.filter(l=>l.expiry_date&&new Date(l.expiry_date+'T00:00:00')<new Date(new Date().toDateString())).length} icon={CalendarDays} tone="violet"/>
          </div>
          {isNurse&&<div className="welcome-actions inventory-actions">
            <button className="button button-secondary" onClick={()=>{setLotForm({item_id:items[0]?.id||'',lot_code:'',expiry_date:'',quantity_received:'',supplier:''});setForm('lot');}}><ArrowDownToLine size={16}/> Registrar entrada</button>
            <button className="button button-primary" onClick={()=>{const first=lots.find(l=>Number(l.quantity_available)>0);setMovementForm({item_id:first?.item_id||'',lot_id:first?.id||'',quantity:'',reason:'',reference_code:''});setForm('movement');}}><ArrowUpFromLine size={16}/> Registrar salida</button>
          </div>}
          <div className="table-wrap"><table><thead><tr><th>PRODUCTO</th><th>LOTE</th><th>VENCIMIENTO</th><th>DISPONIBLE</th><th>ESTADO</th></tr></thead><tbody>
            {items.map(i=>lots.filter(l=>l.item_id===i.id).map(l=>{const expired=l.expiry_date&&new Date(l.expiry_date+'T00:00:00')<new Date(new Date().toDateString());const low=lots.filter(x=>x.item_id===i.id).reduce((sum,x)=>sum+Number(x.quantity_available||0),0)<=Number(i.minimum_stock||0);return <tr key={l.id}><td data-label="Producto"><b>{i.name}</b><small>{i.item_code||({medication:'Medicamento',medical_supply:'Insumo médico',equipment:'Equipo',other:'Otro'}[i.item_type]||i.item_type)}{i.presentation?' · '+i.presentation:''}</small></td><td data-label="Lote">{l.lot_code}</td><td data-label="Vencimiento">{dateLabel(l.expiry_date)}</td><td data-label="Disponible"><b>{Number(l.quantity_available).toLocaleString('es-HN')} {i.unit_of_measure}</b></td><td data-label="Estado"><span className={'status '+(expired?'status-danger':low?'status-warning':'status-ok')}>{expired?'Vencido':low?'Stock bajo':'Disponible'}</span></td></tr>;}))}
            {!items.length&&<Empty cols="5"/>}
          </tbody></table></div>
          {isNurse&&<><div className="panel-foot"><span>Control por lote: utiliza primero los productos con vencimiento más próximo (FEFO). No se permiten salidas superiores a las existencias.</span></div>
            <div className="panel-heading inventory-history-heading"><div><h2>Conteo físico por lote</h2><p>Las diferencias se concilian y quedan registradas en el Kardex.</p></div></div>
            <div className="table-wrap"><table><thead><tr><th>PRODUCTO / LOTE</th><th>VENCIMIENTO</th><th>EXISTENCIA SISTEMA</th><th>ACCIÓN</th></tr></thead><tbody>{lots.map(l=>{const item=items.find(i=>i.id===l.item_id);return <tr key={'count-'+l.id}><td><b>{item?.name||'Producto'}</b><small>{l.lot_code}</small></td><td>{dateLabel(l.expiry_date)}</td><td>{Number(l.quantity_available||0).toLocaleString('es-HN')} {item?.unit_of_measure||''}</td><td><button className="button button-secondary" onClick={()=>{setStockCountForm({lot_id:l.id,counted_quantity:String(l.quantity_available??0),reason:''});setForm('stockCount');}}>Registrar conteo</button></td></tr>;})}{!lots.length&&<Empty cols="4"/>}</tbody></table></div>
            <div className="panel-heading inventory-history-heading"><div><h2>Historial de conteos físicos</h2><p>Comparación entre existencia del sistema y conteo real.</p></div></div>
            <div className="table-wrap"><table><thead><tr><th>FECHA</th><th>PRODUCTO / LOTE</th><th>SISTEMA</th><th>CONTEO REAL</th><th>DIFERENCIA</th><th>MOTIVO</th></tr></thead><tbody>{stockCounts.map(x=><tr key={x.id}><td>{dateLabel(x.counted_at)}</td><td><b>{x.inventory_items?.name||'—'}</b><small>{x.inventory_lots?.lot_code||'—'}</small></td><td>{Number(x.system_quantity).toLocaleString('es-HN')}</td><td>{Number(x.counted_quantity).toLocaleString('es-HN')}</td><td><b>{Number(x.difference)>0?'+':''}{Number(x.difference).toLocaleString('es-HN')}</b></td><td>{x.reason||'—'}</td></tr>)}{!stockCounts.length&&<Empty cols="6"/>}</tbody></table></div>
            <div className="panel-heading inventory-history-heading"><div><h2>Kardex de movimientos</h2><p>Entradas, salidas y ajustes en orden cronológico.</p></div></div>
            <div className="employee-toolbar"><label className="field">Producto<select value={movementProductFilter} onChange={e=>setMovementProductFilter(e.target.value)}><option value="all">Todos los productos</option>{items.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label><label className="field">Tipo de movimiento<select value={movementTypeFilter} onChange={e=>setMovementTypeFilter(e.target.value)}><option value="all">Todos</option><option value="IN">Entradas</option><option value="OUT">Salidas</option><option value="ADJUSTMENT">Ajustes</option></select></label><span className="muted-note">{filteredInventoryMovements.length} movimientos · máximo 1,000 cargados</span></div>
            <div className="table-wrap"><table><thead><tr><th>FECHA Y HORA</th><th>PRODUCTO / LOTE</th><th>TIPO</th><th>CANTIDAD</th><th>MOTIVO</th><th>REFERENCIA</th></tr></thead><tbody>{filteredInventoryMovements.map(m=><tr key={m.id}><td>{new Intl.DateTimeFormat('es-HN',{dateStyle:'short',timeStyle:'short'}).format(new Date(m.movement_at))}</td><td><b>{m.inventory_items?.name||'—'}</b><small>{m.inventory_lots?.lot_code||'—'}</small></td><td><span className={'status '+(m.movement_type==='IN'?'status-ok':m.movement_type==='OUT'?'status-warning':'status-warning')}>{m.movement_type==='IN'?'Entrada':m.movement_type==='OUT'?'Salida':'Ajuste'}</span></td><td>{Number(m.quantity).toLocaleString('es-HN')} {m.inventory_items?.unit_of_measure||''}</td><td>{m.reason||'—'}</td><td>{m.reference_code||'—'}</td></tr>)}{!filteredInventoryMovements.length&&<Empty cols="6"/>}</tbody></table></div>
          </>}
        </PanelTable>}
        {active===(isNurse?'Accidentes laborales':'Consulta de accidentes')&&<PanelTable title={isNurse?"Gestión de accidentes laborales":"Consulta de accidentes laborales"} subtitle={isNurse?"Registra y da seguimiento a incidentes":"Revisa los incidentes registrados"}><div className="table-wrap"><table><thead><tr><th>FECHA</th><th>COLABORADOR</th><th>TIPO DE LESIÓN</th><th>ÁREA AFECTADA</th><th>TIEMPO PERDIDO</th></tr></thead><tbody>{accidents.map(a=><tr key={a.id}><td data-label="Fecha">{dateLabel(a.occurred_at)}</td><td data-label="Colaborador">{a.employees?.full_name||'—'}</td><td data-label="Tipo de lesión">{a.injury_type||'—'}</td><td data-label="Área afectada">{a.body_part_affected||'—'}</td><td data-label="Tiempo perdido">{a.lost_time?'Sí':'No'}</td></tr>)}{!accidents.length&&<Empty cols="5"/>}</tbody></table></div></PanelTable>}
        {active===(isNurse?'Referencias médicas':'Consulta de referencias')&&<PanelTable title={isNurse?"Gestión de referencias médicas":"Consulta de referencias médicas"} subtitle={isNurse?"Registra y da seguimiento a referencias externas":"Consulta las referencias registradas"}><div className="table-wrap"><table><thead><tr><th>FECHA</th><th>COLABORADOR</th><th>DESTINO</th><th>MOTIVO</th><th>PRIORIDAD</th></tr></thead><tbody>{referrals.map(r=><tr key={r.id}><td data-label="Fecha">{dateLabel(r.referred_at)}</td><td data-label="Colaborador">{r.employees?.full_name||'—'}</td><td data-label="Destino">{r.destination_name}</td><td data-label="Motivo">{r.reason}</td><td data-label="Prioridad">{r.urgency}</td></tr>)}{!referrals.length&&<Empty cols="5"/>}</tbody></table></div></PanelTable>}
        {active===(isNurse?'Reportes operativos':'Reportes administrativos')&&<PanelTable title={isNurse?"Reportes operativos":"Reportes administrativos"} subtitle={isNurse?"Indicadores de la operación de Enfermería":"Información consolidada para revisión de Recursos Humanos"}><div className="report-grid"><Stat label="Colaboradores" value={employees.length} icon={Users} tone="mint"/><Stat label="Atenciones" value={cares.length} icon={Stethoscope} tone="blue"/><Stat label="Accidentes" value={accidents.length} icon={AlertTriangle} tone="amber"/><Stat label="Referencias" value={referrals.length} icon={FileText} tone="violet"/></div><p className="muted-note">Los reportes muestran los registros existentes. No se incluyen datos de ejemplo.</p></PanelTable>}
        <footer className="footer"><span>© {new Date().getFullYear()} CayoSalud · Agroindustrias Cayo Blanco</span><span>Información sincronizada con Supabase</span></footer>
      </div>
    </main>
    <nav className="mobile-bottom-nav" aria-label="Navegación principal">
      {visibleSections.slice(0,4).map(section=>{const Icon=section.icon;return <button key={section.label} type="button" className={`mobile-nav-item ${active===section.label?'active':''}`} onClick={()=>{setActive(section.label);setSearch('');setSelectedEmployee(null);setMobileOpen(false);}}><Icon size={19}/><span>{section.label.replace('Panel de ','').replace('Consulta de ','').replace('Directorio de ','')}</span></button>;})}
      <button type="button" className={`mobile-nav-item ${mobileOpen?'active':''}`} onClick={()=>setMobileOpen(true)}><Menu size={19}/><span>Más</span></button>
    </nav>
    {form&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setForm('');}}><section className="modal form-modal" role="dialog" aria-modal="true"><div className="modal-head"><div><span className="eyebrow">REGISTRO DE INFORMACIÓN</span><h2>{form==='employee'?'Nuevo colaborador':form==='care'?'Nueva atención':form==='item'?'Nuevo producto':form==='import'?'Importar colaboradores':form==='inventoryImport'?'Importar inventario':form==='movement'?'Registrar salida de inventario':form==='stockCount'?'Registrar conteo físico':'Entrada de lote'}</h2><p>Completa los campos necesarios para guardar el registro.</p></div><button className="icon-button" onClick={()=>setForm('')}><X size={19}/></button></div>
      {importPreview&&<div className="import-preview"><div className="import-preview-head"><div><span className="eyebrow">IMPORTACIÓN DE PERSONAL</span><h3>Revisar archivo</h3><p>{importFileName}</p></div><button className="icon-button" onClick={()=>{setImportPreview(null);setForm('');}}><X size={18}/></button></div><div className="import-metrics"><div><b>{importPreview.rows.length}</b><span>Registros completos</span></div><div><b>{importPreview.duplicatesInFile}</b><span>Repetidos en archivo</span></div></div><p className="import-help">Se importarán únicamente código, identidad y nombre. Los códigos se conservarán internamente. Los registros existentes se omitirán y no se modificarán.</p><div className="modal-actions"><button className="button button-secondary" onClick={()=>setImportPreview(null)}>Cancelar</button><button className="button button-primary" disabled={importBusy} onClick={importEmployees}>{importBusy?'Importando…':'Confirmar importación'}</button></div></div>}
      {inventoryImportPreview&&form==='inventoryImport'&&<div className="import-preview"><div className="import-preview-head"><div><span className="eyebrow">IMPORTACIÓN DE INVENTARIO</span><h3>Revisar archivo</h3><p>{importFileName}</p></div><button className="icon-button" onClick={()=>{setInventoryImportPreview(null);setForm('');}}><X size={18}/></button></div><div className="import-metrics"><div><b>{inventoryImportPreview.rows.length}</b><span>Filas leídas</span></div><div><b>{inventoryImportPreview.invalidLines.length}</b><span>Filas con errores</span></div><div><b>{inventoryImportPreview.duplicatesInFile}</b><span>Duplicados en archivo</span></div></div><p className="import-help">Cada fila agrega un producto si no existe y registra el lote con su cantidad inicial. Los lotes existentes se omiten para evitar duplicar existencias.</p>{inventoryImportPreview.invalidLines.length>0&&<p className="form-error">Revisa las filas: {inventoryImportPreview.invalidLines.join(', ')}. Verifica nombre, lote, cantidad, stock mínimo y fecha.</p>}{inventoryImportPreview.duplicatesInFile>0&&<p className="form-error">Hay filas repetidas con el mismo producto/código y lote.</p>}<div className="table-wrap"><table><thead><tr><th>PRODUCTO</th><th>LOTE</th><th>VENCIMIENTO</th><th>CANTIDAD</th></tr></thead><tbody>{inventoryImportPreview.rows.slice(0,8).map((x,i)=><tr key={i}><td>{x.name}<small>{x.presentation||x.item_type}</small></td><td>{x.lot_code}</td><td>{dateLabel(x.expiry_date)}</td><td>{x.quantity_received} {x.unit_of_measure}</td></tr>)}</tbody></table></div><div className="modal-actions"><button className="button button-secondary" onClick={()=>{setInventoryImportPreview(null);setForm('');}}>Cancelar</button><button className="button button-primary" disabled={importBusy||inventoryImportPreview.invalidLines.length>0||inventoryImportPreview.duplicatesInFile>0} onClick={importInventory}>{importBusy?'Cargando…':'Confirmar carga'}</button></div></div>}
      {form==='employee'&&<form onSubmit={saveEmployee} className="form-grid"><Field label="Código de colaborador" value={employeeForm.employee_code} onChange={v=>setEmployeeForm({...employeeForm,employee_code:v})} required/><Field label="Identidad" value={employeeForm.identity_number} onChange={v=>setEmployeeForm({...employeeForm,identity_number:v})}/><Field label="Nombre completo" value={employeeForm.full_name} onChange={v=>setEmployeeForm({...employeeForm,full_name:v})} required wide/><Field label="Puesto" value={employeeForm.job_title} onChange={v=>setEmployeeForm({...employeeForm,job_title:v})}/><Field label="Departamento" value={employeeForm.department} onChange={v=>setEmployeeForm({...employeeForm,department:v})}/><Field label="Centro de trabajo" value={employeeForm.work_site} onChange={v=>setEmployeeForm({...employeeForm,work_site:v})} wide/><FormActions saving={saving} close={()=>setForm('')}/></form>}
      {form==='care'&&<form onSubmit={saveCare} className="form-grid care-sheet">
        <div className="care-section-title">1. DATOS DEL PACIENTE</div>
        <Field label="Fecha y hora" type="datetime-local" value={careForm.attended_at} onChange={v=>setCareForm({...careForm,attended_at:v})} required/>
        <Field label="Lugar" value={careForm.location} onChange={v=>setCareForm({...careForm,location:v})}/>
        <label className="field wide">Nombre completo<select required value={careForm.employee_id} onChange={e=>{const emp=employees.find(x=>x.id===e.target.value);setCareForm({...careForm,employee_id:e.target.value,patient_age:careForm.patient_age,location:'Cayo Blanco'});}}><option value="">Seleccionar colaborador</option>{employees.map(x=><option key={x.id} value={x.id}>{x.employee_code} · {x.full_name}</option>)}</select></label>
        <Field label="Número de identidad" value={employees.find(x=>x.id===careForm.employee_id)?.identity_number||''} onChange={()=>{}}/>
        <Field label="Edad" type="number" value={careForm.patient_age} onChange={v=>setCareForm({...careForm,patient_age:v})}/>
        <label className="field">Sexo<select value={careForm.patient_sex} onChange={e=>setCareForm({...careForm,patient_sex:e.target.value})}><option value="">Seleccionar</option><option value="M">Masculino</option><option value="F">Femenino</option></select></label>
        <Field label="Finca / Departamento" value={employees.find(x=>x.id===careForm.employee_id)?.department||employees.find(x=>x.id===careForm.employee_id)?.work_site||'Departamento no registrado'} onChange={()=>{}}/>
        <div className="care-section-title">2. CONDICIÓN ACTUAL</div>
        <Field label="Diagnóstico" value={careForm.reason} onChange={v=>setCareForm({...careForm,reason:v})} wide/>
        <label className="field wide">Descripción de la condición actual<textarea rows="5" value={careForm.assessment} onChange={e=>setCareForm({...careForm,assessment:e.target.value})}/></label>
        <Field label="Síntomas" value={careForm.symptoms} onChange={v=>setCareForm({...careForm,symptoms:v})} wide/>
        <Field label="Tratamiento aplicado" value={careForm.treatment} onChange={v=>setCareForm({...careForm,treatment:v})} wide/>
        <Field label="Recomendaciones" value={careForm.recommendations} onChange={v=>setCareForm({...careForm,recommendations:v})} wide/>
        <div className="care-vitals"><div className="care-section-title">SIGNOS VITALES Y MEDICIONES</div>
          <Field label="Temperatura (°C)" type="number" placeholder="Ej.: 36.5" value={careForm.temperature_c} onChange={v=>setCareForm({...careForm,temperature_c:v})}/>
          <Field label="Presión arterial (mmHg)" placeholder="Ej.: 120/80" value={careForm.blood_pressure} onChange={v=>setCareForm({...careForm,blood_pressure:v})}/>
          <Field label="Frecuencia respiratoria (rpm)" type="number" placeholder="Ej.: 16" value={careForm.respiratory_rate} onChange={v=>setCareForm({...careForm,respiratory_rate:v})}/>
          <Field label="Glucemia (mg/dL)" type="number" placeholder="Ej.: 90" value={careForm.blood_glucose} onChange={v=>setCareForm({...careForm,blood_glucose:v})}/>
          <Field label="Frecuencia cardíaca (lpm)" type="number" min="20" max="250" step="1" placeholder="Ej.: 75" value={careForm.pulse_bpm} onChange={v=>setCareForm({...careForm,pulse_bpm:v})}/>
          <Field label="Saturación O₂ (%)" type="number" placeholder="Ej.: 98" value={careForm.oxygen_saturation} onChange={v=>setCareForm({...careForm,oxygen_saturation:v})}/>
          <p className="vitals-help">Ejemplos orientativos para mostrar el formato de ingreso, no son datos del paciente. Registra únicamente valores medidos con el equipo correspondiente; si no se midió, deja el campo vacío. En glucemia, indica en observaciones si fue en ayunas o después de comer.</p>
        </div>
        <div className="care-section-title">3. INCAPACIDAD · REMG.01</div>
        <label className="field wide">¿Se procedió a incapacidad?<select value={careForm.incapacity_days?'yes':'no'} onChange={e=>setCareForm({...careForm,incapacity_days:e.target.value==='yes'?'1':'',incapacity_start:e.target.value==='yes'?careForm.attended_at.slice(0,10):'',incapacity_end:''})}><option value="no">No</option><option value="yes">Sí</option></select></label>
        {careForm.incapacity_days!==''&&<><label className="field">Tipo de incapacidad<select value={careForm.incapacity_type} onChange={e=>setCareForm({...careForm,incapacity_type:e.target.value})}><option>Enfermedad común</option><option>Accidente común</option><option>Accidente de trabajo</option><option>Enfermedad profesional</option></select></label><Field label="Desde" type="date" value={careForm.incapacity_start} onChange={v=>{const n=Math.max(0,Math.floor(Number(careForm.incapacity_days)||0));let end="";if(v&&n>0){const d=new Date(v+"T00:00:00");d.setDate(d.getDate()+n-1);end=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}setCareForm({...careForm,incapacity_start:v,incapacity_end:end});}} required/><Field label="Días otorgados" type="number" min="1" step="1" value={careForm.incapacity_days} onChange={v=>{const n=Math.max(0,Math.floor(Number(v)||0));const start=careForm.incapacity_start;let end="";if(start&&n>0){const d=new Date(start+"T00:00:00");d.setDate(d.getDate()+n-1);end=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}setCareForm({...careForm,incapacity_days:v,incapacity_end:end});}} required/><Field label="Hasta (calculado automáticamente)" type="date" value={careForm.incapacity_end} onChange={()=>{}}/><Field label="Fecha del accidente (si aplica)" type="date" value={careForm.accident_date} onChange={v=>setCareForm({...careForm,accident_date:v})}/></>}
        <div className="care-section-title">4. REFERENCIA · REMG.02 / REMG.07</div>
        <label className="field wide">¿Fue remitido a otra institución?<select value={careForm.referral_destination} onChange={e=>setCareForm({...careForm,referral_destination:e.target.value})}><option value="">No</option><option value="ihss">IHSS · Generar REMG.02</option><option value="hospital_san_francisco">Hospital San Francisco · Generar REMG.07</option></select></label>
        <FormActions saving={saving} close={()=>setForm('')}/>
      </form>}{form==='item'&&<form onSubmit={saveItem} className="form-grid"><Field label="Código" value={itemForm.item_code} onChange={v=>setItemForm({...itemForm,item_code:v})}/><label className="field">Tipo<select value={itemForm.item_type} onChange={e=>setItemForm({...itemForm,item_type:e.target.value})}><option value="medication">Medicamento</option><option value="medical_supply">Insumo médico</option><option value="equipment">Equipo</option><option value="other">Otro</option></select></label><label className="field wide">Seleccionar de la lista de medicamentos<select value={medicationCatalog.some(g=>g.items.includes(itemForm.name))?itemForm.name:''} onChange={e=>setItemForm({...itemForm,name:e.target.value})}><option value="">Elegir medicamento (opcional)</option>{medicationCatalog.map(group=><optgroup key={group.group} label={group.group}>{group.items.map(name=><option key={name} value={name}>{name}</option>)}</optgroup>)}</select><small>También puedes escribir un producto diferente en el campo de nombre.</small></label><Field label="Nombre del producto" value={itemForm.name} onChange={v=>setItemForm({...itemForm,name:v})} wide required/><Field label="Principio activo" value={itemForm.active_ingredient} onChange={v=>setItemForm({...itemForm,active_ingredient:v})}/><Field label="Concentración" value={itemForm.concentration} onChange={v=>setItemForm({...itemForm,concentration:v})}/><Field label="Presentación" value={itemForm.presentation} onChange={v=>setItemForm({...itemForm,presentation:v})}/><Field label="Unidad de medida" value={itemForm.unit_of_measure} onChange={v=>setItemForm({...itemForm,unit_of_measure:v})} required/><Field label="Stock mínimo" type="number" value={itemForm.minimum_stock} onChange={v=>setItemForm({...itemForm,minimum_stock:v})}/><FormActions saving={saving} close={()=>setForm('')}/></form>}
      {form==='stockCount'&&<form onSubmit={saveStockCount} className="form-grid"><div className="form-note wide">El conteo se guardará como auditoría. Si existe diferencia, se actualizará la existencia del lote y se registrará un ajuste.</div><Field label="Cantidad física contada" type="number" min="0" step="0.01" value={stockCountForm.counted_quantity} onChange={v=>setStockCountForm({...stockCountForm,counted_quantity:v})} required/><Field label="Motivo / observación" value={stockCountForm.reason} onChange={v=>setStockCountForm({...stockCountForm,reason:v})} wide placeholder="Ej.: conteo mensual, verificación de existencia…"/><FormActions saving={saving} close={()=>setForm('')}/></form>}
      {form==='movement'&&<form onSubmit={saveInventoryMovement} className="form-grid"><label className="field wide">Producto<select required value={movementForm.item_id} onChange={e=>{const id=e.target.value;const first=lots.find(l=>l.item_id===id&&Number(l.quantity_available)>0);setMovementForm({...movementForm,item_id:id,lot_id:first?.id||''});}}><option value="">Seleccionar producto</option>{items.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select></label><label className="field wide">Lote disponible<select required value={movementForm.lot_id} onChange={e=>setMovementForm({...movementForm,lot_id:e.target.value})}><option value="">Seleccionar lote</option>{lots.filter(l=>l.item_id===movementForm.item_id&&Number(l.quantity_available)>0).map(l=><option key={l.id} value={l.id}>{l.lot_code} · {Number(l.quantity_available).toLocaleString('es-HN')} disponibles{l.expiry_date?' · vence '+dateLabel(l.expiry_date):''}</option>)}</select></label><Field label="Cantidad a retirar" type="number" min="0.01" step="0.01" value={movementForm.quantity} onChange={v=>setMovementForm({...movementForm,quantity:v})} required/><Field label="Referencia (opcional)" value={movementForm.reference_code} onChange={v=>setMovementForm({...movementForm,reference_code:v})}/><Field label="Motivo de salida" value={movementForm.reason} onChange={v=>setMovementForm({...movementForm,reason:v})} wide placeholder="Ej.: consumo en atención, entrega a enfermería…"/><FormActions saving={saving} close={()=>setForm('')}/></form>}
      {form==='lot'&&<form onSubmit={saveLot} className="form-grid"><label className="field wide">Producto<select required value={lotForm.item_id} onChange={e=>setLotForm({...lotForm,item_id:e.target.value})}><option value="">Seleccionar producto</option>{items.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><Field label="Código de lote" value={lotForm.lot_code} onChange={v=>setLotForm({...lotForm,lot_code:v})} required/><Field label="Fecha de vencimiento" type="date" value={lotForm.expiry_date} onChange={v=>setLotForm({...lotForm,expiry_date:v})}/><Field label="Cantidad recibida" type="number" value={lotForm.quantity_received} onChange={v=>setLotForm({...lotForm,quantity_received:v})} required/><Field label="Proveedor" value={lotForm.supplier} onChange={v=>setLotForm({...lotForm,supplier:v})}/><FormActions saving={saving} close={()=>setForm('')}/></form>}
    </section></div>}
  </div>;
}

function Stat({label,value,icon:Icon,tone}){return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={19}/></span></div><strong>{value}</strong><small>Información registrada</small></article>}
function PanelTable({title,subtitle,action,actionText,children}){return <article className="panel"><div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div>{action&&<button className="button button-primary" onClick={action}><Plus size={15}/>{actionText}</button>}</div><div className="section-content">{children}</div></article>}
function SearchBar({value,onChange}){return <div className="search-box section-search"><Search size={17}/><input value={value} onChange={e=>onChange(e.target.value)} placeholder="Buscar por nombre, código o departamento…"/></div>}
function printCareReport(c,kind='ihss'){
  const emp=c.employees||{};
  const esc=v=>String(v??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const date=v=>v?new Intl.DateTimeFormat('es-HN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(String(v).slice(0,10)+'T00:00:00')):'';
  const issued=date(c.attended_at), meta='<strong>Versión 2</strong><br>Elaboración: 1-Ene-2026<br>Revisión: Diciembre-2026';
  const isIncap=kind==='incapacity', isEmergency=kind==='emergency';
  const title=isIncap?'REMG.01 INCAPACIDAD':isEmergency?'REMG.07 REFERENCIA A LA EMERGENCIA DEL HOSPITAL SAN FRANCISCO':'REMG.02 REFERENCIA AL IHSS';
  const type=String(c.incapacity_type||'').toLocaleLowerCase('es');
  const check=t=>type===t.toLocaleLowerCase('es')?'☒':'☐';
  const numberWords=n=>{const u=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];const t=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];if(!Number.isFinite(n)||n<0)return '';if(n<30)return u[n]||'';if(n<100)return t[Math.floor(n/10)]+(n%10?' y '+u[n%10]:'');if(n===100)return 'cien';return String(n);};
  const section=t=>'<div class="section">'+t+'</div>';
  const field=(label,value,wide=false)=>'<div class="field'+(wide?' wide':'')+'"><b>'+label+'</b><span>'+esc(value)+'</span></div>';
  const vital=(label,value)=>'<div class="vital"><b>'+label+'</b><span>'+esc(value)+'</span></div>';
  const patient='<div class="field wide"><b>Nombre completo:</b><span>'+esc(emp.full_name)+'</span></div><div class="grid three">'+field('Número de identidad:',emp.identity_number)+field('Edad:',c.patient_age)+field('Sexo:',c.patient_sex==='M'?'☒ M　 ☐ F':c.patient_sex==='F'?'☐ M　 ☒ F':'☐ M　 ☐ F')+'</div>';
  const vitals='<div class="vitals">'+vital('Temperatura',c.temperature_c==null?'':c.temperature_c+' °C')+vital('Presión arterial',c.blood_pressure)+vital('Frecuencia respiratoria',c.respiratory_rate)+vital('Glucemia',c.blood_glucose)+vital('Frecuencia cardiaca',c.pulse_bpm)+vital('Saturación O2',c.oxygen_saturation)+'</div>';
  let content='';
  if(isIncap){
    content=section('1. DATOS DEL TRABAJADOR')+
      '<div class="grid worker">'+field('Nombre',emp.full_name,true)+field('Fecha de expedición',issued)+field('N° de tarjeta de identidad',emp.identity_number,true)+field('Finca',emp.work_site)+field('Departamento',emp.department)+
      '</div>'+section('2. TIPO DE INCAPACIDAD (marcar una opción)')+
      '<div class="checks"><div>'+check('Enfermedad común')+' Enfermedad común</div><div>'+check('Accidente común')+' Accidente común</div><div>'+check('Accidente de trabajo')+' Accidente de trabajo</div><div>'+check('Enfermedad profesional')+' Enfermedad profesional</div></div>'+
      section('3. PERIODO DE INCAPACIDAD')+'<div class="grid period">'+field('Desde',date(c.incapacity_start))+field('Hasta',date(c.incapacity_end))+field('Días otorgados (en letras)',numberWords(Number(c.incapacity_days||0)))+field('Fecha del accidente',date(c.accident_date))+'</div>'+
      section('4. DIAGNÓSTICO')+'<div class="writing">'+esc(c.reason||c.assessment)+'</div>';
  }else{
    content=section('1. DATOS DEL PACIENTE')+patient+
      section('2. CONDICIÓN ACTUAL')+'<div class="writing"><b>'+(isEmergency?'Síntomas:':'Diagnóstico:')+'</b> '+esc(isEmergency?(c.symptoms||''):(c.reason||''))+'</div>'+vitals;
  }
  const win=window.open('','_blank','width=900,height=1000');if(!win)return;
  win.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title></title><style>'+
  '@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}body{font-family:Arial,Helvetica,sans-serif;color:#1d2935;font-size:12px;padding:14mm 15mm 18mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
  '.head{display:grid;grid-template-columns:1fr 2fr 1fr;gap:14px;align-items:center;padding:0 0 10px;border-bottom:2px solid #244e68;margin:0 0 8px;break-inside:avoid}.brand img{display:block;max-width:120px;max-height:48px;object-fit:contain;object-position:left center}.brand{font-weight:800;font-size:13px;letter-spacing:.5px;line-height:1.3;color:#244e68}.brand img{display:block;max-width:145px;max-height:58px;object-fit:contain;object-position:left center}.brand small{display:block;font-size:9px;letter-spacing:1px;margin-top:4px;color:#627586}.doc{text-align:center;font-weight:800;font-size:16px;line-height:1.3;color:#203e54}.meta{font-size:10px;line-height:1.5;border:1px solid #8b9aa5;border-radius:3px;padding:6px 7px;background:#f6f8fa}.meta strong{font-size:10px}'+
  '.topline{display:grid;grid-template-columns:1fr 1.4fr;gap:18px;margin:9px 0 10px;break-inside:avoid}.topline div{border-bottom:1px solid #71808a;padding:6px 2px;font-size:11.5px;font-weight:700}.topline span{font-weight:400;margin-left:6px}'+
  '.section{background:#e8eff4;border-left:3px solid #39789d;color:#244e68;padding:7px 10px;margin:10px 0 0;font-size:11.5px;font-weight:800;letter-spacing:.2px;break-after:avoid}.field{border:1px solid #c5cdd3;min-height:40px;padding:7px 9px;display:flex;gap:7px;align-items:center;background:#fff;break-inside:avoid}.field b{font-size:10.5px;color:#455867;min-width:max-content}.field span{flex:1;min-height:17px;font-size:11.5px}.grid{display:grid;grid-template-columns:1fr 1fr}.grid.three{grid-template-columns:2fr .65fr .9fr}.field.wide{grid-column:1/-1}.worker{grid-template-columns:1.5fr 1fr}.worker .field:nth-child(1){grid-column:1}.worker .field:nth-child(2){grid-column:2}.worker .field:nth-child(3){grid-column:1/-1}.worker .field:nth-child(4),.worker .field:nth-child(5){min-height:38px}.period{grid-template-columns:1fr 1fr}.checks{display:grid;grid-template-columns:1fr 1fr}.checks div{border:1px solid #c5cdd3;padding:10px 11px;font-size:11.5px}.writing{border:1px solid #c5cdd3;min-height:145px;padding:11px;font-size:11.5px;line-height:2.1;background:repeating-linear-gradient(to bottom,#fff 0,#fff 25px,#d9dfe3 26px,#fff 27px)}.vitals{display:grid;grid-template-columns:1fr 1fr}.vital{display:grid;grid-template-columns:1fr 1fr;border:1px solid #c5cdd3;min-height:36px}.vital b{background:#f0f3f5;padding:9px;font-size:10.5px;color:#455867}.vital span{padding:9px;font-size:11.5px}.sign{position:static;margin:34mm auto 0;width:40%;text-align:center;font-size:11.5px;break-inside:avoid}.sign div{border-top:1px solid #34434d;padding-top:6px}.noprint{text-align:center;margin:20px}@media print{.noprint{display:none}html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'+
  '</style></head><body><div class="head"><div class="brand"><img src="'+logoAsset+'" alt="Agroindustrias Cayo Blanco"><small>SALUD OCUPACIONAL</small></div><div class="doc">'+esc(title)+'</div><div class="meta">'+meta+'</div></div>'+
  '<div class="topline"><div>Fecha:<span>'+issued+'</span></div><div>Lugar:<span>'+esc(c.location)+'</span></div></div>'+content+
  '<div class="sign"><div>Firma y sello<br>Enfermero Auxiliar</div></div><div class="noprint"><button onclick="window.print()">Imprimir reporte</button></div></body></html>');
  win.document.close();win.focus();
}
function printInventoryReport(items,lots,movements,logoAsset){
  const win=window.open('','_blank','width=1200,height=850');
  if(!win){alert('Permite las ventanas emergentes para generar el reporte.');return;}
  const esc=v=>String(v??'—').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const today=new Date();
  const date=v=>v?new Intl.DateTimeFormat('es-HN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(String(v).slice(0,10)+'T00:00:00')):'Sin vencimiento';
  const dateTime=v=>v?new Intl.DateTimeFormat('es-HN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(v)):'—';
  const daysTo=v=>v?Math.ceil((new Date(String(v).slice(0,10)+'T00:00:00')-new Date(today.toDateString()))/86400000):null;
  const rows=items.map(item=>{
    const itemLots=lots.filter(l=>l.item_id===item.id);
    const total=itemLots.reduce((sum,l)=>sum+Number(l.quantity_available||0),0);
    return {item,itemLots,total,low:total<=Number(item.minimum_stock||0)};
  });
  const totalUnits=rows.reduce((sum,x)=>sum+x.total,0);
  const lowCount=rows.filter(x=>x.low).length;
  const expired=lots.filter(l=>l.expiry_date&&daysTo(l.expiry_date)<0).length;
  const soon=lots.filter(l=>l.expiry_date&&daysTo(l.expiry_date)>=0&&daysTo(l.expiry_date)<=90).length;
  const noStock=rows.filter(x=>x.total<=0).length;
  const tableRows=rows.flatMap(x=>x.itemLots.length?x.itemLots.map(l=>{
    const d=daysTo(l.expiry_date);const status=d!==null&&d<0?'VENCIDO':d!==null&&d<=90?'POR VENCER':x.low?'STOCK BAJO':Number(l.quantity_available)<=0?'AGOTADO':'DISPONIBLE';
    return '<tr><td>'+esc(x.item.item_code)+'</td><td><b>'+esc(x.item.name)+'</b><small>'+esc(x.item.presentation||x.item.item_type)+'</small></td><td>'+esc(l.lot_code)+'</td><td>'+date(l.expiry_date)+'</td><td class="num">'+Number(l.quantity_available||0).toLocaleString('es-HN')+' '+esc(x.item.unit_of_measure)+'</td><td>'+esc(l.supplier)+'</td><td><span class="status '+(status==='VENCIDO'?'bad':status==='POR VENCER'||status==='STOCK BAJO'?'warn':'good')+'">'+status+'</span></td></tr>';
  }):['<tr><td>'+esc(x.item.item_code)+'</td><td><b>'+esc(x.item.name)+'</b><small>'+esc(x.item.presentation||x.item.item_type)+'</small></td><td colspan="5">Sin lotes registrados · Existencia: 0 '+esc(x.item.unit_of_measure)+'</td></tr>']).join('');
  const movementRows=movements.map(m=>{
    const kind=String(m.movement_type||'').toUpperCase()==='IN'?'ENTRADA':String(m.movement_type||'').toUpperCase()==='OUT'?'SALIDA':esc(m.movement_type);
    return '<tr><td>'+dateTime(m.movement_at)+'</td><td>'+esc(m.inventory_items?.name||'Producto no disponible')+'</td><td>'+esc(m.inventory_lots?.lot_code||'—')+'</td><td><span class="status '+(kind==='ENTRADA'?'good':'warn')+'">'+kind+'</span></td><td class="num">'+Number(m.quantity||0).toLocaleString('es-HN')+' '+esc(m.inventory_items?.unit_of_measure||'')+'</td><td>'+esc(m.reason)+'</td><td>'+esc(m.reference_code)+'</td></tr>';
  }).join('')||'<tr><td colspan="7">No hay movimientos registrados.</td></tr>';
  win.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Reporte de inventario médico - CayoSalud</title><style>@page{size:13in 8.5in;margin:0.38in}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#24323c;margin:0;font-size:9px}.head{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #1b6b61;padding-bottom:9px;margin-bottom:12px}.brand{display:flex;align-items:center;gap:10px}.brand img{width:62px;height:50px;object-fit:contain}.brand b{font-size:15px;display:block;color:#174e49}.brand small{color:#64737c;letter-spacing:1.3px}.doc{text-align:right}.doc h1{font-size:17px;margin:0 0 4px;color:#173f4b}.doc p{margin:2px 0;color:#5b6870}.metrics{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin:12px 0}.metric{border:1px solid #d8e1e3;border-radius:6px;padding:7px}.metric small{display:block;color:#667780;font-size:8px;text-transform:uppercase}.metric b{display:block;font-size:17px;margin-top:4px;color:#174e49}.note{background:#f2f7f6;border-left:3px solid #1b6b61;padding:7px;margin:9px 0;color:#40535a}.section-title{font-size:12px;color:#174e49;margin:18px 0 5px;padding-bottom:4px;border-bottom:1px solid #cbd7d9}table{width:100%;border-collapse:collapse;margin-top:7px;table-layout:auto}thead{display:table-header-group}tfoot{display:table-footer-group}th{background:#eaf1f1;color:#28434b;text-align:left;font-size:7.5px;letter-spacing:.3px;padding:6px 5px;border-bottom:1px solid #cbd7d9}td{padding:5px;border-bottom:1px solid #e1e7e8;vertical-align:top;font-size:8px;overflow-wrap:anywhere}td small{display:block;color:#6b7a81;margin-top:2px}.num{text-align:right;white-space:nowrap}.status{font-weight:bold;font-size:7px;padding:3px 5px;border-radius:10px;white-space:nowrap}.bad{background:#fde8e7;color:#a32c26}.warn{background:#fff1d8;color:#8c5b08}.good{background:#e3f4eb;color:#216844}.foot{display:flex;justify-content:space-between;margin-top:14px;padding-top:7px;border-top:1px solid #d6dfe1;color:#69777e;font-size:8px}.signatures{display:flex;justify-content:flex-end;gap:65px;margin:28px 20px 5px}.signatures div{width:180px;text-align:center;border-top:1px solid #4d5c63;padding-top:5px}.actions{text-align:center;margin:14px}@media print{.actions{display:none}table{page-break-inside:auto}tr{break-inside:avoid;page-break-inside:avoid}.section-title{break-after:avoid;page-break-after:avoid}}</style></head><body><header class="head"><div class="brand"><img src="'+esc(logoAsset)+'" alt="Logo"><div><b>AGROINDUSTRIAS CAYO BLANCO</b><small>CayoSalud · SALUD OCUPACIONAL</small></div></div><div class="doc"><h1>REPORTE GENERAL DE INVENTARIO MÉDICO</h1><p>Generado: '+new Intl.DateTimeFormat('es-HN',{dateStyle:'long',timeStyle:'short'}).format(today)+'</p><p>Área responsable del reporte: Recursos Humanos</p></div></header><section class="metrics"><div class="metric"><small>Productos activos</small><b>'+items.length+'</b></div><div class="metric"><small>Unidades disponibles</small><b>'+totalUnits.toLocaleString('es-HN')+'</b></div><div class="metric"><small>Productos bajo mínimo</small><b>'+lowCount+'</b></div><div class="metric"><small>Lotes vencidos</small><b>'+expired+'</b></div><div class="metric"><small>Vencen en 90 días</small><b>'+soon+'</b></div></section><div class="note">Existencias registradas por producto y lote, fecha de vencimiento, proveedor y estado. '+noStock+' productos no tienen unidades disponibles. El historial incluye los últimos '+movements.length+' movimientos cargados desde el sistema.</div><h2 class="section-title">1. EXISTENCIAS POR PRODUCTO Y LOTE</h2><table><thead><tr><th>CÓDIGO</th><th>PRODUCTO / PRESENTACIÓN</th><th>LOTE</th><th>VENCIMIENTO</th><th>EXISTENCIA</th><th>PROVEEDOR</th><th>ESTADO</th></tr></thead><tbody>'+tableRows+'</tbody></table><h2 class="section-title">2. HISTORIAL DE ENTRADAS Y SALIDAS</h2><table><thead><tr><th>FECHA Y HORA</th><th>PRODUCTO</th><th>LOTE</th><th>MOVIMIENTO</th><th>CANTIDAD</th><th>MOTIVO</th><th>REFERENCIA</th></tr></thead><tbody>'+movementRows+'</tbody></table><div class="signatures"><div>Elaborado por<br><b>Recursos Humanos</b></div><div>Recibido / revisado<br><b>Enfermería</b></div></div><footer class="foot"><span>Documento generado desde CayoSalud · Uso interno</span><span>Las existencias corresponden al momento de generación del reporte.</span></footer><div class="actions"><button onclick="window.print()">Imprimir / Guardar como PDF</button></div></body></html>');
  win.document.close();win.focus();
}
function EmployeeDossier({employee,cares,incapacities,accidents,referrals,onClose}){
  const personCares=cares.filter(x=>x.employee_id===employee.id);
  const personIncap=incapacities.filter(x=>x.employee_id===employee.id);
  const personAccidents=accidents.filter(x=>x.employee_id===employee.id);
  const personRefs=referrals.filter(x=>x.employee_id===employee.id);
  const events=[
    ...personCares.map(x=>({date:x.attended_at,type:'Atención',title:x.reason||'Atención de enfermería',detail:x.care_type,icon:'care',id:x.id})),
    ...personIncap.map(x=>({date:x.issued_at,type:'Incapacidad',title:x.incapacity_type,detail:'Desde '+dateLabel(x.start_date)+' hasta '+dateLabel(x.end_date)+' · '+x.days_granted+' día(s)',icon:'incap',id:x.id})),
    ...personAccidents.map(x=>({date:x.occurred_at,type:'Accidente laboral',title:x.injury_type||'Accidente registrado',detail:x.work_site||x.incident_location||'Lugar no especificado',icon:'accident',id:x.id})),
    ...personRefs.map(x=>({date:x.referred_at,type:'Referencia médica',title:x.destination_name,detail:x.referral_status==='attended'?'Atendida':x.referral_status==='follow_up_required'?'Seguimiento requerido':x.referral_status==='closed'?'Cerrada':'Emitida',icon:'ref',id:x.id}))
  ].sort((a,b)=>new Date(b.date)-new Date(a.date));
  return <section className="employee-dossier">
    <div className="dossier-head"><div><span className="eyebrow">EXPEDIENTE INTEGRAL DEL COLABORADOR</span><h2>{employee.full_name}</h2><p>{employee.employee_code} · {employee.identity_number||'Identidad no registrada'}</p></div><button className="button button-secondary" onClick={onClose}><X size={16}/> Cerrar</button></div>
    <div className="dossier-profile"><div className="dossier-avatar">{employee.full_name?.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase()}</div><div className="dossier-facts"><div><small>Puesto</small><b>{employee.job_title||'No registrado'}</b></div><div><small>Finca</small><b>{employee.work_site||'No registrada'}</b></div><div><small>Departamento</small><b>{employee.department||'No registrado'}</b></div><div><small>Ingreso</small><b>{dateLabel(employee.hire_date)}</b></div><div><small>Estado</small><b>{employee.record_status==='validated'?'Validado':employee.record_status==='inactive'?'Inactivo':'Pendiente de validación'}</b></div></div></div>
    <div className="dossier-counts"><div><b>{personCares.length}</b><span>Atenciones</span></div><div><b>{personIncap.length}</b><span>Incapacidades</span></div><div><b>{personAccidents.length}</b><span>Accidentes</span></div><div><b>{personRefs.length}</b><span>Referencias</span></div></div>
    <div className="dossier-section-head"><div><h3>Historial de salud ocupacional</h3><p>Actividad registrada en orden cronológico</p></div></div>
    {events.length?<div className="dossier-timeline">{events.map((ev,i)=><article className="dossier-event" key={ev.type+'-'+ev.id}><span className={'dossier-event-mark '+ev.icon}></span><div className="dossier-event-body"><div className="dossier-event-top"><b>{ev.type}</b><time>{dateLabel(ev.date)}</time></div><strong>{ev.title}</strong><p>{ev.detail}</p></div></article>)}</div>:<div className="dossier-empty"><HeartPulse size={22}/><b>Sin movimientos registrados</b><span>Las atenciones y documentos asociados aparecerán aquí.</span></div>}
  </section>;
}
function CareTable({data}){return <div className="table-wrap"><table><thead><tr><th>FECHA</th><th>COLABORADOR</th><th>TIPO</th><th>MOTIVO</th><th>REPORTE</th></tr></thead><tbody>{data.map(c=><tr key={c.id}><td data-label="Fecha">{dateLabel(c.attended_at)}</td><td data-label="Colaborador"><b>{c.employees?.full_name||'—'}</b><small>{c.employees?.employee_code||''}</small></td><td data-label="Tipo">{({consultation:'Consulta',first_aid:'Primeros auxilios',curation:'Curación',follow_up:'Seguimiento',other:'Otro'})[c.care_type]||c.care_type}</td><td data-label="Motivo">{c.reason||'—'}</td><td data-label="Reporte"><button type="button" className="text-button" onClick={()=>printCareReport(c,'ihss')}>Imprimir REMG.02</button>{c.incapacity_days>0&&<button type="button" className="text-button" onClick={()=>printCareReport(c,'incapacity')}>Imprimir REMG.01</button>}{c.referral_destination==='hospital_san_francisco'&&<button type="button" className="text-button" onClick={()=>printCareReport(c,'emergency')}>Imprimir REMG.07</button>}</td></tr>)}{!data.length&&<Empty cols="5"/>}</tbody></table></div>}
function Empty({cols}){return <tr><td className="empty" colSpan={Number(cols)}>Todavía no hay registros.</td></tr>}
function Field({label,value,onChange,type='text',required=false,wide=false,min,max,step,placeholder=''}){return <label className={`field ${wide?'wide':''}`}>{label}<input type={type} value={value} onChange={e=>onChange(e.target.value)} required={required} min={min} max={max} step={step} placeholder={placeholder}/></label>}
function FormActions({saving,close}){return <div className="modal-actions form-actions"><button type="button" className="button button-secondary" onClick={close}>Cancelar</button><button className="button button-primary" disabled={saving}>{saving?'Guardando…':'Guardar registro'}</button></div>}
export default App;
