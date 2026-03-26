const API = '/api';
let token = localStorage.getItem('token');
let me = token ? JSON.parse(localStorage.getItem('me')) : null;
if (!token) { window.location.href = '/'; }
document.getElementById('who').innerText = me ? me.name + ' ('+me.role+')' : '';
document.getElementById('logout').onclick = () => { localStorage.removeItem('token'); localStorage.removeItem('me'); window.location.href = '/'; };

async function api(path, opts={}){
  opts.headers = opts.headers || {};
  if (token) opts.headers['Authorization'] = 'Bearer '+token;
  opts.headers['Content-Type'] = 'application/json';
  if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
  return fetch(API+path, opts).then(r=>r.json());
}

async function loadUsers(){
  const users = await api('/admin/users');
  const root = document.getElementById('users'); root.innerHTML='';
  users.forEach(u => { const d=document.createElement('div'); d.innerText = `${u.name} — ${u.email} — ${u.role}`; root.appendChild(d); });
}

async function loadAllBookings(){
  const list = await api('/bookings/all');
  const root = document.getElementById('allBookings'); root.innerHTML='';
  list.forEach(b=>{ const d=document.createElement('div'); d.className='booking'; d.innerHTML = `<div>${b.serviceType} — ${b.date} ${b.timeSlot} — ${b.status}</div>`; root.appendChild(d); });
}

async function loadPendingCenters(){
  const centers = await api('/centers?approved=false');
  const root = document.getElementById('pendingCenters');
  root.innerHTML = '';
  centers.forEach(c => {
    const d=document.createElement('div'); d.className='centerCard'; d.innerHTML = `<strong>${c.name}</strong> — ${c.address} — Owner: ${c.ownerId}`;
    const approve = document.createElement('button'); approve.innerText='Approve'; approve.onclick = async ()=>{ await api('/centers/'+c.id, { method:'PUT', body:{ approved:true } }); loadPendingCenters(); };
    d.appendChild(approve);
    root.appendChild(d);
  });
}

async function loadFeedbacks(){
  const list = await api('/feedback/all');
  const root = document.getElementById('allFeedback'); root.innerHTML='';
  list.forEach(f=>{ const d=document.createElement('div'); d.className='booking'; d.innerHTML = `<div>Booking ${f.bookingId} — Rating: ${f.rating} — ${f.comment}</div>`; root.appendChild(d); });
}

loadUsers(); loadAllBookings(); loadPendingCenters(); loadFeedbacks();

// Handle Add Center form submission
const addCenterForm = document.getElementById('addCenterForm');
if (addCenterForm){
  addCenterForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const name = document.getElementById('center_name').value.trim();
    const address = document.getElementById('center_address').value.trim();
    const contact = document.getElementById('center_contact').value.trim();
    const serviceTypesRaw = document.getElementById('center_services').value.trim();
    const slotsRaw = document.getElementById('center_slots').value.trim();
    const serviceTypes = serviceTypesRaw ? serviceTypesRaw.split(',').map(s=>s.trim()).filter(Boolean) : [];
    const availableSlots = slotsRaw ? slotsRaw.split(',').map(s=>s.trim()).filter(Boolean) : [];
    if (!name){ alert('Name is required'); return; }
    const body = { name, address, contact, serviceTypes, availableSlots };
    // Admin-created center should be approved immediately on the server-side if user is admin.
    const res = await api('/centers', { method:'POST', body });
    if (res.error) { alert(res.error); } else { alert('Center created'); addCenterForm.reset(); loadPendingCenters(); }
  });
}
