import { useState } from 'react'
import './App.css'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'
import { isSupabaseConfigured, supabase } from './supabase'
import emailjs from '@emailjs/browser'
import chickenCoopPhoto from './assets/chicken-coop.jpg'
import hensFeedingPhoto from './assets/hens-feeding.jpg'
import freshEggsPhoto from './assets/fresh-eggs.jpg'
import roostingHensPhoto from './assets/69a3dd37-7d75-4c5d-bd31-df74167d5688-gallery.jpg'
import yardFlockPhoto from './assets/7568917d-d58b-4704-a8d5-d4e42ad46a0d-gallery.jpg'
import feedingHensPhoto from './assets/764ae4f9-799d-49db-b2a0-d68f5d98d76e.jpg'
import henHouseInteriorPhoto from './assets/7447b078-b1cf-421b-9f15-3455661e85c8-gallery.jpg'
import freeRangeFlockPhoto from './assets/80b7af13-806e-4108-bae0-d9ed0147d87a-gallery.jpg'
import perchHensPhoto from './assets/cb5ba15f-05aa-436f-8441-68ed31a523fb-gallery.jpg'
import nestingAreaPhoto from './assets/13e776ea-5143-4528-9d89-6995058ec38c-gallery.jpg'
import freeRangeSignPhoto from './assets/81742108-933d-4e29-be94-90f63e615389-gallery.jpg'
import flockAtFeederPhoto from './assets/2ef117d8-7d6f-441c-86ee-28954db9b607-gallery.jpg'
import coopExteriorPhoto from './assets/28BA438F-8D9C-4447-BD27-66592991DEFA.jpg'
import eggCollectionPhoto from './assets/08FA3572-9963-4DD0-9F5A-AD4291BE5DFD.jpg'
import nighttimeHensPhoto from './assets/A4401A58-A9E4-47A3-A1F8-5155053B65B5.jpg'
import coopFlockPhoto from './assets/ED3B6ADB-F919-44D7-83FE-AC861F42F1BA.jpg'
import eggsInBucketPhoto from './assets/04ab7226-fd27-4566-9c4f-6c0464bb135d-gallery.jpg'

const galleryItems = [
  {
    image: chickenCoopPhoto,
    alt: 'A hen in the nesting area at Wendy’s Hen House',
  },
  {
    image: hensFeedingPhoto,
    alt: 'The hens gathered around their feeder',
  },
  {
    image: freshEggsPhoto,
    alt: 'Fresh eggs collected at Wendy’s Hen House',
  },
  {
    image: roostingHensPhoto,
    alt: 'Hens perched on wooden roosts inside the hen house',
  },
  {
    image: yardFlockPhoto,
    alt: 'The flock gathered in the sunny outdoor run',
  },
  {
    image: feedingHensPhoto,
    alt: 'A person feeding the hens in their run',
  },
  {
    image: henHouseInteriorPhoto,
    alt: 'The inside of the hen house with hens on their perches',
  },
  {
    image: freeRangeFlockPhoto,
    alt: 'Hens exploring the grass around their coop',
  },
  {
    image: perchHensPhoto,
    alt: 'Hens resting on the indoor roosts',
  },
  {
    image: nestingAreaPhoto,
    alt: 'A hen beside the nesting boxes',
  },
  {
    image: freeRangeSignPhoto,
    alt: 'The hens gathered behind a free-range sign',
  },
  {
    image: flockAtFeederPhoto,
    alt: 'Hens gathered around a feeder',
  },
  {
    image: coopExteriorPhoto,
    alt: 'The chicken coop and outdoor run',
  },
  {
    image: eggCollectionPhoto,
    alt: 'A basket of collected eggs in the chicken coop',
  },
  {
    image: nighttimeHensPhoto,
    alt: 'Hens resting on the roost at night',
  },
  {
    image: coopFlockPhoto,
    alt: 'Hens gathered inside the coop',
  },
  {
    image: eggsInBucketPhoto,
    alt: 'Freshly gathered eggs in a yellow bucket',
  },
]

