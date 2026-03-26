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

async function loadVehicles(){
  const v = await api('/vehicles');
  const root = document.getElementById('vehicles'); root.innerHTML='';
  v.forEach(veh=>{ const d=document.createElement('div'); d.innerText = `${veh.registrationNumber} — ${veh.model}`; d.dataset.id = veh.id; root.appendChild(d); });
}

async function loadCenters(){
  // Only load approved centers for customers
  const centers = await api('/centers?approved=true');
  const root = document.getElementById('centersList'); root.innerHTML='';
  const sel = document.getElementById('availableCenters');
  if (sel) { sel.innerHTML = ''; const placeholder = document.createElement('option'); placeholder.value=''; placeholder.innerText='-- Select Center --'; sel.appendChild(placeholder); }
  centers.forEach(c=>{ 
    // populate the select dropdown
    if (sel){ const o = document.createElement('option'); o.value = c.id; o.text = c.name; sel.appendChild(o); }
    // also render cards as before
    const d=document.createElement('div'); d.className='centerCard'; d.innerHTML = `<strong>${c.name}</strong> — <button onclick="startBooking('${c.id}')">Book</button>`; root.appendChild(d);
  });
}

function startBooking(centerId){
  const root = document.getElementById('centersList');
  const form = document.createElement('div'); form.innerHTML = `<select id='pickv'></select><input id='bdate' type='date' /><input id='btime' placeholder='time'/><input id='stype' placeholder='service'/><button id='confirm'>Confirm</button>`;
  root.appendChild(form);
  (async ()=>{
    const v = await api('/vehicles'); const sel=document.getElementById('pickv'); v.forEach(x=>{ const o=document.createElement('option'); o.value=x.id; o.text=`${x.registrationNumber}`; sel.appendChild(o); });
    document.getElementById('confirm').onclick = async ()=>{
      const vehicleId = sel.value; const date = document.getElementById('bdate').value; const timeSlot = document.getElementById('btime').value; const serviceType = document.getElementById('stype').value;
      const r = await api('/bookings', { method:'POST', body:{ vehicleId, centerId, serviceType, date, timeSlot } });
      if (r.error) alert(r.error); else { alert('Booked'); loadMyBookings(); }
    }
  })();
}

async function loadMyBookings(){
  const list = await api('/bookings/user'); const root=document.getElementById('myBookings'); root.innerHTML='';
  list.forEach(b=>{ 
    const d=document.createElement('div'); d.className='booking';
    d.innerHTML = `<div>${b.serviceType} @ ${b.centerId} on ${b.date} ${b.timeSlot} — ${b.status}</div>`;
    // allow feedback when completed
    if (b.status === 'Completed'){
      const fbBtn = document.createElement('button'); fbBtn.innerText='Give Feedback';
      fbBtn.onclick = ()=>openFeedbackForm(b.id);
      d.appendChild(fbBtn);
    }
    root.appendChild(d);
  });
}

function openFeedbackForm(bookingId){
  const root = document.getElementById('myBookings');
  const form = document.createElement('div'); form.className='booking';
  form.innerHTML = `<div>Rating (1-5): <input id='f_rating' type='number' min='1' max='5' value='5' /></div><div>Comment: <input id='f_comment' /></div><button id='sendFb'>Send</button>`;
  root.insertBefore(form, root.firstChild);
  document.getElementById('sendFb').onclick = async ()=>{
    const rating = Number(document.getElementById('f_rating').value);
    const comment = document.getElementById('f_comment').value;
    const r = await api('/feedback', { method:'POST', body:{ bookingId, rating, comment } });
    if (r.error) alert(r.error); else { alert('Thanks for feedback'); loadMyBookings(); }
  }
}

loadVehicles(); loadCenters(); loadMyBookings();

// Wire start booking button (from dropdown)
const startBookingBtn = document.getElementById('startBookingBtn');
if (startBookingBtn){ startBookingBtn.addEventListener('click', ()=>{
  const sel = document.getElementById('availableCenters'); if (!sel) return; const cid = sel.value; if (!cid) { alert('Select a center first'); return; } startBooking(cid);
}); }
