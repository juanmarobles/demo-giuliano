import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, CarFront, Check, CircleDollarSign,
  ClipboardList, Eye, Filter, ImagePlus,
  MapPin, MessageCircle, Pencil, Plus, Search, Settings, ShieldCheck,
  SlidersHorizontal, Trash2, X, ShoppingCart
} from "lucide-react";
import { toast } from "sonner";

type VehicleStatus = "Disponible" | "Reservado" | "Vendido";
type Vehicle = {
  id: string; title: string; brand: string; model: string; version: string;
  year: number; km: number; price: number; fuel: string; transmission: string;
  color: string; location: string; description: string; status: VehicleStatus;
  published: boolean; images: string[]; createdAt: string;
};
type Lead = { id: string; vehicleId: string; vehicleTitle: string; name: string; phone: string; message: string; createdAt: string; status: string };
type Reservation = { id: string; groupId?: string; vehicleId: string; vehicleTitle: string; vehicleYear: number; vehiclePrice: number; vehicleCreatedAt?: string; customerName?: string; dni?: string; depositAmount: number; commissionAmount: number; commissionPercent?: number; createdAt: string; status: "Pendiente de aprobación" | "Aprobada" | "Rechazada" };
type BusinessSettings = { minDeposit: number; commissionPercent: number };
const STORAGE_VEHICLES = "nuvio_demo_vehicles_v1";
const STORAGE_LEADS = "nuvio_demo_leads_v1";
const STORAGE_RESERVATIONS = "nuvio_demo_reservations_v1";
const STORAGE_SETTINGS = "chocados_online_settings_v1";
const DEFAULT_SETTINGS: BusinessSettings = { minDeposit: 100000, commissionPercent: 10 };
const FALLBACK_VEHICLE_IMAGE = "/vehicles/auto-chocado.webp";
const money = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
const seedVehicles: Vehicle[] = [
  { id: "v1", title: "Toyota Corolla", brand: "Toyota", model: "Corolla", version: "2.0 XEI", year: 2021, km: 91000, price: 32900000, fuel: "Nafta", transmission: "Manual", color: "Blanco", location: "Resistencia", description: "Unidad en excelente estado general. Documentación disponible para revisar. Consultanos para más información y coordinar una visita.", status: "Disponible", published: true, images: [FALLBACK_VEHICLE_IMAGE], createdAt: "2026-11-20" },
  { id: "v2", title: "Renault Captur", brand: "Renault", model: "Captur", version: "2.0 Intens", year: 2017, km: 123000, price: 19200000, fuel: "Nafta", transmission: "Manual", color: "Bordó", location: "Resistencia", description: "Vehículo siniestrado. Se entrega información y fotografías adicionales a interesados.", status: "Disponible", published: true, images: [FALLBACK_VEHICLE_IMAGE], createdAt: "2026-11-19" },
  { id: "v3", title: "Fiat Palio", brand: "Fiat", model: "Palio", version: "1.6 Essence 5 puertas", year: 2015, km: 97000, price: 13500000, fuel: "Nafta", transmission: "Manual", color: "Blanco", location: "Corrientes", description: "Publicación de demostración. Consultar disponibilidad y condiciones.", status: "Disponible", published: true, images: [FALLBACK_VEHICLE_IMAGE], createdAt: "2026-11-18" },
  { id: "v4", title: "Toyota Hilux", brand: "Toyota", model: "Hilux", version: "2.8 DX 4x2", year: 2019, km: 84000, price: 28900000, fuel: "Diesel", transmission: "Manual", color: "Gris plata", location: "Resistencia", description: "Unidad para muestra del catálogo. Los datos son ilustrativos y deberán validarse con el negocio.", status: "Reservado", published: true, images: [FALLBACK_VEHICLE_IMAGE], createdAt: "2026-11-17" },
  { id: "v5", title: "Toyota Etios", brand: "Toyota", model: "Etios", version: "1.5 XLS", year: 2018, km: 76000, price: 16400000, fuel: "Nafta", transmission: "Manual", color: "Blanco", location: "Formosa", description: "Vehículo disponible para consulta. Escribinos para recibir detalles.", status: "Disponible", published: true, images: [FALLBACK_VEHICLE_IMAGE], createdAt: "2026-11-16" },
  { id: "v6", title: "Toyota Yaris", brand: "Toyota", model: "Yaris", version: "1.5 XLS CVT", year: 2022, km: 51000, price: 24500000, fuel: "Nafta", transmission: "Automática", color: "Blanco", location: "Resistencia", description: "Ejemplo de publicación de vehículo. Información sujeta a confirmación.", status: "Vendido", published: true, images: [FALLBACK_VEHICLE_IMAGE], createdAt: "2026-11-15" },
];
function load<T,>(key: string, fallback: T): T { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } }
function save(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)); }
function useDemoData() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => load(STORAGE_VEHICLES, seedVehicles));
  const [leads, setLeads] = useState<Lead[]>(() => load(STORAGE_LEADS, []));
  const [reservations, setReservations] = useState<Reservation[]>(() => load(STORAGE_RESERVATIONS, []));
  const [settings, setSettings] = useState<BusinessSettings>(() => load(STORAGE_SETTINGS, DEFAULT_SETTINGS));
  useEffect(() => save(STORAGE_VEHICLES, vehicles), [vehicles]);
  useEffect(() => save(STORAGE_LEADS, leads), [leads]);
  useEffect(() => save(STORAGE_RESERVATIONS, reservations), [reservations]);
  useEffect(() => save(STORAGE_SETTINGS, settings), [settings]);
  return { vehicles, setVehicles, leads, setLeads, reservations, setReservations, settings, setSettings };
}
function Header({ admin = false, showCart = false, cartCount = 0, onOpenCart }: { admin?: boolean; showCart?: boolean; cartCount?: number; onOpenCart?: () => void }) {
  return <header className="topbar"><Link to="/catalog" className="brand" aria-label="Chocados Online - Inicio"><img className="brand-logo" src="/chocados-online.png" alt="Chocados Online" /></Link><nav><NavLink to="/catalog">Vehículos</NavLink><NavLink to="/admin">Administración</NavLink></nav><div className="top-actions">{showCart && <button className="btn btn-dark cart-open-btn cart-header-btn" onClick={onOpenCart}><ShoppingCart size={16} /> Carrito <span className="cart-count">{cartCount}</span></button>}<span className="demo-pill"><span /> DEMO INTERACTIVA</span>{admin && <Link className="btn btn-dark btn-small" to="/catalog"><Eye size={15} /> Ver sitio</Link>}</div></header>;
}
function Shell({ children, admin = false, showCart = false, cartCount = 0, onOpenCart }: { children: React.ReactNode; admin?: boolean; showCart?: boolean; cartCount?: number; onOpenCart?: () => void }) {
  return <><Header admin={admin} showCart={showCart} cartCount={cartCount} onOpenCart={onOpenCart} />{children}<footer className="footer"><span>Chocados Online · Plataforma demostrativa</span><span>Los datos se guardan localmente en este navegador</span></footer></>;
}
function VehicleCard({ v, onAddToCart, inCart }: { v: Vehicle; onAddToCart: (v: Vehicle) => void; inCart: boolean }) {
  return <Link to={`/vehicle/${v.id}`} className="vehicle-card"><div className="vehicle-photo"><img src={v.images[0] || FALLBACK_VEHICLE_IMAGE} alt={v.title} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_VEHICLE_IMAGE; }} /><span className={`status status-${v.status.toLowerCase()}`}>{v.status}</span><button className="favorite" type="button" onClick={e => { e.preventDefault(); e.stopPropagation(); toast.success("Vehículo agregado a favoritos (demo)"); }}>♡</button></div><div className="vehicle-info"><div className="vehicle-title-row"><h3>{v.title}</h3><span>{v.year}</span></div><p className="version">{v.version}</p><div className="specs"><span>{v.km.toLocaleString("es-AR")} km</span><span>{v.transmission}</span><span>{v.fuel}</span></div><div className="price">{money(v.price)}</div><div className="location"><MapPin size={14} />{v.location}</div><button type="button" className="btn btn-outline btn-wide vehicle-add-cart" onClick={e => { e.preventDefault(); e.stopPropagation(); onAddToCart(v); }}>{inCart ? "Agregar otro" : "Agregar al carrito"} <ShoppingCart size={15} /></button></div></Link>;
}