function PhotoGallery({ compact = false, onViewAll }) {
  const photos = compact ? galleryItems.slice(0, 3) : galleryItems

  return (
    <section className={`gallery-section${compact ? ' compact' : ''}`}>
      <div className="gallery-heading">
        <h2>Wendy's Gallery</h2>
      </div>
      <div className="gallery-grid">
        {photos.map((item) => (
          <figure className="gallery-card" key={item.image}>
            <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
      {compact && (
        <button type="button" className="gallery-more" onClick={onViewAll}>
          Browse all photos
        </button>
      )}
    </section>
  )
}

function App() {
  const [count, setCount] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [activeTab, setActiveTab] = useState('order');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [emailNotificationFailed, setEmailNotificationFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const orderNotificationEmail = import.meta.env.VITE_ADMIN_EMAIL?.trim();

  const hour = new Date().getHours()
  const greeting = hour < 12
    ? 'Good Morning!'
    : hour < 18
      ? 'Good Afternoon!'
      : 'Good Evening!'

  const [selectedDate, setSelectedDate] = useState();
  const today = new Date();
  const [selectedTime, setSelectedTime] = useState();
  const paymentLabel = paymentMethod === 'cashApp'
    ? 'Cash App'
    : paymentMethod === 'zelle'
      ? 'Zelle'
      : 'Cash in person';
  const paymentReportMessage = completedOrder
    ? encodeURIComponent(
      `Hi Wendy, I sent $${completedOrder.total.toFixed(2)} by ${completedOrder.paymentMethod} for my egg order. Name: ${completedOrder.name}. Pickup: ${completedOrder.pickupDate} at ${completedOrder.pickupTime}.`
    )
    : '';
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

    setIsSubmitting(true);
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
            notes: `Payment preference: ${paymentLabel}`,
            status: "PENDING",
          },
        ]);

      if (error) {
        console.error(error);
        alert(error.message);
        return;
      }
    } catch (err) {
      console.error("Failed to save order:", err);
      alert("Unable to place your order. Please try again.");
      return;
    } finally {
      setIsSubmitting(false);
    }

    const submittedOrder = {
      name,
      phone,
      email,
      count,
      total: count * 5,
      pickupDate: selectedDate.toLocaleDateString(),
      pickupTime: selectedTime,
      paymentMethod: paymentLabel,
    };
    setCompletedOrder(submittedOrder);
    setEmailNotificationFailed(false);
    setName("");
    setPhone("");
    setEmail("");
    setCount(1);
    setSelectedDate(undefined);
    setSelectedTime("");

    if (!orderNotificationEmail) {
      console.error("Order saved, but VITE_ADMIN_EMAIL is not configured.");
      setEmailNotificationFailed(true);
      return;
    }

    try {
      await emailjs.send(
        "service_xokfees",
        "template_4atpopf",
        {
          to_email: orderNotificationEmail,
          customer_name: submittedOrder.name,
          customer_phone: submittedOrder.phone,
          customer_email: submittedOrder.email,
          dozen_count: submittedOrder.count,
          pickup_date: submittedOrder.pickupDate,
          pickup_time: submittedOrder.pickupTime,
          payment_method: submittedOrder.paymentMethod,
        },
        "tmnLQT3k5nWRv7Ps9"
      );
    } catch (notificationError) {
      console.error("Order saved, but the email notification failed:", notificationError);
      setEmailNotificationFailed(true);
    }
  }

  return (
    <main className="shop">
      <header className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Wendy's Hen House · local eggs</span>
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

      <nav className="shop-tabs" aria-label="Customer pages">
        <button
          type="button"
          aria-current={activeTab === 'order' ? 'page' : undefined}
          className={activeTab === 'order' ? 'active' : ''}
          onClick={() => setActiveTab('order')}
        >
          Order eggs
        </button>
        <button
          type="button"
          aria-current={activeTab === 'gallery' ? 'page' : undefined}
          className={activeTab === 'gallery' ? 'active' : ''}
          onClick={() => setActiveTab('gallery')}
        >
          Photo gallery
        </button>
      </nav>

      {activeTab === 'gallery' ? (
        <PhotoGallery />
      ) : completedOrder ? (
        <>
          <section className="thank-you-card" aria-live="polite">
            <div className="thank-you-check" aria-hidden="true">✓</div>
            <span className="eyebrow">Order request received</span>
            <h2>Thank you, {completedOrder.name}!</h2>
            <p className="thank-you-intro">
              Your pickup order is in. Here are the details and the next steps for payment.
            </p>
            {emailNotificationFailed && (
              <p className="notification-warning">
                Your order was saved, but Wendy’s email notification could not be sent. Please contact Wendy to confirm the order.
              </p>
            )}
            <div className="thank-you-details">
              <div><span>Order</span><strong>{completedOrder.count} dozen eggs · ${completedOrder.total.toFixed(2)}</strong></div>
              <div><span>Pickup</span><strong>{completedOrder.pickupDate} at {completedOrder.pickupTime}</strong></div>
              <div><span>Payment choice</span><strong>{completedOrder.paymentMethod}</strong></div>
            </div>
            <div className="payment-reminder">
              <h3>Payment reminder</h3>
              {completedOrder.paymentMethod === 'Cash App' ? (
                <>
                  <p>Send <strong>${completedOrder.total.toFixed(2)}</strong> to <strong>$Warthur28</strong>.</p>
                  <a className="payment-link" href="https://cash.app/$Warthur28" target="_blank" rel="noreferrer">
                    Open Cash App
                  </a>
                </>
              ) : completedOrder.paymentMethod === 'Zelle' ? (
                <p>Send <strong>${completedOrder.total.toFixed(2)}</strong> with Zelle to <strong>678-663-2659</strong>.</p>
              ) : (
                <p>Bring <strong>${completedOrder.total.toFixed(2)}</strong> in cash to your pickup.</p>
              )}
              {completedOrder.paymentMethod !== 'Cash in person' && (
                <>
                  <p className="payment-verification">
                    After sending, you can let Wendy know by text!
                  </p>
                  <a
                    className="button report-payment"
                    href={`sms:6786632659?body=${paymentReportMessage}`}
                  >
                    Text Wendy!
                  </a>
                  <small className="sms-note">Click here to open a text draft to 678-663-2659.</small>
                </>
              )}
            </div>
            <button
              type="button"
              className="button place-order another-order"
              onClick={() => {
                setCompletedOrder(null);
                setEmailNotificationFailed(false);
              }}
            >
              Place another order
            </button>
          </section>
          <PhotoGallery compact onViewAll={() => setActiveTab('gallery')} />
        </>
      ) : (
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

          <section className="card payment-card">
            <div className="section-heading">
              <span className="step">4</span>
              <div>
                <h2>Choose how to pay</h2>
                <p>Pay now with a mobile payment app, or bring cash to pickup.</p>
              </div>
            </div>
            <fieldset className="payment-options">
              <legend>Payment method</legend>
              <label className={paymentMethod === 'cash' ? 'selected' : ''}>
                <input
                  type="radio"
                  name="payment-method"
                  value="cash"
                  checked={paymentMethod === 'cash'}
                  onChange={() => setPaymentMethod('cash')}
                />
                <span><strong>Cash in person</strong><small>Pay at pickup</small></span>
              </label>
              <label className={paymentMethod === 'cashApp' ? 'selected' : ''}>
                <input
                  type="radio"
                  name="payment-method"
                  value="cashApp"
                  checked={paymentMethod === 'cashApp'}
                  onChange={() => setPaymentMethod('cashApp')}
                />
                <span><strong>Cash App</strong><small>$Warthur28</small></span>
              </label>
              <label className={paymentMethod === 'zelle' ? 'selected' : ''}>
                <input
                  type="radio"
                  name="payment-method"
                  value="zelle"
                  checked={paymentMethod === 'zelle'}
                  onChange={() => setPaymentMethod('zelle')}
                />
                <span><strong>Zelle</strong><small>678-663-2659</small></span>
              </label>
            </fieldset>
            <p className="payment-instructions">
              {paymentMethod === 'cashApp' ? (
                <>Send <strong>${count * 5}.00</strong> to <strong>$Warthur28</strong>.{' '}
                  <a href="https://cash.app/$Warthur28" target="_blank" rel="noreferrer">Open Cash App</a></>
              ) : paymentMethod === 'zelle' ? (
                <>Send <strong>${count * 5}.00</strong> via Zelle to <strong>678-663-2659</strong>.</>
              ) : (
                <>Bring <strong>${count * 5}.00</strong> in cash to pickup.</>
              )}
              {' '}Payment is handled outside this website and is not automatically verified.
            </p>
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
          <button type="button" className="button place-order" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Placing order…' : 'Place order'}
          </button>
          <p className="summary-note">Payment choice: {paymentLabel}. Payment is not processed here.</p>
        </aside>
      </form>
      )}
    </main>
  )
}

export default App;
