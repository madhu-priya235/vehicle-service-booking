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

async function loadMyCenters(){
  const centers = (await api('/centers')) || [];
  const mine = centers.filter(c => c.ownerId === me.id);
  const root = document.getElementById('myCenters'); root.innerHTML='';
  mine.forEach(c=>{
    const d=document.createElement('div'); d.className='centerCard';
    d.innerHTML=`<strong>${c.name}</strong> - ${c.address} - Approved: ${c.approved}`;
    const edit = document.createElement('button'); edit.innerText='Edit';
    edit.onclick = ()=>openEditCenter(c);
    d.appendChild(edit);
    root.appendChild(d);
  });
}

function openEditCenter(center){
  const root = document.getElementById('myCenters');
  const form = document.createElement('div'); form.className='centerCard';
  form.innerHTML = `
    <h4>Edit ${center.name}</h4>
    <div>Service Types (comma separated)</div>
    <input id='svc_types' value='${(center.serviceTypes||[]).join(',')}' />
    <div>Price List (format: Service:price, comma separated)</div>
    <input id='price_list' value='${Object.entries(center.priceList||{}).map(([k,v])=>k+':'+v).join(',')}' />
    <div>Available Slots (comma separated)</div>
    <input id='slots' value='${(center.availableSlots||[]).join(',')}' />
    <button id='saveCenter'>Save</button>
  `;
  // clear specifics and show only this form
  root.innerHTML = ''; root.appendChild(form);
  document.getElementById('saveCenter').onclick = async ()=>{
    const serviceTypes = document.getElementById('svc_types').value.split(',').map(s=>s.trim()).filter(Boolean);
    const priceText = document.getElementById('price_list').value;
    const priceList = {};
    priceText.split(',').map(p=>p.trim()).filter(Boolean).forEach(pair=>{ const [k,v]=pair.split(':'); if (k && v) priceList[k.trim()] = Number(v.trim()); });
    const availableSlots = document.getElementById('slots').value.split(',').map(s=>s.trim()).filter(Boolean);
    await api('/centers/'+center.id, { method:'PUT', body:{ serviceTypes, priceList, availableSlots } });
    alert('Saved'); loadMyCenters(); loadBookings();
  }
}

async function loadBookings(){
  const list = await api('/bookings/owner');
  const root = document.getElementById('ownerBookings'); root.innerHTML='';
  list.forEach(b=>{
    const d=document.createElement('div'); d.className='booking';
    d.innerHTML = `<div><strong>${b.serviceType}</strong> for vehicle ${b.vehicleId} on ${b.date} ${b.timeSlot} — <em>${b.status}</em></div>`;
    const confirm = document.createElement('button'); confirm.innerText='Confirm'; confirm.onclick = async ()=>{ await api('/bookings/'+b.id+'/status', { method:'PUT', body:{ status:'Confirmed' } }); loadBookings(); };
    const reject = document.createElement('button'); reject.innerText='Reject'; reject.onclick = async ()=>{ await api('/bookings/'+b.id+'/status', { method:'PUT', body:{ status:'Rejected' } }); loadBookings(); };
    const complete = document.createElement('button'); complete.innerText='Complete'; complete.onclick = async ()=>{ await api('/bookings/'+b.id+'/status', { method:'PUT', body:{ status:'Completed' } }); loadBookings(); };
    d.appendChild(confirm); d.appendChild(reject); d.appendChild(complete);
    root.appendChild(d);
  });
}

loadMyCenters(); loadBookings();
