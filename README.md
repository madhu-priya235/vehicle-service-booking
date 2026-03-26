# Vehicle Service Booking (Hackathon Demo)

Quick demo app to manage vehicle service bookings with simple file-based storage.

Features:
- Register/login for customer/garage/admin
- Add vehicles (customer)
- Browse service centers (pre-seeded)
- Book a service slot (customer)
- Garage can view bookings and update status (API exists)

Run (Windows PowerShell):

```powershell
cd "c:\Users\deepi\Desktop\vehicles services"
npm install
npm run seed   # optional - seeds demo users and centers
npm start
# open http://localhost:3000 in your browser
```

Seeded demo accounts:
- admin: `admin@dev` / `admin`
- garage owners: `owner1@garage` / `owner1`, `owner2@garage` / `owner2`
- customer: `me@customer` / `password`

Notes:
- This uses a simple JSON file at `data/db.json` for storage so it works offline without MongoDB.
- For a production app, swap the DB layer for MongoDB/MySQL and add proper validation and security.