function CartDrawer({ open, onClose, vehicles, cart, settings, onRemove, onConfirm }: {
  open: boolean; onClose: () => void; vehicles: Vehicle[]; cart: string[];
  settings: BusinessSettings; onRemove: (id: string) => void; onConfirm: () => void;
}) {
  if (!open) return null;
  const items = cart.map(id => vehicles.find(v => v.id === id)).filter((v): v is Vehicle => Boolean(v));
  const subtotal = items.reduce((sum, v) => sum + v.price, 0);
  const depositTotal = items.length * settings.minDeposit;
  return <div className="cart-overlay" onMouseDown={onClose}>
    <aside className="cart-drawer" onMouseDown={e => e.stopPropagation()} aria-label="Carrito de compras">
      <div className="cart-drawer-header">
        <div><span className="eyebrow">CHOCADOS ONLINE</span><h2>Carrito de compras</h2><p>{items.length} {items.length === 1 ? "vehículo seleccionado" : "vehículos seleccionados"}</p></div>
        <button className="cart-close" onClick={onClose} aria-label="Cerrar carrito"><X /></button>
      </div>
      <div className="cart-items">
        {items.length ? items.map(v => <article className="cart-item" key={v.id}>
          <img src={v.images[0] || FALLBACK_VEHICLE_IMAGE} alt={v.title} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_VEHICLE_IMAGE; }} />
          <div className="cart-item-info"><b>{v.title}</b><span>{v.year} · {v.version}</span><strong>{money(v.price)}</strong></div>
          <button className="cart-remove" onClick={() => onRemove(v.id)} aria-label={`Quitar ${v.title}`}><Trash2 size={17}/></button>
        </article>) : <div className="cart-empty"><ShoppingCart size={38}/><h3>Tu carrito está vacío</h3><p>Agregá vehículos del catálogo para continuar.</p></div>}
      </div>
      <div className="cart-summary">
        <div className="cart-total-line"><span>Subtotal ({items.length} {items.length === 1 ? "vehículo" : "vehículos"})</span><b>{money(subtotal)}</b></div>
        <div className="cart-total-line cart-deposit-line"><span>Seña por vehículo</span><b>{money(settings.minDeposit)}</b></div>
        <div className="cart-total-line cart-deposit-total"><span>Seña total ({items.length} × {money(settings.minDeposit)})</span><b>{money(depositTotal)}</b></div>
        <small>El importe de la seña se calcula multiplicando el mínimo configurado por Giuliano por la cantidad de vehículos. No se realiza ningún cobro en esta demo.</small>
        <button className="btn btn-dark btn-wide" disabled={!items.length} onClick={onConfirm}>Confirmar seña <ArrowRight size={16}/></button>
        <button className="btn btn-outline btn-wide" onClick={onClose}>Seguir comprando</button>
      </div>
    </aside>
  </div>;
}

