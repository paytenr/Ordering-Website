import { useState } from 'react'
import './App.css'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'
import { isSupabaseConfigured, supabase } from './supabase'
import emailjs from '@emailjs/browser'

function App() {
  const [count, setCount] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const hour = new Date().getHours()
  const greeting = hour < 12
    ? 'Good Morning!'
    : hour < 18
      ? 'Good Afternoon!'
      : 'Good Evening!'

  const [selectedDate, setSelectedDate] = useState();
  const today = new Date();
  const [selectedTime, setSelectedTime] = useState();

  function getLocalDateString(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  async function handleSubmit() {
    if (!isSupabaseConfigured || !supabase) {
      alert("Ordering is unavailable until Supabase environment variables are configured.");
      return;
    }
    if (!name.trim() || !phone.trim()) {
      alert("Please enter your name and phone number.");
      return;
    }
    if (!selectedDate) {
      alert("Please select a pickup date.");
      return;
    }
    if (!selectedTime) {
      alert("Please select a pickup time.");
      return;
    }

    try {
      const { error } = await supabase
        .from("orders")
        .insert([
          {
            name,
            phone,
            email,
            dozen_count: count,
            pickup_date: getLocalDateString(selectedDate),
            notes: "N/A",
            status: "PENDING",
          },
        ]);

      if (error) {
        console.error(error);
        alert(error.message);
        return;
      }

      await emailjs.send(
        "service_xokfees",
        "template_4atpopf",
        {
          customer_name: name,
          customer_phone: phone,
          customer_email: email,
          dozen_count: count,
          pickup_date: selectedDate.toLocaleDateString(),
          pickup_time: selectedTime,
        },
        "tmnLQT3k5nWRv7Ps9"
      );

      alert("Order placed successfully!");
      setName("");
      setPhone("");
      setEmail("");
      setCount(1);
      setSelectedDate(undefined);
      setSelectedTime("");
    } catch (err) {
      console.error("Caught error:", err);
      alert("Something went wrong. Check the console.");
    }
  }

  return (
    <main className="shop">
      <header className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Local eggs · collected fresh</span>
          <p className="greeting">{greeting}</p>
          <h1>Fresh eggs, ready for pickup.</h1>
          <p className="hero-description">Choose your quantity and pickup time. :D</p>
        </div>
        <div className="egg-mark" aria-hidden="true">
          <span></span>
          <div>
            <strong>$5</strong>
            <small>per dozen</small>
          </div>
        </div>
      </header>

      <form className="order-layout" onSubmit={(event) => event.preventDefault()}>
        <div className="order-main">
          <section className="card">
            <div className="section-heading">
              <span className="step">1</span>
              <div>
                <h2>Your information</h2>
              </div>
            </div>
            <div className="fields">
              <label>
                Name
                <input type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Phone number
                <input type="tel" placeholder="(555) 555-5555" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
              <label className="full-field">
                Email <span>(optional)</span>
                <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
            </div>
          </section>

          <section className="card">
            <div className="section-heading quantity-heading">
              <span className="step">2</span>
              <div>
                <h2>How many dozen?</h2>
                <p>$5.00 per dozen</p>
              </div>
              <div className="dozen-counter" aria-label="Egg dozen quantity">
                <button type="button" aria-label="Remove one dozen" onClick={() => setCount(Math.max(1, count - 1))}>−</button>
                <strong>{count}</strong>
                <button type="button" aria-label="Add one dozen" onClick={() => setCount(count + 1)}>+</button>
              </div>
            </div>
          </section>

          <section className="card pickup-card">
            <div className="section-heading">
              <span className="step">3</span>
              <div>
                <h2>Choose pickup</h2>
                <p>Available Monday, Wednesday, Friday, Saturday, and Sunday.</p>
              </div>
            </div>
            <div className="pickup-container">
              <div className="calendar">
                <h3>Pickup date</h3>
                <DayPicker
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={[
                    { before: today },
                    { dayOfWeek: [1, 2, 4] }
                  ]}
                />
              </div>
              <div className="time">
                <label htmlFor="pickup-time">Pickup time</label>
                <select id="pickup-time" value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)}>
                  <option value="">Select a time</option>
                  <option>10:00 AM</option>
                  <option>12:00 PM</option>
                  <option>2:00 PM</option>
                  <option>4:00 PM</option>
                </select>
                {selectedDate && (
                  <p className="selected-date">
                    {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="summary-card">
          <span className="summary-label">Order summary</span>
          <div className="summary-product">
            <div className="mini-egg" aria-hidden="true"></div>
            <div>
              <strong>Farm Fresh Eggs</strong>
              <span>{count} dozen</span>
            </div>
            <strong>${count * 5}</strong>
          </div>
          <div className="summary-lines">
            <div><span>Pickup date</span><strong>{selectedDate ? selectedDate.toLocaleDateString() : 'Not selected'}</strong></div>
            <div><span>Pickup time</span><strong>{selectedTime || 'Not selected'}</strong></div>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <strong>${count * 5}</strong>
          </div>
          <button type="button" className="button place-order" onClick={handleSubmit}>Place order</button>
          <p className="summary-note">No payment collected until pickup.</p>
        </aside>
      </form>
    </main>
  )
}

export default App;
