const API = '/api';
let token = null;
let me = null;

function api(path, opts={}){
  opts.headers = opts.headers || {};
  if (token) opts.headers['Authorization'] = 'Bearer '+token;
  opts.headers['Content-Type'] = 'application/json';
  if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
  return fetch(API+path, opts).then(r=>r.json());
}

document.getElementById('registerBtn').onclick = async ()=>{
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;
  const res = await api('/auth/register', { method:'POST', body:{ name, email, password, role } });
  if (res.token) { token = res.token; me=res.user; showMain(); loadCenters(); loadVehicles(); loadBookings(); }
  else alert(res.error || 'Register failed');
}

document.getElementById('loginBtn').onclick = async ()=>{
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const res = await api('/auth/login', { method:'POST', body:{ email, password } });
  if (res.token) { token = res.token; me=res.user; showMain(); loadCenters(); loadVehicles(); loadBookings(); }
  else alert(res.error || 'Login failed');
}

document.getElementById('logoutBtn').onclick = ()=>{ token=null; me=null; localStorage.removeItem('token'); localStorage.removeItem('me'); document.getElementById('main').style.display='none'; }

function showMain(){
  // persist token and user
  localStorage.setItem('token', token);
  localStorage.setItem('me', JSON.stringify(me));
  // redirect to role-specific page
  if (me.role === 'garage') return window.location.href = '/garage.html';
  if (me.role === 'admin') return window.location.href = '/admin.html';
  // default: customer
  return window.location.href = '/customer.html';
}

async function loadCenters(){
  const centers = await api('/centers');
  const c = document.getElementById('centers'); c.innerHTML='';
  centers.forEach(cs=>{
    const div = document.createElement('div'); div.className='centerCard';
    div.innerHTML = `<strong>${cs.name}</strong><div>${cs.address}</div><div>Services: ${cs.serviceTypes.join(', ')}</div><div>Prices: ${JSON.stringify(cs.priceList)}</div><button onclick="openBooking('${cs.id}')">Book</button>`;
    c.appendChild(div);
  });
}

async function loadVehicles(){
  const v = await api('/vehicles');
  const list = document.getElementById('vehiclesList'); list.innerHTML='';
  v.forEach(veh=>{ const d = document.createElement('div'); d.innerText = `${veh.registrationNumber} — ${veh.model} (${veh.type})`; d.dataset.id = veh.id; list.appendChild(d); });
}

document.getElementById('addVehicle').onclick = async ()=>{
  const registrationNumber = document.getElementById('regNo').value;
  const model = document.getElementById('model').value;
  const type = document.getElementById('vtype').value;
  const res = await api('/vehicles', { method:'POST', body:{ registrationNumber, model, type } });
  if (res.error) alert(res.error); else loadVehicles();
}

function openBooking(centerId){
  const bookingArea = document.getElementById('bookingArea');
  bookingArea.innerHTML = '';
  const dbtn = document.createElement('div');
  dbtn.innerHTML = `
    <select id="pickVehicle"></select>
    <input id="bdate" type="date" />
    <input id="btime" placeholder="time slot" />
    <input id="serviceType" placeholder="Service Type" />
    <button id="confirmBook">Confirm</button>
  `;
  bookingArea.appendChild(dbtn);
  (async ()=>{
    const v = await api('/vehicles');
    const sel = document.getElementById('pickVehicle');
    v.forEach(veh=>{ const o=document.createElement('option'); o.value=veh.id; o.text=`${veh.registrationNumber} - ${veh.model}`; sel.appendChild(o); });
    document.getElementById('confirmBook').onclick = async ()=>{
      const vehicleId = sel.value; const date = document.getElementById('bdate').value; const timeSlot = document.getElementById('btime').value; const serviceType = document.getElementById('serviceType').value;
      const res = await api('/bookings', { method:'POST', body:{ vehicleId, centerId, serviceType, date, timeSlot } });
      if (res.error) alert(res.error); else { alert('Booked'); loadBookings(); }
    }
  })();
}

async function loadBookings(){
  if (!me) return;
  const list = await api('/bookings/user');
  const root = document.getElementById('myBookings'); root.innerHTML='';
  list.forEach(b=>{ const d=document.createElement('div'); d.className='booking'; d.innerHTML = `<div><strong>${b.serviceType}</strong> on ${b.date} ${b.timeSlot} — <em>${b.status}</em></div><div>Remarks: ${b.remarks||''}</div>`; root.appendChild(d); });
}

// auto load centers for unauthenticated demo
fetch('/api/centers').then(r=>r.json()).then(cs=>{ const c=document.getElementById('centers'); cs.forEach(s=>{ const el=document.createElement('div'); el.className='centerCard'; el.innerHTML = `<strong>${s.name}</strong> — ${s.address}`; c.appendChild(el); }) }).catch(()=>{});