function Catalog({ vehicles, cart, onAddToCart, onOpenCart }: { vehicles: Vehicle[]; cart: string[]; onAddToCart: (v: Vehicle) => void; onOpenCart: () => void }) {
  const [search, setSearch] = useState(""); const [brand, setBrand] = useState("Todas"); const [fuel, setFuel] = useState("Todos"); const [trans, setTrans] = useState("Todas"); const [min, setMin] = useState(""); const [max, setMax] = useState(""); const [sort, setSort] = useState("recommended"); const [filters, setFilters] = useState(false);
  const published = vehicles.filter(v => v.published && v.status !== "Vendido");
  const brands = ["Todas", ...Array.from(new Set(published.map(v => v.brand)))];
  const filtered = useMemo(() => published.filter(v => (`${v.title} ${v.version}`.toLowerCase().includes(search.toLowerCase())) && (brand === "Todas" || v.brand === brand) && (fuel === "Todos" || v.fuel === fuel) && (trans === "Todas" || v.transmission === trans) && (!min || v.price >= Number(min)) && (!max || v.price <= Number(max))).sort((a, b) => sort === "priceAsc" ? a.price - b.price : sort === "priceDesc" ? b.price - a.price : sort === "year" ? b.year - a.year : 0), [published, search, brand, fuel, trans, min, max, sort]);
  return <Shell showCart cartCount={cart.length} onOpenCart={onOpenCart}><main className="catalog-wrap"><div className="catalog-heading"><div><div className="eyebrow">INVENTARIO SELECCIONADO</div><h1>Encontrá tu próximo <em>vehículo</em></h1><p>Explorá oportunidades y consultá directamente con nuestro equipo.</p></div><div className="catalog-heading-actions"><div className="stock-count"><strong>{filtered.length.toString().padStart(2, "0")}</strong><span>vehículos disponibles</span></div></div></div>
    <div className="catalog-toolbar"><label className="searchbox"><Search size={18} /><input placeholder="Buscar por marca o modelo..." value={search} onChange={e => setSearch(e.target.value)} /></label><button className="btn btn-outline filter-toggle" onClick={() => setFilters(!filters)}><SlidersHorizontal size={17} /> Filtros</button><label className="sort-control">Ordenar por <select value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">Recomendados</option><option value="priceAsc">Menor precio</option><option value="priceDesc">Mayor precio</option><option value="year">Más nuevos</option></select></label></div>
    <div className="catalog-layout"><aside className={`filters ${filters ? "filters-open" : ""}`}><div className="filter-head"><strong><Filter size={16} /> Filtrar vehículos</strong><button onClick={() => { setBrand("Todas"); setFuel("Todos"); setTrans("Todas"); setMin(""); setMax(""); setSearch(""); }}>Limpiar</button></div><label>Marca<select value={brand} onChange={e => setBrand(e.target.value)}>{brands.map(x => <option key={x}>{x}</option>)}</select></label><label>Precio desde<input type="number" placeholder="Mínimo" value={min} onChange={e => setMin(e.target.value)} /></label><label>Precio hasta<input type="number" placeholder="Máximo" value={max} onChange={e => setMax(e.target.value)} /></label><label>Combustible<select value={fuel} onChange={e => setFuel(e.target.value)}><option>Todos</option><option>Nafta</option><option>Diesel</option></select></label><label>Transmisión<select value={trans} onChange={e => setTrans(e.target.value)}><option>Todas</option><option>Manual</option><option>Automática</option></select></label><div className="filter-note">Los filtros se aplican sobre el inventario cargado en esta demostración.</div></aside><section className="results"><div className="results-meta"><span>Mostrando <b>{filtered.length}</b> de {published.length} vehículos</span><span>Precios de referencia · ARS</span></div>{filtered.length ? <div className="vehicle-grid">{filtered.map(v => <VehicleCard key={v.id} v={v} onAddToCart={onAddToCart} inCart={cart.includes(v.id)} />)}</div> : <div className="empty"><CarFront size={38} /><h3>No encontramos vehículos</h3><p>Probá modificar los filtros de búsqueda.</p></div>}</section></div></main></Shell>;
}
function VehicleDetail({ vehicles, onLead, onReservation, settings, onAddToCart, cart, onOpenCart }: { vehicles: Vehicle[]; onLead: (lead: Lead) => void; onReservation: (reservation: Reservation) => void; settings: BusinessSettings; onAddToCart: (v: Vehicle) => void; cart: string[]; onOpenCart: () => void }) {
  const { id } = useParams(); const v = vehicles.find(x => x.id === id); const [active, setActive] = useState(0); const [show, setShow] = useState(false); const [showReservation, setShowReservation] = useState(false);
  if (!v) return <Shell><div className="empty page-empty"><h2>Vehículo no encontrado</h2><Link to="/catalog" className="btn btn-dark">Volver al catálogo</Link></div></Shell>;
  return <Shell showCart cartCount={cart.length} onOpenCart={onOpenCart}><main className="detail-wrap"><Link to="/catalog" className="back-link"><ArrowLeft size={16} /> Volver al catálogo</Link><div className="detail-grid"><section><div className="hero-image"><img src={v.images[active] || FALLBACK_VEHICLE_IMAGE} alt={v.title} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_VEHICLE_IMAGE; }} /><span className={`status status-${v.status.toLowerCase()}`}>{v.status}</span></div><div className="thumbs">{v.images.map((img, i) => <button className={active === i ? "active" : ""} onClick={() => setActive(i)} key={img}><img src={img} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_VEHICLE_IMAGE; }} /></button>)}</div></section><section className="detail-info"><div className="eyebrow">PUBLICACIÓN · {v.location.toUpperCase()}</div><h1>{v.title}</h1><p className="detail-version">{v.version}</p><div className="detail-price">{money(v.price)}</div><div className="detail-spec-grid"><div><span>Año</span><b>{v.year}</b></div><div><span>Kilometraje</span><b>{v.km.toLocaleString("es-AR")} km</b></div><div><span>Transmisión</span><b>{v.transmission}</b></div><div><span>Combustible</span><b>{v.fuel}</b></div><div><span>Color</span><b>{v.color}</b></div><div><span>Ubicación</span><b>{v.location}</b></div></div><div className="detail-actions"><button className="btn btn-outline btn-wide" onClick={onOpenCart}><ShoppingCart size={18} /> Carrito ({cart.length})</button><button className="btn btn-dark btn-wide" onClick={() => setShow(true)}><MessageCircle size={18} /> Consultar por este vehículo</button><button className="btn btn-outline btn-wide" onClick={() => setShowReservation(true)}><CircleDollarSign size={18} /> Solicitar seña</button><button className="btn btn-outline btn-wide" onClick={() => onAddToCart(v)}><Plus size={18} /> Agregar al carrito</button></div><div className="description"><h3>Descripción</h3><p>{v.description}</p></div><div className="trust-note"><ShieldCheck size={19} /><span>Publicación administrada y validada por el equipo comercial.</span></div></section></div></main>{show && <LeadModal vehicle={v} onClose={() => setShow(false)} onSubmit={onLead} />}{showReservation && <ReservationModal vehicle={v} onClose={() => setShowReservation(false)} onSubmit={onReservation} settings={settings} />}</Shell>;
}
function LeadModal({ vehicle, onClose, onSubmit }: { vehicle: Vehicle; onClose: () => void; onSubmit: (lead: Lead) => void }) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [message, setMessage] = useState(`Hola, quisiera recibir más información sobre ${vehicle.title}.`);
  function submit(e: FormEvent) { e.preventDefault(); if (!name.trim() || !phone.trim()) { toast.error("Completá tu nombre y teléfono"); return; } onSubmit({ id: crypto.randomUUID(), vehicleId: vehicle.id, vehicleTitle: vehicle.title, name, phone, message, createdAt: new Date().toISOString(), status: "Nueva" }); toast.success("Consulta registrada en la demostración"); onClose(); }
  return <div className="modal-backdrop" onClick={onClose}><form className="modal" onSubmit={submit} onClick={e => e.stopPropagation()}><button type="button" className="modal-close" onClick={onClose}><X /></button><div className="eyebrow">CONTACTO COMERCIAL</div><h2>Consultar vehículo</h2><p className="muted">{vehicle.title} · {vehicle.year}</p><label>Nombre y apellido<input value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" autoFocus /></label><label>Teléfono / WhatsApp<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Ej. 3624..." /></label><label>Mensaje<textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} /></label><button className="btn btn-dark btn-wide" type="submit">Enviar consulta</button><small>La consulta se guarda localmente para mostrar el flujo. No se envía a un servidor.</small></form></div>;
}

