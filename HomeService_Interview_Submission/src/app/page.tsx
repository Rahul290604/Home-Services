'use client';

import { useEffect, useState } from 'react';

type Role = 'customer' | 'provider';

export default function Home() {
  const [role, setRole] = useState<Role>('customer');
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Initialize DB on first load purely for prototype convenience
    fetch('/api/init-db')
      .then(res => res.json())
      .then(() => setInitialized(true))
      .catch(console.error);
  }, []);

  if (!initialized) {
    return <div className="container"><p>Initializing Database Prototype...</p></div>;
  }

  return (
    <main className="container">
      <div className="header">
        <h1>Home Services Platform</h1>
        <p>A prototype platform connecting customers with service professionals.</p>
      </div>

      <div className="role-selector">
        <button 
          className={role === 'customer' ? 'btn active' : 'btn'} 
          onClick={() => setRole('customer')}
        >
          Customer Dashboard
        </button>
        <button 
          className={role === 'provider' ? 'btn active' : 'btn'} 
          onClick={() => setRole('provider')}
        >
          Provider Dashboard
        </button>
      </div>

      {role === 'customer' ? <CustomerDashboard /> : <ProviderDashboard />}
    </main>
  );
}

// ---- CUSTOMER DASHBOARD ----
function CustomerDashboard() {
  const customerId = 1; // Mock Customer ID (Alice)
  const [services, setServices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);

  const fetchData = async () => {
    const sRes = await fetch('/api/services');
    if (sRes.ok) setServices(await sRes.json());

    const bRes = await fetch(`/api/bookings?userId=${customerId}&role=customer`);
    if (bRes.ok) setBookings(await bRes.json());
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async (serviceId: number, providerId: number, startStr: string) => {
    if (!startStr) return alert('Select a start time.');
    const startTime = new Date(startStr);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour service

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customerId,
          service_id: serviceId,
          provider_id: providerId,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        alert('Booking Failed: ' + data.error);
      } else {
        alert('Booking successful!');
        fetchData();
      }
    } catch (e) {
      alert('Network error');
    }
  };

  return (
    <div>
      <h2>Available Services</h2>
      <div className="grid">
        {services.map(s => (
          <ServiceCard key={s.id} service={s} onBook={(time) => handleBook(s.id, s.provider_id, time)} />
        ))}
      </div>

      <h2 style={{ marginTop: '3rem' }}>My Bookings</h2>
      <div className="grid">
        {bookings.map(b => (
          <BookingCard key={b.id} booking={b} role="customer" />
        ))}
      </div>
    </div>
  );
}

function ServiceCard({ service, onBook }: { service: any, onBook: (time: string) => void }) {
  const [time, setTime] = useState('');
  return (
    <div className="glass-card">
      <h3>{service.type}</h3>
      <p>Provider: {service.provider_name}</p>
      <p style={{ fontWeight: 'bold' }}>${service.price.toFixed(2)}</p>
      
      <div className="service-card-footer">
        <div className="form-group">
          <label>Select Time Slot</label>
          <input type="datetime-local" value={time} onChange={e => setTime(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => onBook(time)}>Book Slot</button>
      </div>
    </div>
  );
}

// ---- PROVIDER DASHBOARD ----
function ProviderDashboard() {
  const providerId = 2; // Mock Provider ID (Bob)
  const [bookings, setBookings] = useState<any[]>([]);

  const fetchBookings = async () => {
    const res = await fetch(`/api/bookings?userId=${providerId}&role=provider`);
    if (res.ok) setBookings(await res.json());
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleUpdateStatus = async (bookingId: number, status: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      fetchBookings();
    } else {
      const data = await res.json();
      alert('Update failed: ' + data.error);
    }
  };

  return (
    <div>
      <h2>Manage My Bookings</h2>
      {bookings.length === 0 ? <p>No bookings found.</p> : (
        <div className="grid">
          {bookings.map(b => (
            <BookingCard 
              key={b.id} 
              booking={b} 
              role="provider" 
              onUpdateStatus={(status) => handleUpdateStatus(b.id, status)} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking, role, onUpdateStatus }: { booking: any, role: 'customer' | 'provider', onUpdateStatus?: (s: string) => void }) {
  const start = new Date(booking.start_time).toLocaleString();
  const end = new Date(booking.end_time).toLocaleTimeString();
  
  return (
    <div className="glass-card">
      <h3>{booking.service_type}</h3>
      <p><strong>{role === 'customer' ? 'Provider' : 'Customer'}:</strong> {role === 'customer' ? booking.provider_name : booking.customer_name}</p>
      <p>Time: {start} - {end}</p>
      <p>
        Status: <span className={`badge ${booking.status.toLowerCase()}`}>{booking.status}</span>
      </p>

      {role === 'provider' && booking.status === 'Requested' && (
        <div className="service-card-footer" style={{ flexDirection: 'row', gap: '0.5rem' }}>
          <button className="btn btn-success" style={{ flex: 1 }} onClick={() => onUpdateStatus?.('Accepted')}>Accept</button>
          <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => onUpdateStatus?.('Rejected')}>Reject</button>
        </div>
      )}
      {role === 'provider' && booking.status === 'Accepted' && (
        <div className="service-card-footer">
           <button className="btn btn-primary" onClick={() => onUpdateStatus?.('Completed')}>Mark Completed</button>
        </div>
      )}
    </div>
  );
}
