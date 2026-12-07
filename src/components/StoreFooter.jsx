import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import PlayWonderMark, { PlayWonderWordmark } from './PlayWonderLogo';

const SOCIAL_CHANNELS = [
  {
    name: 'Instagram',
    handle: '@playwonder.in',
    href: 'https://instagram.com',
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    handle: 'PlayWonder TV',
    href: 'https://youtube.com',
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    handle: 'PlayWonder India',
    href: 'https://facebook.com',
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: 'X (Twitter)',
    handle: '@playwonder_in',
    href: 'https://x.com',
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'Pinterest',
    handle: 'PlayWonder Ideas',
    href: 'https://pinterest.com',
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 20l4-9" />
        <path d="M10.7 14c.437 1.263 1.43 2 2.55 2 2.071 0 3.75-1.554 3.75-4a5 5 0 1 0-9.7 1.7" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    handle: 'PlayWonder Toys',
    href: 'https://linkedin.com',
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
];

const FLAGSHIP_STORES = [
  { city: 'Bengaluru (HQ)', address: '100ft Road, Indiranagar', phone: '+91 80 4123 7890', tel: '+918041237890' },
  { city: 'Mumbai', address: 'Linking Road, Bandra West', phone: '+91 22 4890 5511', tel: '+912248905511' },
  { city: 'New Delhi', address: 'Block B, Connaught Place', phone: '+91 11 4560 3322', tel: '+911145603322' },
  { city: 'Hyderabad', address: 'Road No. 36, Jubilee Hills', phone: '+91 40 4901 6644', tel: '+914049016644' },
];

export default function StoreFooter() {
  return (
    <footer className="store-footer" aria-label="PlayWonder Store Info, Support & Socials">
      <div className="store-footer-inner">
        {/* Column 1: Brand & Social Channels */}
        <div className="footer-col">
          <div className="footer-brand-row">
            <PlayWonderMark size={40} />
            <div>
              <div className="footer-brand-title"><PlayWonderWordmark /></div>
              <div className="footer-brand-sub">Curated Toys • STEM • Joyful Play</div>
            </div>
          </div>

          <p className="footer-about-text">
            Curating 850+ non-toxic, BIS &amp; ASTM safety-certified STEM robotics kits, LEGO sets,
            plush companions, and family games across India.
          </p>

          <div className="footer-socials-label">Follow Us Across Socials</div>
          <div className="footer-socials-grid">
            {SOCIAL_CHANNELS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                title={`${s.name} (${s.handle})`}
                aria-label={s.name}
              >
                {s.icon}
                <span>{s.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Column 2: Flagship Stores & Direct Store Phone Numbers */}
        <div className="footer-col">
          <h4 className="footer-col-heading">🏬 Store Locations &amp; Numbers</h4>
          <div className="footer-store-list">
            {FLAGSHIP_STORES.map((store) => (
              <div key={store.city} className="footer-store-item">
                <div className="footer-store-city">{store.city}</div>
                <div className="footer-store-addr">{store.address}</div>
                <a href={`tel:${store.tel}`} className="footer-phone-link">
                  📞 {store.phone}
                </a>
              </div>
            ))}
          </div>
          <div className="footer-hours-note">🕒 Open Daily: 10:00 AM – 9:30 PM IST</div>
        </div>

        {/* Column 3: Help Desk & Customer Care */}
        <div className="footer-col">
          <h4 className="footer-col-heading">🎧 Help Desk &amp; Customer Care</h4>
          <div className="footer-care-cards">
            <div className="footer-care-box">
              <span className="care-label">Toll-Free Helpline</span>
              <a href="tel:18001037529" className="care-highlight-val">1800-103-7529</a>
              <span className="care-sub">Mon–Sun • 8:00 AM – 10:00 PM IST</span>
            </div>

            <div className="footer-care-box">
              <span className="care-label">Customer Care &amp; WhatsApp</span>
              <a href="tel:+919820075290" className="care-val">+91 98200 75290</a>
              <span className="care-sub">WhatsApp Order Desk: +91 98200 75291</span>
            </div>

            <div className="footer-care-box">
              <span className="care-label">Email Support &amp; Escalations</span>
              <a href="mailto:care@playwonder.in" className="care-val">care@playwonder.in</a>
              <a href="mailto:helpdesk@playwonder.in" className="care-sub-link">helpdesk@playwonder.in</a>
            </div>
          </div>
        </div>

        {/* Column 4: Policies, Returns & Quick Help Links */}
        <div className="footer-col">
          <h4 className="footer-col-heading">📋 Quick Help &amp; Care</h4>
          <ul className="footer-links-list">
            <li>
              <Link to="/home" className="footer-nav-link">🧸 Browse 850+ Toy Catalog</Link>
            </li>
            <li>
              <Link to="/orders" className="footer-nav-link">📦 Track Orders &amp; Leave Reviews</Link>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => toast.success('All toys carry BIS IS-9873 & ASTM F963 non-toxic safety certification.')}
              >
                🛡️ BIS Safety &amp; Quality Charter
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => toast.success('7-day hassle-free returns & instant stock restoration on cancellations.')}
              >
                🔄 7-Day Returns &amp; Refund Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => toast.success('Use promo code PLAY10 at Toy Box checkout for instant savings!')}
              >
                🎁 Gift Wrapping &amp; Bulk Orders
              </button>
            </li>
          </ul>

          <div className="footer-safety-pills">
            <span className="footer-badge">🛡️ BIS IS-9873</span>
            <span className="footer-badge">🔒 Razorpay Secured</span>
            <span className="footer-badge">🚚 Pan-India Delivery</span>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Corporate Strip */}
      <div className="store-footer-bottom">
        <div className="store-footer-bottom-inner">
          <span>© 2026 PlayWonder Toys Pvt. Ltd. All rights reserved. • GSTIN: 29AABCP7529K1Z4</span>
          <div className="footer-legal-links">
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Service</span>
            <span>•</span>
            <span>Child Safety Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