function ReservationModal({ vehicle, onClose, onSubmit, settings }: { vehicle: Vehicle; onClose: () => void; onSubmit: (reservation: Reservation) => void; settings: BusinessSettings }) {
  const [amount, setAmount] = useState(String(settings.minDeposit));
  const depositAmount = Number(amount);
  const commission = Math.round(vehicle.price * settings.commissionPercent / 100);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!Number.isFinite(depositAmount) || depositAmount < settings.minDeposit) {
      toast.error(`La seña mínima es de ${money(settings.minDeposit)}`);
      return;
    }
    onSubmit({
      id: crypto.randomUUID(),
      vehicleId: vehicle.id,
      vehicleTitle: vehicle.title,
      vehicleYear: vehicle.year,
      vehiclePrice: vehicle.price,
      vehicleCreatedAt: vehicle.createdAt,
      depositAmount,
      commissionAmount: commission,
      commissionPercent: settings.commissionPercent,
      createdAt: new Date().toISOString(),
      status: "Pendiente de aprobación"
    });
    toast.success("Solicitud de seña registrada. Quedó pendiente de aprobación.");
    onClose();
  }
  return <div className="modal-backdrop" onClick={onClose}><form className="modal" onSubmit={submit} onClick={e => e.stopPropagation()}><button type="button" className="modal-close" onClick={onClose}><X /></button><div className="eyebrow">SOLICITUD DE SEÑA</div><h2>Señar vehículo</h2><p className="muted">{vehicle.title} · {vehicle.year}</p><div className="reservation-calculation"><div><span>Precio del vehículo</span><b>{money(vehicle.price)}</b></div></div><label>¿Con cuánto querés señar?<input type="number" min={settings.minDeposit} step="1000" value={amount} onChange={e => setAmount(e.target.value)} placeholder={`Mínimo ${money(settings.minDeposit)}`} required /></label><p className="reservation-minimum">La seña debe ser de al menos <strong>{money(settings.minDeposit)}</strong>.</p><div className="reservation-calculation"><div><span>Importe de la seña</span><strong>{money(Number.isFinite(depositAmount) ? depositAmount : 0)}</strong></div></div><button className="btn btn-dark btn-wide" type="submit">Enviar solicitud de seña</button><small>Esta es una demostración: no se realiza ningún cobro. Los datos personales se tomarán del registro de usuario cuando esa funcionalidad esté disponible. La solicitud queda pendiente de aprobación del administrador.</small></form></div>;
}

function Admin({ vehicles, setVehicles, leads, reservations, setReservations, settings, setSettings }: { vehicles: Vehicle[]; setVehicles: (v: Vehicle[]) => void; leads: Lead[]; reservations: Reservation[]; setReservations: (r: Reservation[]) => void; settings: BusinessSettings; setSettings: (s: BusinessSettings) => void }) {
  const [tab, setTab] = useState("vehicles");
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [query, setQuery] = useState("");
  const [expandedReservationId, setExpandedReservationId] = useState<string | null>(null);
  const [minDepositInput, setMinDepositInput] = useState(String(settings.minDeposit));
  const [commissionInput, setCommissionInput] = useState(String(settings.commissionPercent));
  const active = vehicles.filter(v => v.status === "Disponible").length;
  const visible = vehicles.filter(v => (v.title + " " + v.brand).toLowerCase().includes(query.toLowerCase()));

  function remove(id: string) {
    if (confirm("¿Eliminar este vehículo de la demo?")) {
      setVehicles(vehicles.filter(v => v.id !== id));
      toast.success("Vehículo eliminado");
    }
  }
  function togglePublish(v: Vehicle) {
    setVehicles(vehicles.map(x => x.id === v.id ? { ...x, published: !x.published } : x));
    toast.success(v.published ? "Publicación pausada" : "Vehículo publicado");
  }
  function updateReservationStatus(id: string, status: Reservation["status"]) {
    const selected = reservations.find(r => r.id === id);
    if (!selected) return;
    const operationId = selected.groupId || selected.id;
    setReservations(reservations.map(r => (r.groupId || r.id) === operationId ? { ...r, status } : r));
    toast.success(`Operación ${status.toLowerCase()}`);
  }

  const reservationGroups = Object.values(reservations.reduce<Record<string, Reservation[]>>((groups, reservation) => {
    const key = reservation.groupId || reservation.id;
    (groups[key] ||= []).push(reservation);
    return groups;
  }, {})).sort((a, b) => b[0].createdAt.localeCompare(a[0].createdAt));
  const approvedCommissions = reservations.filter(r => r.status === "Aprobada");

  return (
    <Shell admin>
      <main className="admin-wrap">
        <div className="admin-title">
          <div>
            <div className="eyebrow">ESPACIO DE GESTIÓN</div>
            <h1></h1>
            <p>Administrá el inventario y seguí las consultas del marketplace.</p>
          </div>
          <button className="btn btn-dark" onClick={() => setEditing({ id: crypto.randomUUID(), title: "", brand: "", model: "", version: "", year: 2020, km: 0, price: 0, fuel: "Nafta", transmission: "Manual", color: "A definir", location: "Resistencia", description: "", status: "Disponible", published: false, images: [], createdAt: new Date().toISOString() })}>
            <Plus size={17} /> Nuevo vehículo
          </button>
        </div>

        <div className="stats-grid">
          <Stat icon={<CarFront />} label="Vehículos cargados" value={vehicles.length} />
          <Stat icon={<Check />} label="Disponibles" value={active} />
          <Stat icon={<Eye />} label="Publicados" value={vehicles.filter(v => v.published).length} />
          <Stat icon={<MessageCircle />} label="Consultas recibidas" value={leads.length} />
        </div>

        <div className="admin-tabs">
          <button className={tab === "vehicles" ? "selected" : ""} onClick={() => setTab("vehicles")}><CarFront size={16} /> Vehículos</button>
          <button className={tab === "leads" ? "selected" : ""} onClick={() => setTab("leads")}><ClipboardList size={16} /> Consultas <span>{leads.length}</span></button>
          <button className={tab === "reservations" ? "selected" : ""} onClick={() => setTab("reservations")}><CircleDollarSign size={16} /> Señas <span>{reservationGroups.filter(group => group[0].status === "Pendiente de aprobación").length}</span></button>
          <button className={tab === "commissions" ? "selected" : ""} onClick={() => setTab("commissions")}><CircleDollarSign size={16} /> Comisiones <span>{approvedCommissions.length}</span></button>
          <button className={tab === "reports" ? "selected" : ""} onClick={() => setTab("reports")}><ClipboardList size={16} /> Reportes</button>
          <button className={tab === "settings" ? "selected" : ""} onClick={() => setTab("settings")}><Settings size={16} /> Configuración</button>
        </div>

        {tab === "vehicles" ? (
          <>
            <div className="table-toolbar">
              <label className="searchbox"><Search size={17} /><input placeholder="Buscar vehículo..." value={query} onChange={e => setQuery(e.target.value)} /></label>
              <span>{visible.length} registros</span>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Vehículo</th><th>Precio</th><th>Estado</th><th>Publicación</th><th>Acciones</th></tr></thead>
                <tbody>
                  {visible.map(v => (
                    <tr key={v.id}>
                      <td><div className="table-vehicle"><img src={v.images[0] || FALLBACK_VEHICLE_IMAGE} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_VEHICLE_IMAGE; }} /><div><b>{v.title}</b><small>{v.year} · {v.version}</small></div></div></td>
                      <td>{money(v.price)}</td>
                      <td><span className={`status status-${v.status.toLowerCase()}`}>{v.status}</span></td>
                      <td><button className={`publish-switch ${v.published ? "on" : ""}`} onClick={() => togglePublish(v)}>{v.published ? "Publicado" : "Oculto"}</button></td>
                      <td><div className="row-actions"><button title="Editar" onClick={() => setEditing(v)}><Pencil size={16} /></button><button title="Eliminar" onClick={() => remove(v.id)}><Trash2 size={16} /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visible.length && <div className="empty">No hay vehículos que coincidan.</div>}
            </div>
          </>
        ) : tab === "leads" ? (
          <div className="leads-list">
            {leads.length ? leads.slice().reverse().map(l => (
              <article className="lead-row" key={l.id}>
                <div className="lead-avatar">{l.name.slice(0, 1).toUpperCase()}</div>
                <div className="lead-content"><b>{l.name} <span>consultó por {l.vehicleTitle}</span></b><p>{l.message}</p><small>{l.phone} · {new Date(l.createdAt).toLocaleString("es-AR")}</small></div>
                <span className="lead-status">{l.status}</span>
              </article>
            )) : (
              <div className="empty"><MessageCircle size={34} /><h3>Todavía no hay consultas</h3><p>Las consultas enviadas desde el catálogo aparecerán acá.</p><Link to="/catalog" className="btn btn-outline">Probar catálogo</Link></div>
            )}
          </div>
        ) : tab === "reservations" ? (
          <div className="reservations-list">
            {reservationGroups.length ? reservationGroups.map(group => {
              const operation = group[0];
              const operationId = operation.groupId || operation.id;
              const expanded = expandedReservationId === operationId;
              const totalDeposit = group.reduce((sum, item) => sum + item.depositAmount, 0);
              return (
                <article className="reservation-row" key={operationId}>
                  <div className="lead-avatar"><CircleDollarSign size={18} /></div>
                  <div className="reservation-main">
                    <div className="reservation-heading">
                      <div>
                        <div className="reservation-buyer-line">
                          <b>{operation.customerName || "Comprador: datos pendientes de registro"}</b>
                          <button type="button" className="reservation-more-btn" aria-expanded={expanded} onClick={() => setExpandedReservationId(expanded ? null : operationId)}>
                            {expanded ? "Menos información" : "Más información"}
                          </button>
                        </div>
                        <small>{operation.dni ? `DNI: ${operation.dni} · ` : "Nombre y DNI se completarán con el registro de usuario · "}{new Date(operation.createdAt).toLocaleString("es-AR")}</small>
                      </div>
                      <span className={`reservation-status ${operation.status === "Aprobada" ? "approved" : operation.status === "Rechazada" ? "rejected" : "pending"}`}>{operation.status}</span>
                    </div>
                    {expanded && (
                      <section className="reservation-more-panel">
                        <h4>Información de la solicitud</h4>
                        <div className="reservation-more-grid">
                          <div><span>Nombre</span><b>{operation.customerName || "Pendiente de registro"}</b></div>
                          <div><span>DNI</span><b>{operation.dni || "Pendiente de registro"}</b></div>
                          <div><span>Cantidad de vehículos</span><b>{group.length}</b></div>
                          <div><span>Seña total</span><b>{money(totalDeposit)}</b></div>
                        </div>
                      </section>
                    )}
                    <div className="reservation-group-vehicles">
                      <b>{group.length} {group.length === 1 ? "vehículo señado" : "vehículos señados"}</b>
                      {group.map(item => (
                        <div className="reservation-group-vehicle" key={item.id}>
                          <span>{item.vehicleTitle} · {item.vehicleYear}</span>
                          <span>Precio: {money(item.vehiclePrice)}</span>
                          <span>Seña: {money(item.depositAmount)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="reservation-values">
                      <div><span>Precio total de vehículos</span><b>{money(group.reduce((sum, item) => sum + item.vehiclePrice, 0))}</b></div>
                      <div><span>Seña total</span><b>{money(totalDeposit)}</b></div>
                      <div><span>Comisión total estimada</span><b>{money(group.reduce((sum, item) => sum + item.commissionAmount, 0))}</b></div>
                    </div>
                    {operation.status === "Pendiente de aprobación" && (
                      <div className="reservation-actions">
                        <button className="btn btn-dark btn-small" onClick={() => updateReservationStatus(operation.id, "Aprobada")}><Check size={14} /> Aprobar operación</button>
                        <button className="btn btn-outline btn-small" onClick={() => updateReservationStatus(operation.id, "Rechazada")}><X size={14} /> Rechazar operación</button>
                      </div>
                    )}
                  </div>
                </article>
              );
            }) : (
              <div className="empty"><CircleDollarSign size={34} /><h3>Todavía no hay señas</h3><p>Las solicitudes realizadas desde el catálogo aparecerán acá.</p><Link to="/catalog" className="btn btn-outline">Probar catálogo</Link></div>
            )}
          </div>
        ) : tab === "commissions" ? (
          <div className="reservations-list">
            {approvedCommissions.length ? approvedCommissions.slice().reverse().map(r => (
              <article className="reservation-row commission-row" key={r.id}>
                <div className="lead-avatar"><CircleDollarSign size={18} /></div>
                <div className="reservation-main">
                  <div className="reservation-heading">
                    <div><b>{r.vehicleTitle} · {r.vehicleYear}</b><small>Operación aprobada · {new Date(r.createdAt).toLocaleString("es-AR")}</small></div>
                    <span className="reservation-status approved">Aprobada</span>
                  </div>
                  <div className="reservation-values">
                    <div><span>Precio de venta</span><b>{money(r.vehiclePrice)}</b></div>
                    <div><span>Comisión Giuliano ({r.commissionPercent ?? settings.commissionPercent}%)</span><b>{money(r.commissionAmount)}</b></div>
                    <div><span>Fecha de referencia (alta del vehículo)</span><b>{new Date(r.vehicleCreatedAt || r.createdAt).toLocaleDateString("es-AR")}</b></div>
                  </div>
                </div>
              </article>
            )) : (
              <div className="empty"><CircleDollarSign size={34} /><h3>Todavía no hay comisiones</h3><p>Las comisiones aparecerán acá cuando Giuliano apruebe una operación.</p></div>
            )}
          </div>
                ) : tab === "settings" ? (
          <section className="settings-panel">
            <div className="settings-panel-heading">
              <div className="eyebrow">AJUSTES DEL NEGOCIO</div>
              <h2>Configuración de señas</h2>
              <p>Definí el importe mínimo que puede ingresar un comprador y el porcentaje de comisión de Giuliano.</p>
            </div>
            <form className="settings-form" onSubmit={e => {
              e.preventDefault();
              const minDeposit = Number(minDepositInput);
              const commissionPercent = Number(commissionInput);
              if (!Number.isFinite(minDeposit) || minDeposit < 1) {
                toast.error("El mínimo de seña debe ser mayor que $0.");
                return;
              }
              if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 100) {
                toast.error("La comisión debe estar entre 0% y 100%.");
                return;
              }
              setSettings({ minDeposit: Math.round(minDeposit), commissionPercent });
              toast.success("Configuración guardada correctamente.");
            }}>
              <label className="settings-field">
                <span>Mínimo de seña (ARS)</span>
                <div className="settings-input-wrap"><span>$</span><input type="number" min="1" step="1" value={minDepositInput} onChange={e => setMinDepositInput(e.target.value)} required /></div>
                <small>El comprador no podrá solicitar una seña inferior a este importe.</small>
              </label>
              <label className="settings-field">
                <span>Comisión de Giuliano (%)</span>
                <div className="settings-input-wrap"><input type="number" min="0" max="100" step="0.5" value={commissionInput} onChange={e => setCommissionInput(e.target.value)} required /><span>%</span></div>
                <small>Se calcula sobre el precio total del vehículo.</small>
              </label>
              <div className="settings-summary">
                <b>Valores actuales</b>
                <span>Seña mínima: <strong>{money(settings.minDeposit)}</strong></span>
                <span>Comisión: <strong>{settings.commissionPercent}%</strong></span>
              </div>
              <button className="btn btn-dark" type="submit"><Check size={16} /> Guardar configuración</button>
            </form>
          </section>
        ) : tab === "reports" ? null : null}
      </main>
      {editing && <VehicleForm vehicle={editing} onClose={() => setEditing(null)} onSave={v => { const exists = vehicles.some(x => x.id === v.id); setVehicles(exists ? vehicles.map(x => x.id === v.id ? v : x) : [v, ...vehicles]); setEditing(null); toast.success(exists ? "Vehículo actualizado" : "Vehículo agregado al inventario"); }} />}
    </Shell>
  );
}
function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) { return <article className="stat-card"><span>{icon}</span><div><small>{label}</small><strong>{value.toString().padStart(2, "0")}</strong></div></article> }
function VehicleForm({ vehicle, onClose, onSave }: { vehicle: Vehicle; onClose: () => void; onSave: (v: Vehicle) => void }) {
  const [v, setV] = useState(vehicle); const [step, setStep] = useState(1);
  const update = (key: keyof Vehicle, value: unknown) => setV(old => ({ ...old, [key]: value }));
  function handleImages(e: ChangeEvent<HTMLInputElement>) { const files = Array.from(e.target.files || []); if (!files.length) return; files.forEach(file => { if (file.size > 900000) { toast.error(`${file.name}: máximo 900 KB por imagen para esta demo`); return; } const reader = new FileReader(); reader.onload = () => setV(old => ({ ...old, images: [...old.images, String(reader.result)] })); reader.readAsDataURL(file); }); }
  function submit(e: FormEvent) { e.preventDefault(); if (!v.title.trim() || !v.brand.trim() || !v.model.trim() || !v.price) { toast.error("Completá título, marca, modelo y precio"); setStep(1); return; } onSave(v); }
  return <div className="modal-backdrop" onClick={onClose}><form className="modal modal-large" onClick={e => e.stopPropagation()} onSubmit={submit}><button type="button" className="modal-close" onClick={onClose}><X /></button><div className="eyebrow">INVENTARIO · {vehicle.title ? "EDITAR" : "NUEVA PUBLICACIÓN"}</div><h2>{vehicle.title ? "Editar vehículo" : "Cargar vehículo"}</h2><div className="stepper"><span className={step === 1 ? "current" : ""}>01 Información</span><span className={step === 2 ? "current" : ""}>02 Fotos y publicación</span></div>
    {step === 1 ? <div className="form-grid"><label className="full">Título de publicación<input value={v.title} onChange={e => update("title", e.target.value)} placeholder="Ej. Toyota Corolla 2.0 XEI" /></label><label>Marca<input value={v.brand} onChange={e => update("brand", e.target.value)} placeholder="Toyota" /></label><label>Modelo<input value={v.model} onChange={e => update("model", e.target.value)} placeholder="Corolla" /></label><label>Versión<input value={v.version} onChange={e => update("version", e.target.value)} placeholder="2.0 XEI" /></label><label>Año<input type="number" min="1950" max="2035" value={v.year} onChange={e => update("year", Number(e.target.value))} /></label><label>Kilometraje<input type="number" min="0" value={v.km} onChange={e => update("km", Number(e.target.value))} /></label><label>Precio (ARS)<input type="number" min="1" value={v.price || ""} onChange={e => update("price", Number(e.target.value))} /></label><label>Combustible<select value={v.fuel} onChange={e => update("fuel", e.target.value)}><option>Nafta</option><option>Diesel</option><option>GNC</option><option>Híbrido</option><option>Eléctrico</option></select></label><label>Transmisión<select value={v.transmission} onChange={e => update("transmission", e.target.value)}><option>Manual</option><option>Automática</option></select></label><label>Color<input value={v.color} onChange={e => update("color", e.target.value)} /></label><label>Ubicación<input value={v.location} onChange={e => update("location", e.target.value)} /></label><label className="full">Descripción<textarea rows={3} value={v.description} onChange={e => update("description", e.target.value)} /></label></div> : <><label className="upload-box"><ImagePlus size={28} /><b>Agregar fotografías</b><span>Podés seleccionar varias imágenes. Se guardan en este navegador.</span><input type="file" accept="image/*" multiple onChange={handleImages} /></label><div className="form-thumbs">{v.images.map((img, i) => <div key={i}><img src={img} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_VEHICLE_IMAGE; }} /><button type="button" onClick={() => update("images", v.images.filter((_, n) => n !== i))}><X size={14} /></button></div>)}</div><div className="form-grid"><label>Estado<select value={v.status} onChange={e => update("status", e.target.value)}><option>Disponible</option><option>Reservado</option><option>Vendido</option></select></label><label>Visibilidad<select value={v.published ? "Publicado" : "Borrador"} onChange={e => update("published", e.target.value === "Publicado")}><option>Borrador</option><option>Publicado</option></select></label></div><div className="approval-note"><ShieldCheck size={18} /> En el sistema real, la publicación quedará bajo control del administrador. Esta demo simula la aprobación manual.</div></>}
    <div className="modal-actions">{step === 2 && <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Anterior</button>}<span />{step === 1 ? <button type="button" className="btn btn-dark" onClick={() => setStep(2)}>Siguiente <ArrowRight size={16} /></button> : <button type="submit" className="btn btn-dark"><Check size={16} /> Guardar vehículo</button>}</div>
  </form></div>;
}
function Reports() { return <Shell><main className="admin-wrap"><div className="admin-title"><div><div className="eyebrow">ESPACIO DE GESTIÓN</div><h1>Reportes</h1></div></div></main></Shell> }
function NotFound() { return <Shell><div className="empty page-empty"><h2>Página no encontrada</h2><Link to="/catalog" className="btn btn-dark">Ir al catálogo</Link></div></Shell> }
export default function App() {
  const { vehicles, setVehicles, leads, setLeads, reservations, setReservations, settings, setSettings } = useDemoData();
  const [cart, setCart] = useState<string[]>(() => load("chocados_online_cart_v1", []));
  const [cartOpen, setCartOpen] = useState(false);
  useEffect(() => save("chocados_online_cart_v1", cart), [cart]);
  function addLead(l: Lead) { setLeads([...leads, l]); }
  function addReservation(r: Reservation) { setReservations([...reservations, r]); }
  function addToCart(v: Vehicle) {
    if (v.status !== "Disponible" || !v.published) { toast.error("Este vehículo no está disponible para señar."); return; }
    if (cart.includes(v.id)) { toast.info("Este vehículo ya está en tu carrito."); setCartOpen(true); return; }
    setCart([...cart, v.id]);
    toast.success(`${v.title} agregado al carrito`);
  }
  function confirmCart() {
    const selected = cart.map(id => vehicles.find(v => v.id === id)).filter((v): v is Vehicle => Boolean(v));
    if (!selected.length) return;
    const createdAt = new Date().toISOString();
    const groupId = crypto.randomUUID();
    const newReservations: Reservation[] = selected.map(v => ({
      id: crypto.randomUUID(),
      groupId,
      vehicleId: v.id,
      vehicleTitle: v.title,
      vehicleYear: v.year,
      vehiclePrice: v.price,
      vehicleCreatedAt: v.createdAt,
      depositAmount: settings.minDeposit,
      commissionAmount: Math.round(v.price * settings.commissionPercent / 100),
      commissionPercent: settings.commissionPercent,
      createdAt,
      status: "Pendiente de aprobación"
    }));
    setReservations([...reservations, ...newReservations]);
    setCart([]);
    setCartOpen(false);
    toast.success(`Se registró una operación con ${selected.length} vehículo(s), pendiente de aprobación.`);
  }
  return <BrowserRouter>
    <Routes>
      <Route path="/" element={<Catalog vehicles={vehicles} cart={cart} onAddToCart={addToCart} onOpenCart={() => setCartOpen(true)} />} />
      <Route path="/catalog" element={<Catalog vehicles={vehicles} cart={cart} onAddToCart={addToCart} onOpenCart={() => setCartOpen(true)} />} />
      <Route path="/vehicle/:id" element={<VehicleDetail vehicles={vehicles} onLead={addLead} onReservation={addReservation} settings={settings} onAddToCart={addToCart} cart={cart} onOpenCart={() => setCartOpen(true)} />} />
      <Route path="/admin" element={<Admin vehicles={vehicles} setVehicles={setVehicles} leads={leads} reservations={reservations} setReservations={setReservations} settings={settings} setSettings={setSettings} />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} vehicles={vehicles} cart={cart} settings={settings} onRemove={id => setCart(cart.filter(x => x !== id))} onConfirm={confirmCart} />
  </BrowserRouter>;
}
