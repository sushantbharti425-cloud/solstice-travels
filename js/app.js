/* ==========================================================================
   SOLSTICE TRAVELS — Core Application Views & Interactions
   Routes: /, /package, /hotels, /services, /booking, /payment
   ========================================================================== */

(function () {
  const { state, saveState, formatMoney, generateRef, SERVICES, ADDONS, TESTIMONIALS, MAP_PINS } = window.SolsticeData;
  const Router = window.SolsticeRouter;

  // UI Helpers
  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function showToast(msg, type = 'default') {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  function openModal(html, size = '') {
    const backdrop = document.getElementById('modal-backdrop');
    const dialog = document.getElementById('modal-dialog');
    const body = document.getElementById('modal-body');
    dialog.className = 'modal-dialog' + (size ? ' ' + size : '');
    body.innerHTML = html;
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.remove('open');
    document.body.style.overflow = '';
  }

  function svgIcon(name, size = 20) {
    const icons = {
      passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="11" r="3"/><path d="M9 17h6"/>',
      plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
      car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.2-4.4A2 2 0 0 0 14 4H6a2 2 0 0 0-1.8 1.1L2.5 9.5 1.5 11C.7 11.3 0 12.1 0 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
      compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
      briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
      map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
      camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
      heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.compass}</svg>`;
  }

  // Wishlist Management
  function updateWishlistBadge() {
    const badge = document.getElementById('wishlist-count');
    if (!badge) return;
    const count = state.wishlist.length;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'grid' : 'none';
  }

  function toggleWishlist(id) {
    const idx = state.wishlist.indexOf(id);
    if (idx === -1) {
      state.wishlist.push(id);
      showToast('Added to your saved wishlist', 'success');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('Removed from wishlist');
    }
    saveState();
    updateWishlistBadge();
    document.querySelectorAll(`.wish-btn[data-wish="${id}"]`).forEach((btn) => {
      const saved = state.wishlist.includes(id);
      btn.classList.toggle('saved', saved);
      btn.querySelector('svg')?.setAttribute('fill', saved ? 'currentColor' : 'none');
    });
  }

  function openWishlistDrawer() {
    const drawer = document.getElementById('drawer-backdrop');
    const body = document.getElementById('wishlist-body');
    const savedPkgs = state.packages.filter((p) => state.wishlist.includes(p.id));
    const savedHotels = state.hotels.filter((h) => state.wishlist.includes(h.id));

    if (savedPkgs.length === 0 && savedHotels.length === 0) {
      body.innerHTML = `<div style="text-align:center;padding:40px 16px;color:var(--ink-muted);">
        <p class="serif" style="font-size:1.2rem;color:var(--ink);margin-bottom:8px;">No saved trips yet</p>
        <p style="font-size:13.5px;margin-bottom:20px;">Tap the heart icon on any tour package or boutique hotel to save it here.</p>
        <a href="/package" data-route="/package" class="btn btn-primary btn-sm" onclick="document.getElementById('drawer-backdrop').classList.remove('open')">Explore Packages</a>
      </div>`;
    } else {
      const items = [
        ...savedPkgs.map((p) => ({ id: p.id, type: 'package', title: p.title, sub: p.duration, price: p.priceINR, img: p.image })),
        ...savedHotels.map((h) => ({ id: h.id, type: 'hotel', title: h.name, sub: h.location, price: h.pricePerNightINR, img: h.image }))
      ];
      body.innerHTML = items.map((it) => `
        <div class="panel-card" style="padding:14px;display:flex;gap:12px;align-items:center;">
          <img src="${esc(it.img)}" alt="${esc(it.title)}" style="width:74px;height:66px;border-radius:10px;object-fit:cover;flex-shrink:0;" />
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.title)}</div>
            <div style="font-size:12px;color:var(--ink-muted);margin:2px 0 6px;">${esc(it.sub)} · ${formatMoney(it.price)}</div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary btn-sm" style="padding:5px 12px;font-size:12px;" data-wish-book="${it.id}" data-wish-type="${it.type}">Book</button>
              <button class="btn btn-ghost btn-sm" style="padding:5px 10px;font-size:12px;" data-wish-remove="${it.id}">Remove</button>
            </div>
          </div>
        </div>
      `).join('');

      body.querySelectorAll('[data-wish-book]').forEach((btn) => {
        btn.addEventListener('click', () => {
          drawer.classList.remove('open');
          startBooking(btn.dataset.wishType, btn.dataset.wishBook);
        });
      });
      body.querySelectorAll('[data-wish-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toggleWishlist(btn.dataset.wishRemove);
          openWishlistDrawer();
        });
      });
    }
    drawer.classList.add('open');
  }

  // Direct booking launcher
  function startBooking(type, id, extra = {}) {
    state.bookingDraft = { type, id, ...extra };
    saveState();
    Router.navigate('/booking');
  }

  // Card HTML Builders
  function renderPackageCard(p) {
    const saved = state.wishlist.includes(p.id);
    return `
      <article class="travel-card">
        <div class="card-media">
          <img src="${esc(p.image)}" alt="${esc(p.title)}" style="object-position:${esc(p.imgPos || 'center')};" loading="lazy" />
          <div class="card-media-top">
            <span class="badge badge-dark">${esc(p.badge || p.category)}</span>
            <button class="wish-btn ${saved ? 'saved' : ''}" data-wish="${esc(p.id)}" aria-label="Save ${esc(p.title)}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span>${esc(p.duration)}</span>
            <span class="rating"><span class="rating-star">★</span> ${p.rating} (${p.reviews})</span>
          </div>
          <h3 class="card-title">${esc(p.title)}</h3>
          <div style="font-size:12.5px;color:var(--teal);font-weight:600;margin-bottom:8px;">${esc(p.destination)}</div>
          <p class="card-text">${esc(p.summary)}</p>
          <div class="tag-row">
            <span class="mini-tag">${esc(p.category)}</span>
            <span class="mini-tag">Best: ${esc(p.bestSeason)}</span>
          </div>
          <div class="card-footer">
            <div class="price-block">
              <small>Per traveler</small>
              <span class="price-amount">${formatMoney(p.priceINR)}</span>
              ${p.originalINR ? `<span class="price-strike">${formatMoney(p.originalINR)}</span>` : ''}
            </div>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm" data-view-pkg="${esc(p.id)}">Details</button>
              <button class="btn btn-primary btn-sm" data-book-pkg="${esc(p.id)}">Book</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function openPackageModal(pkgId) {
    const p = state.packages.find((x) => x.id === pkgId);
    if (!p) return;
    openModal(`
      <div style="position:relative;height:280px;overflow:hidden;">
        <img src="${esc(p.image)}" alt="${esc(p.title)}" style="width:100%;height:100%;object-fit:cover;" />
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(14,36,43,0.82) 100%);"></div>
        <div style="position:absolute;bottom:20px;left:28px;right:28px;color:#fff;">
          <span class="badge badge-accent" style="margin-bottom:8px;">${esc(p.category)} · ${esc(p.duration)}</span>
          <h2 class="serif" style="font-size:1.9rem;font-weight:500;line-height:1.15;">${esc(p.title)}</h2>
          <p style="font-size:14px;color:rgba(255,255,255,0.86);margin-top:4px;">${esc(p.destination)} · Best season: ${esc(p.bestSeason)}</p>
        </div>
      </div>
      <div style="padding:28px;">
        <p style="font-size:15px;color:var(--ink-soft);margin-bottom:20px;">${esc(p.summary)}</p>
        <div class="form-grid-2" style="margin-bottom:24px;">
          <div style="background:var(--success-soft);padding:16px;border-radius:12px;">
            <div style="font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--success);margin-bottom:8px;">Included</div>
            <ul style="padding-left:18px;font-size:13.5px;color:var(--ink-soft);display:flex;flex-direction:column;gap:4px;">
              ${(p.inclusions || []).map((i) => `<li>${esc(i)}</li>`).join('')}
            </ul>
          </div>
          <div style="background:var(--bg-soft);padding:16px;border-radius:12px;">
            <div style="font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--ink-muted);margin-bottom:8px;">Not Included</div>
            <ul style="padding-left:18px;font-size:13.5px;color:var(--ink-muted);display:flex;flex-direction:column;gap:4px;">
              ${(p.exclusions || []).map((e) => `<li>${esc(e)}</li>`).join('')}
            </ul>
          </div>
        </div>
        <h3 class="serif" style="font-size:1.35rem;font-weight:500;margin-bottom:10px;">Day-by-Day Itinerary</h3>
        <div style="margin-bottom:24px;">
          ${(p.itinerary || []).map((step) => `
            <div class="itinerary-item">
              <div class="itinerary-day">${esc(step.day)}</div>
              <div>
                <div style="font-weight:700;font-size:14px;color:var(--ink);">${esc(step.title)}</div>
                <div style="font-size:13.5px;color:var(--ink-muted);margin-top:2px;">${esc(step.desc)}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;padding-top:16px;border-top:1px solid var(--border);">
          <div>
            <small style="font-size:11px;text-transform:uppercase;color:var(--ink-muted);">Starting price per person</small>
            <div class="price-amount" style="font-size:1.6rem;">${formatMoney(p.priceINR)}</div>
          </div>
          <button class="btn btn-primary btn-lg" id="modal-book-now">Book This Package</button>
        </div>
      </div>
    `, 'wide');
    document.getElementById('modal-book-now').addEventListener('click', () => {
      closeModal();
      startBooking('package', p.id);
    });
  }

  function wireCardActions(container) {
    container.querySelectorAll('[data-wish]').forEach((btn) => {
      btn.addEventListener('click', () => toggleWishlist(btn.dataset.wish));
    });
    container.querySelectorAll('[data-view-pkg]').forEach((btn) => {
      btn.addEventListener('click', () => openPackageModal(btn.dataset.viewPkg));
    });
    container.querySelectorAll('[data-book-pkg]').forEach((btn) => {
      btn.addEventListener('click', () => startBooking('package', btn.dataset.bookPkg));
    });
  }

  // Printable E-Ticket & Invoice Receipt Modal
  function openReceiptModal(booking) {
    if (!booking) return;
    const statusClass = booking.status === 'Confirmed' ? 'badge-success' : booking.status === 'Cancelled' ? 'badge-danger' : 'badge-warning';
    openModal(`
      <div style="padding:32px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;border-bottom:2px solid var(--ink);padding-bottom:18px;margin-bottom:22px;">
          <div>
            <div class="eyebrow" style="margin-bottom:4px;">Solstice Travels · E-Ticket &amp; Tax Invoice</div>
            <h2 class="serif" style="font-size:1.8rem;font-weight:500;">${esc(booking.itemTitle)}</h2>
            <p style="font-size:13.5px;color:var(--ink-muted);margin-top:4px;">Booking Reference: <strong style="color:var(--ink);">${esc(booking.ref)}</strong></p>
          </div>
          <span class="badge ${statusClass}" style="font-size:12px;padding:6px 14px;">${esc(booking.status)}</span>
        </div>

        <div class="form-grid-3" style="background:var(--bg-soft);padding:18px;border-radius:12px;margin-bottom:22px;">
          <div><small style="color:var(--ink-muted);text-transform:uppercase;font-size:10px;font-weight:700;">Lead Traveler</small><div style="font-weight:600;margin-top:2px;">${esc(booking.travelerName)}</div><div style="font-size:12px;color:var(--ink-muted);">${esc(booking.email)}</div></div>
          <div><small style="color:var(--ink-muted);text-transform:uppercase;font-size:10px;font-weight:700;">Travel Dates</small><div style="font-weight:600;margin-top:2px;">${esc(booking.checkIn)} → ${esc(booking.checkOut)}</div><div style="font-size:12px;color:var(--ink-muted);">${booking.adults} Adults${booking.children ? `, ${booking.children} Children` : ''} · ${booking.rooms} Room(s)</div></div>
          <div><small style="color:var(--ink-muted);text-transform:uppercase;font-size:10px;font-weight:700;">Payment Method</small><div style="font-weight:600;margin-top:2px;">${esc(booking.paymentMethod)}</div><div style="font-size:12px;color:var(--ink-muted);">${esc(booking.phone)}</div></div>
        </div>

        <div style="margin-bottom:22px;">
          <div class="summary-line"><span>Base Fare &amp; Selected Add-ons</span><strong>${formatMoney(booking.subtotalINR)}</strong></div>
          ${booking.discountINR > 0 ? `<div class="summary-line" style="color:var(--success);"><span>Promo Discount ${booking.promoCode ? `(${esc(booking.promoCode)})` : ''}</span><strong>−${formatMoney(booking.discountINR)}</strong></div>` : ''}
          <div class="summary-line"><span>Taxes &amp; GST (12%)</span><strong>${formatMoney(booking.taxINR)}</strong></div>
          <div class="summary-line total"><span>Total Paid</span><span>${formatMoney(booking.totalINR)}</span></div>
        </div>

        ${booking.addons?.length ? `<p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;"><strong>Add-ons:</strong> ${booking.addons.map(esc).join(', ')}</p>` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;background:var(--bg);border:1px dashed var(--border-strong);border-radius:12px;padding:16px;">
          <div style="display:flex;align-items:center;gap:14px;">
            <svg width="56" height="56" viewBox="0 0 28 28" style="background:#fff;padding:4px;border-radius:6px;border:1px solid var(--border);">
              <rect x="2" y="2" width="8" height="8" fill="#0e242b"/><rect x="4" y="4" width="4" height="4" fill="#fff"/><rect x="5" y="5" width="2" height="2" fill="#0e242b"/>
              <rect x="18" y="2" width="8" height="8" fill="#0e242b"/><rect x="20" y="4" width="4" height="4" fill="#fff"/><rect x="21" y="5" width="2" height="2" fill="#0e242b"/>
              <rect x="2" y="18" width="8" height="8" fill="#0e242b"/><rect x="4" y="20" width="4" height="4" fill="#fff"/><rect x="5" y="21" width="2" height="2" fill="#0e242b"/>
              <rect x="12" y="4" width="2" height="4" fill="#0e242b"/><rect x="14" y="12" width="4" height="4" fill="#0e242b"/><rect x="12" y="18" width="4" height="2" fill="#0e242b"/>
              <rect x="20" y="14" width="6" height="2" fill="#0e242b"/><rect x="18" y="20" width="4" height="6" fill="#0e242b"/><rect x="24" y="22" width="2" height="4" fill="#0e242b"/>
            </svg>
            <div>
              <div style="font-weight:700;font-size:13px;">Digital Boarding Pass Verified</div>
              <div style="font-size:12px;color:var(--ink-muted);">Present this QR code and valid ID at check-in.</div>
            </div>
          </div>
          <div class="no-print" style="display:flex;gap:8px;">
            <button class="btn btn-outline btn-sm" onclick="window.print()">Print / Save PDF</button>
            <button class="btn btn-dark btn-sm" id="receipt-done-btn">Done</button>
          </div>
        </div>
      </div>
    `);
    document.getElementById('receipt-done-btn')?.addEventListener('click', closeModal);
  }

  // My Trips / Track Booking Lookup Modal
  function openTrackBookingModal() {
    openModal(`
      <div style="padding:32px;">
        <div class="eyebrow">Traveler Desk</div>
        <h2 class="serif" style="font-size:1.75rem;font-weight:500;margin-bottom:8px;">My Trips &amp; Booking Lookup</h2>
        <p style="font-size:14px;color:var(--ink-muted);margin-bottom:18px;">Enter your Booking Reference ID (try <code>SOL-2026-4812</code>) to retrieve your itinerary and e-ticket.</p>
        <form id="track-form" style="display:flex;gap:10px;margin-bottom:22px;">
          <input class="input" id="track-ref-input" placeholder="SOL-2026-XXXX" required />
          <button class="btn btn-primary" type="submit">Track</button>
        </form>
        <div id="track-result"></div>
        <div style="border-top:1px solid var(--border);padding-top:16px;margin-top:16px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--ink-muted);margin-bottom:10px;">Recent Bookings on This Device</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${state.bookings.slice(0, 4).map((b) => `
              <button class="addon-option" style="width:100%;text-align:left;" data-open-ref="${esc(b.ref)}">
                <div>
                  <div style="font-weight:700;font-size:13.5px;">${esc(b.itemTitle)}</div>
                  <div style="font-size:12px;color:var(--ink-muted);">${esc(b.ref)} · ${esc(b.checkIn)}</div>
                </div>
                <span class="badge ${b.status === 'Confirmed' ? 'badge-success' : b.status === 'Cancelled' ? 'badge-danger' : 'badge-warning'}">${esc(b.status)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `, 'narrow');

    document.getElementById('track-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const ref = document.getElementById('track-ref-input').value.trim().toUpperCase();
      const found = state.bookings.find((b) => b.ref.toUpperCase() === ref);
      if (found) {
        openReceiptModal(found);
      } else {
        document.getElementById('track-result').innerHTML = `<div class="badge badge-danger" style="padding:10px 14px;border-radius:10px;width:100%;text-transform:none;font-size:13px;">No booking found for "${esc(ref)}". Check the ID and try again.</div>`;
      }
    });
    document.querySelectorAll('[data-open-ref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = state.bookings.find((x) => x.ref === btn.dataset.openRef);
        if (b) openReceiptModal(b);
      });
    });
  }

  /* ========================================================================
     PAGE 1: HERO LANDING PAGE (/)
     ======================================================================== */
  function renderHome() {
    const root = document.getElementById('app-root');
    const featured = state.packages.slice(0, 3);
    const activePin = MAP_PINS[2];

    root.innerHTML = `
      <section class="hero">
        <img class="hero-bg" src="./assets/santorini.jpg" alt="Santorini cliffside villas at golden hour" />
        <div class="hero-scrim"></div>
        <div class="container hero-content">
          <div class="hero-copy">
            <span class="hero-kicker">Curated Journeys · Worldwide &amp; India</span>
            <h1 class="hero-title">Travel slower, deeper, and far beyond the ordinary.</h1>
            <p class="hero-desc">
              Hand-picked heritage palaces, scenic rail routes, coastal sanctuaries, and dedicated 24/7 concierge care—designed seamlessly around your pace.
            </p>
            <div class="hero-cta-row">
              <a href="/package" data-route="/package" class="btn btn-primary btn-lg">Explore Packages</a>
              <a href="/hotels" data-route="/hotels" class="btn btn-light btn-lg">Browse Boutique Hotels</a>
            </div>
          </div>

          <form class="search-bar" id="hero-search-form">
            <div class="search-field">
              <label for="hs-dest">Destination</label>
              <input id="hs-dest" type="text" placeholder="Santorini, Kerala, Alps..." />
            </div>
            <div class="search-field">
              <label for="hs-date">Travel Date</label>
              <input id="hs-date" type="date" value="2027-02-14" />
            </div>
            <div class="search-field">
              <label for="hs-guests">Travelers</label>
              <select id="hs-guests">
                <option>1 Traveler</option>
                <option selected>2 Travelers</option>
                <option>4 Travelers</option>
                <option>6+ Group</option>
              </select>
            </div>
            <div class="search-field">
              <label for="hs-type">Looking For</label>
              <select id="hs-type">
                <option value="/package">Tour Package</option>
                <option value="/hotels">Boutique Hotel</option>
              </select>
            </div>
            <button type="submit" class="btn btn-dark btn-lg">Search</button>
          </form>
        </div>
      </section>

      <section class="trust-strip">
        <div class="container trust-grid">
          <div class="trust-item">
            <div><div class="trust-num">48+</div><div class="trust-label">Curated destinations across 5 continents</div></div>
          </div>
          <div class="trust-item">
            <div><div class="trust-num">12.4k</div><div class="trust-label">Verified travelers escorted safely</div></div>
          </div>
          <div class="trust-item">
            <div><div class="trust-num">4.9/5</div><div class="trust-label">Average post-trip satisfaction score</div></div>
          </div>
          <div class="trust-item">
            <div><div class="trust-num">24/7</div><div class="trust-label">Live human &amp; AI concierge support</div></div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Signature Itineraries</span>
              <h2 class="section-title">Featured Tour Packages</h2>
              <p class="section-subtitle">Thoughtfully paced journeys combining boutique stays, private local guides, and zero hidden charges.</p>
            </div>
            <a href="/package" data-route="/package" class="btn btn-outline">View All ${state.packages.length} Packages →</a>
          </div>
          <div class="cards-grid" id="home-featured-grid">
            ${featured.map(renderPackageCard).join('')}
          </div>
        </div>
      </section>

      <section class="section section-soft">
        <div class="container">
          <div class="map-section-grid">
            <div>
              <span class="eyebrow">Interactive Route Atlas</span>
              <h2 class="section-title" style="margin-bottom:12px;">Explore Where We Travel</h2>
              <p style="color:var(--ink-muted);margin-bottom:24px;max-width:520px;">Select any destination pin on the atlas to preview seasonal weather, trip highlights, and instant booking links.</p>
              <div class="map-card">
                <svg viewBox="0 0 900 380" role="img" aria-label="Interactive travel route map">
                  <defs>
                    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.08)" />
                    </pattern>
                  </defs>
                  <rect width="900" height="380" fill="url(#dots)" rx="12" />
                  <!-- Stylized minimal continent silhouettes -->
                  <path d="M90 85 Q180 60 250 100 Q265 150 220 185 Q175 210 130 190 Q80 155 90 85Z" fill="rgba(255,255,255,0.07)"/>
                  <path d="M210 215 Q260 225 275 280 Q255 340 225 350 Q195 315 200 255Z" fill="rgba(255,255,255,0.07)"/>
                  <path d="M400 75 Q490 55 560 95 Q560 150 510 165 Q430 160 395 130Z" fill="rgba(255,255,255,0.09)"/>
                  <path d="M415 175 Q510 175 545 225 Q525 315 470 330 Q425 285 405 225Z" fill="rgba(255,255,255,0.07)"/>
                  <path d="M555 90 Q690 65 785 120 Q800 185 735 225 Q650 245 620 265 Q585 210 555 155Z" fill="rgba(255,255,255,0.1)"/>
                  <path d="M720 268 Q765 268 775 292 Q745 305 715 290Z" fill="rgba(255,255,255,0.09)"/>
                  <path d="M745 310 Q815 300 835 335 Q800 365 745 348Z" fill="rgba(255,255,255,0.07)"/>
                  <!-- Flight route arcs -->
                  <path d="M462 132 Q550 110 632 206" fill="none" stroke="rgba(200,90,50,0.65)" stroke-width="1.6" stroke-dasharray="4 4"/>
                  <path d="M492 168 Q560 160 632 206" fill="none" stroke="rgba(244,198,168,0.55)" stroke-width="1.5" stroke-dasharray="4 4"/>
                  <path d="M632 206 Q638 232 642 256" fill="none" stroke="rgba(244,198,168,0.55)" stroke-width="1.5" stroke-dasharray="4 4"/>
                  <path d="M642 256 Q690 260 734 286" fill="none" stroke="rgba(200,90,50,0.65)" stroke-width="1.6" stroke-dasharray="4 4"/>
                  ${MAP_PINS.map((pin) => `
                    <g class="map-pin" data-pin="${esc(pin.id)}">
                      <circle cx="${pin.x}" cy="${pin.y}" r="14" fill="rgba(200,90,50,0.22)" />
                      <circle class="pin-core" cx="${pin.x}" cy="${pin.y}" r="6" fill="#c85a32" stroke="#fff" stroke-width="2" />
                      <text x="${pin.x + 12}" y="${pin.y + 4}" fill="rgba(255,255,255,0.88)" font-size="11" font-family="Plus Jakarta Sans, sans-serif" font-weight="600">${esc(pin.name.split(',')[0])}</text>
                    </g>
                  `).join('')}
                </svg>
              </div>
            </div>
            <div class="map-detail-panel" id="map-detail-panel">
              ${renderMapDetail(activePin)}
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">How It Works</span>
              <h2 class="section-title">From Daydream to Boarding Pass</h2>
            </div>
          </div>
          <div class="steps-grid">
            <div class="step-card">
              <div class="step-num">01</div>
              <h3 class="serif" style="font-size:1.3rem;margin-bottom:8px;">Discover &amp; Customize</h3>
              <p style="font-size:14px;color:var(--ink-muted);">Browse curated tours or boutique hotels, compare rooms, and ask Aria for visa advice or budget pairings.</p>
            </div>
            <div class="step-card">
              <div class="step-num">02</div>
              <h3 class="serif" style="font-size:1.3rem;margin-bottom:8px;">Instant Transparent Booking</h3>
              <p style="font-size:14px;color:var(--ink-muted);">Add transfers, insurance, or private guides with live GST and promo code calculation in INR, USD, or EUR.</p>
            </div>
            <div class="step-card">
              <div class="step-num">03</div>
              <h3 class="serif" style="font-size:1.3rem;margin-bottom:8px;">Pay &amp; Receive E-Ticket</h3>
              <p style="font-size:14px;color:var(--ink-muted);">Complete checkout via UPI, Card, Net Banking, or Wallet and get a printable QR boarding pass immediately.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-soft">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Traveler Stories</span>
              <h2 class="section-title">Notes From Recent Journeys</h2>
            </div>
          </div>
          <div class="cards-grid">
            ${TESTIMONIALS.map((t) => `
              <div class="testimonial-card">
                <div style="color:#d49424;font-size:15px;">★★★★★</div>
                <p class="testimonial-quote">“${esc(t.quote)}”</p>
                <div class="testimonial-author">
                  <div class="author-avatar">${esc(t.initials)}</div>
                  <div>
                    <div style="font-weight:700;font-size:14px;">${esc(t.name)}</div>
                    <div style="font-size:12px;color:var(--ink-muted);">${esc(t.trip)}</div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="newsletter-banner">
            <div>
              <span class="eyebrow" style="color:#f4c6a8;">Private Dispatches</span>
              <h2 class="serif" style="font-size:clamp(1.7rem,3vw,2.3rem);font-weight:500;line-height:1.15;margin-bottom:10px;">Receive secret hotel drops &amp; 10% off your first trip.</h2>
              <p style="color:rgba(255,255,255,0.75);font-size:14.5px;">Join 18,000+ readers getting seasonal itineraries and early-bird savings. Use code <strong style="color:#fff;">SOLSTICE10</strong> at checkout.</p>
            </div>
            <form class="newsletter-form" id="newsletter-form">
              <input type="email" id="newsletter-email" placeholder="you@example.com" required />
              <button type="submit" class="btn btn-primary">Subscribe</button>
            </form>
          </div>
        </div>
      </section>
    `;

    wireCardActions(document.getElementById('home-featured-grid'));

    document.getElementById('hero-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const dest = document.getElementById('hs-dest').value.trim();
      const target = document.getElementById('hs-type').value;
      Router.navigate(target, { params: { q: dest } });
    });

    root.querySelectorAll('.map-pin').forEach((pinEl) => {
      pinEl.addEventListener('click', () => {
        const pin = MAP_PINS.find((p) => p.id === pinEl.dataset.pin);
        if (pin) {
          document.getElementById('map-detail-panel').innerHTML = renderMapDetail(pin);
          wireMapBtn(pin);
        }
      });
    });
    wireMapBtn(activePin);

    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('newsletter-email').value.trim();
      if (!state.subscribers.includes(email)) {
        state.subscribers.push(email);
        saveState();
      }
      e.target.reset();
      showToast('Subscribed! Use promo code SOLSTICE10 for 10% off.', 'success');
    });
  }

  function renderMapDetail(pin) {
    return `
      <span class="badge badge-teal" style="margin-bottom:12px;">${esc(pin.region)}</span>
      <h3 class="serif" style="font-size:1.65rem;font-weight:500;margin-bottom:8px;">${esc(pin.name)}</h3>
      <p style="font-size:14.5px;color:var(--ink-muted);margin-bottom:18px;">${esc(pin.desc)}</p>
      <div style="display:flex;gap:20px;margin-bottom:22px;padding:14px;background:var(--bg-soft);border-radius:10px;">
        <div><small style="display:block;font-size:10px;text-transform:uppercase;color:var(--ink-muted);font-weight:700;">Best Time</small><strong>${esc(pin.best)}</strong></div>
        <div><small style="display:block;font-size:10px;text-transform:uppercase;color:var(--ink-muted);font-weight:700;">Avg Temp</small><strong>${esc(pin.temp)}</strong></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="map-view-pkg-btn">View Itinerary</button>
        <a href="/package" data-route="/package" class="btn btn-outline">All Routes</a>
      </div>
    `;
  }

  function wireMapBtn(pin) {
    document.getElementById('map-view-pkg-btn')?.addEventListener('click', () => openPackageModal(pin.pkgId));
  }

  /* ========================================================================
     PAGE 2: TOUR PACKAGES (/package)
     ======================================================================== */
  function renderPackages(params = {}) {
    const root = document.getElementById('app-root');
    const categories = ['All', 'Cultural', 'Honeymoon', 'Luxury', 'Adventure'];
    let activeCat = 'All';
    let searchQuery = params.q || '';
    let sortBy = 'popular';

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Curated Itineraries</span>
          <h1>Tour Packages</h1>
          <p>Explore thoughtfully paced escapes across India, Europe, and Asia—complete with boutique stays, private transfers, and day-by-day plans.</p>
        </div>
      </section>
      <section class="section" style="padding-top:40px;">
        <div class="container">
          <div class="filter-toolbar">
            <div class="filter-chips" id="pkg-chips">
              ${categories.map((c) => `<button class="chip ${c === activeCat ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
            </div>
            <div class="filter-controls">
              <input class="input" id="pkg-search" placeholder="Search destination..." value="${esc(searchQuery)}" style="width:210px;padding:8px 14px;" />
              <select class="select" id="pkg-sort" style="width:170px;padding:8px 12px;">
                <option value="popular">Sort: Popular</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="days">Shortest Duration</option>
              </select>
            </div>
          </div>
          <div id="pkg-count" style="font-size:13px;color:var(--ink-muted);margin-bottom:18px;"></div>
          <div class="cards-grid" id="pkg-grid"></div>
        </div>
      </section>
    `;

    function draw() {
      let list = state.packages.filter((p) => {
        const matchCat = activeCat === 'All' || p.category === activeCat;
        const q = searchQuery.toLowerCase();
        const matchQ = !q || p.title.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q) || p.region.toLowerCase().includes(q);
        return matchCat && matchQ;
      });
      if (sortBy === 'price-asc') list.sort((a, b) => a.priceINR - b.priceINR);
      else if (sortBy === 'price-desc') list.sort((a, b) => b.priceINR - a.priceINR);
      else if (sortBy === 'days') list.sort((a, b) => a.days - b.days);
      else list.sort((a, b) => b.rating - a.rating);

      document.getElementById('pkg-count').textContent = `Showing ${list.length} of ${state.packages.length} curated packages`;
      const grid = document.getElementById('pkg-grid');
      if (list.length === 0) {
        grid.innerHTML = `<div class="panel-card" style="grid-column:1/-1;text-align:center;padding:48px;">
          <h3 class="serif" style="font-size:1.4rem;margin-bottom:6px;">No matching packages</h3>
          <p style="color:var(--ink-muted);margin-bottom:16px;">Try clearing your search or selecting another category.</p>
          <button class="btn btn-outline btn-sm" id="pkg-reset-btn">Reset Filters</button>
        </div>`;
        document.getElementById('pkg-reset-btn').addEventListener('click', () => {
          activeCat = 'All'; searchQuery = ''; document.getElementById('pkg-search').value = '';
          root.querySelectorAll('#pkg-chips .chip').forEach((ch) => ch.classList.toggle('active', ch.dataset.cat === 'All'));
          draw();
        });
      } else {
        grid.innerHTML = list.map(renderPackageCard).join('');
        wireCardActions(grid);
      }
    }

    root.querySelectorAll('#pkg-chips .chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        root.querySelectorAll('#pkg-chips .chip').forEach((ch) => ch.classList.toggle('active', ch === btn));
        draw();
      });
    });
    document.getElementById('pkg-search').addEventListener('input', (e) => { searchQuery = e.target.value; draw(); });
    document.getElementById('pkg-sort').addEventListener('change', (e) => { sortBy = e.target.value; draw(); });
    draw();
  }

  /* ========================================================================
     PAGE 3: HOTELS & STAYS (/hotels)
     ======================================================================== */
  function renderHotels(params = {}) {
    const root = document.getElementById('app-root');
    let starFilter = 'all';
    let query = params.q || '';
    const compareList = [];

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Boutique Collection</span>
          <h1>Hotels &amp; Stays</h1>
          <p>Hand-inspected heritage havelis, cliffside sanctuaries, and alpine chalets. Choose your room tier or compare stays side-by-side.</p>
        </div>
      </section>
      <section class="section" style="padding-top:40px;">
        <div class="container">
          <div class="filter-toolbar">
            <div class="filter-chips" id="hotel-chips">
              <button class="chip active" data-star="all">All Stays</button>
              <button class="chip" data-star="5">5-Star Luxury</button>
              <button class="chip" data-star="4">4-Star Boutique</button>
            </div>
            <div class="filter-controls">
              <input class="input" id="hotel-search" placeholder="City or hotel name..." value="${esc(query)}" style="width:210px;padding:8px 14px;" />
              <button class="btn btn-dark btn-sm" id="compare-open-btn" style="display:none;">Compare (<span id="compare-num">0</span>)</button>
            </div>
          </div>
          <div class="cards-grid" id="hotel-grid"></div>
        </div>
      </section>
    `;

    function draw() {
      const list = state.hotels.filter((h) => {
        const matchStar = starFilter === 'all' || String(h.stars) === starFilter;
        const q = query.toLowerCase();
        const matchQ = !q || h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q);
        return matchStar && matchQ;
      });
      const grid = document.getElementById('hotel-grid');
      grid.innerHTML = list.map((h) => {
        const saved = state.wishlist.includes(h.id);
        const inCompare = compareList.includes(h.id);
        return `
          <article class="travel-card">
            <div class="card-media">
              <img src="${esc(h.image)}" alt="${esc(h.name)}" style="object-position:${esc(h.imgPos || 'center')};" loading="lazy" />
              <div class="card-media-top">
                <span class="badge badge-dark">${'★'.repeat(h.stars)} ${h.stars}-Star</span>
                <button class="wish-btn ${saved ? 'saved' : ''}" data-wish="${esc(h.id)}" aria-label="Save ${esc(h.name)}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </button>
              </div>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span>${esc(h.location)}</span>
                <span class="rating"><span class="rating-star">★</span> ${h.rating} (${h.reviews})</span>
              </div>
              <h3 class="card-title">${esc(h.name)}</h3>
              <p class="card-text">${esc(h.description)}</p>
              <div class="tag-row">
                ${h.amenities.slice(0, 4).map((a) => `<span class="mini-tag">${esc(a)}</span>`).join('')}
              </div>
              <div class="form-group" style="margin-bottom:14px;">
                <label style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;">Select Room Tier</label>
                <select class="select" data-room-select="${esc(h.id)}" style="padding:8px 10px;font-size:13px;">
                  ${h.rooms.map((r, i) => `<option value="${i}">${esc(r.type)} (${formatMoney(h.pricePerNightINR * r.multiplier)}/nt)</option>`).join('')}
                </select>
              </div>
              <div class="card-footer">
                <div class="price-block">
                  <small>Per night</small>
                  <span class="price-amount" id="hprice-${esc(h.id)}">${formatMoney(h.pricePerNightINR)}</span>
                </div>
                <div class="card-actions">
                  <button class="btn ${inCompare ? 'btn-dark' : 'btn-outline'} btn-sm" data-compare="${esc(h.id)}">${inCompare ? 'Added' : 'Compare'}</button>
                  <button class="btn btn-primary btn-sm" data-book-hotel="${esc(h.id)}">Reserve</button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');

      grid.querySelectorAll('[data-wish]').forEach((b) => b.addEventListener('click', () => toggleWishlist(b.dataset.wish)));
      grid.querySelectorAll('[data-room-select]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const h = state.hotels.find((x) => x.id === sel.dataset.roomSelect);
          const room = h.rooms[Number(sel.value)];
          document.getElementById(`hprice-${h.id}`).textContent = formatMoney(h.pricePerNightINR * room.multiplier);
        });
      });
      grid.querySelectorAll('[data-book-hotel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sel = grid.querySelector(`[data-room-select="${btn.dataset.bookHotel}"]`);
          startBooking('hotel', btn.dataset.bookHotel, { roomIndex: Number(sel?.value || 0) });
        });
      });
      grid.querySelectorAll('[data-compare]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.compare;
          const idx = compareList.indexOf(id);
          if (idx === -1) {
            if (compareList.length >= 3) { showToast('You can compare up to 3 hotels at a time.'); return; }
            compareList.push(id);
          } else {
            compareList.splice(idx, 1);
          }
          const cBtn = document.getElementById('compare-open-btn');
          document.getElementById('compare-num').textContent = compareList.length;
          cBtn.style.display = compareList.length > 0 ? 'inline-flex' : 'none';
          draw();
        });
      });
    }

    document.getElementById('compare-open-btn').addEventListener('click', () => {
      const selected = state.hotels.filter((h) => compareList.includes(h.id));
      openModal(`
        <div style="padding:28px;">
          <div class="eyebrow">Side-by-Side Comparison</div>
          <h2 class="serif" style="font-size:1.7rem;margin-bottom:18px;">Compare Selected Stays</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Feature</th>${selected.map((h) => `<th>${esc(h.name)}</th>`).join('')}</tr></thead>
              <tbody>
                <tr><td><strong>Location</strong></td>${selected.map((h) => `<td>${esc(h.location)}</td>`).join('')}</tr>
                <tr><td><strong>Rating</strong></td>${selected.map((h) => `<td>★ ${h.rating} (${h.reviews})</td>`).join('')}</tr>
                <tr><td><strong>Stars</strong></td>${selected.map((h) => `<td>${'★'.repeat(h.stars)}</td>`).join('')}</tr>
                <tr><td><strong>Starting / Night</strong></td>${selected.map((h) => `<td><strong>${formatMoney(h.pricePerNightINR)}</strong></td>`).join('')}</tr>
                <tr><td><strong>Amenities</strong></td>${selected.map((h) => `<td>${h.amenities.map(esc).join(', ')}</td>`).join('')}</tr>
              </tbody>
            </table>
          </div>
        </div>
      `, 'wide');
    });

    root.querySelectorAll('#hotel-chips .chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        starFilter = btn.dataset.star;
        root.querySelectorAll('#hotel-chips .chip').forEach((ch) => ch.classList.toggle('active', ch === btn));
        draw();
      });
    });
    document.getElementById('hotel-search').addEventListener('input', (e) => { query = e.target.value; draw(); });
    draw();
  }

  /* ========================================================================
     PAGE 4: SERVICES (/services)
     ======================================================================== */
  function renderServices() {
    const root = document.getElementById('app-root');
    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Full-Spectrum Concierge</span>
          <h1>Travel Services</h1>
          <p>From Schengen visas and chauffeured airport pickups to corporate offsites and destination photography—every detail managed in-house.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="cards-grid-4" style="margin-bottom:64px;">
            ${SERVICES.map((s, idx) => `
              <div class="service-card">
                <div class="service-icon ${idx % 2 === 1 ? 'teal' : ''}">${svgIcon(s.icon, 22)}</div>
                <span class="badge ${idx % 2 === 1 ? 'badge-teal' : 'badge-accent'}" style="width:fit-content;">${esc(s.tag)}</span>
                <h3 class="serif" style="font-size:1.2rem;font-weight:500;">${esc(s.title)}</h3>
                <p style="font-size:13.5px;color:var(--ink-muted);flex:1;">${esc(s.desc)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid var(--border);margin-top:6px;">
                  <span style="font-size:13px;font-weight:700;">From ${formatMoney(s.priceINR)}</span>
                  <button class="btn btn-outline btn-sm" data-req-srv="${esc(s.title)}">Request</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="checkout-layout">
            <div class="panel-card">
              <span class="eyebrow">Tailor-Made Quote</span>
              <h2 class="serif" style="font-size:1.75rem;margin-bottom:8px;">Request a Custom Service</h2>
              <p style="font-size:14px;color:var(--ink-muted);margin-bottom:22px;">Our travel specialists respond within 2 hours. Requests appear immediately in the Admin Inbox.</p>
              <form id="service-inquiry-form" style="display:flex;flex-direction:column;gap:16px;">
                <div class="form-grid-2">
                  <div class="form-group">
                    <label for="inq-name">Full Name</label>
                    <input class="input" id="inq-name" required placeholder="Your name" />
                  </div>
                  <div class="form-group">
                    <label for="inq-email">Email Address</label>
                    <input class="input" id="inq-email" type="email" required placeholder="you@example.com" />
                  </div>
                </div>
                <div class="form-group">
                  <label for="inq-service">Service Needed</label>
                  <select class="select" id="inq-service">
                    ${SERVICES.map((s) => `<option value="${esc(s.title)}">${esc(s.title)}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label for="inq-msg">Trip Details &amp; Preferred Dates</label>
                  <textarea class="textarea" id="inq-msg" required placeholder="Share destination, number of travelers, dates, and any special requests..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-lg" style="width:fit-content;">Send Concierge Request</button>
              </form>
            </div>

            <div class="panel-card" style="background:var(--ink);color:#fff;border-color:var(--ink);">
              <span class="eyebrow" style="color:#f4c6a8;">Trip Budget Estimator</span>
              <h3 class="serif" style="font-size:1.5rem;margin-bottom:10px;">Quick Estimate</h3>
              <p style="font-size:13.5px;color:rgba(255,255,255,0.75);margin-bottom:18px;">Slide to preview an approximate budget before you speak to our designer.</p>
              <div class="form-group" style="margin-bottom:14px;">
                <label style="color:rgba(255,255,255,0.85);">Travelers: <strong id="est-ppl-lbl">2</strong></label>
                <input type="range" id="est-ppl" min="1" max="10" value="2" style="accent-color:var(--accent);" />
              </div>
              <div class="form-group" style="margin-bottom:14px;">
                <label style="color:rgba(255,255,255,0.85);">Days: <strong id="est-days-lbl">6</strong></label>
                <input type="range" id="est-days" min="2" max="15" value="6" style="accent-color:var(--accent);" />
              </div>
              <div class="form-group" style="margin-bottom:20px;">
                <label style="color:rgba(255,255,255,0.85);">Travel Style</label>
                <select class="select" id="est-tier" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);">
                  <option value="6500" style="color:#0e242b;">Boutique Comfort</option>
                  <option value="12500" style="color:#0e242b;" selected>Signature Luxury</option>
                  <option value="24000" style="color:#0e242b;">Ultra-Private</option>
                </select>
              </div>
              <div style="border-top:1px solid rgba(255,255,255,0.16);padding-top:16px;">
                <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:rgba(255,255,255,0.65);">Estimated Total</div>
                <div class="serif" id="est-total" style="font-size:2rem;color:#fff;margin-top:4px;"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-req-srv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sel = document.getElementById('inq-service');
        sel.value = btn.dataset.reqSrv;
        sel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        sel.focus();
      });
    });

    function calcEst() {
      const ppl = Number(document.getElementById('est-ppl').value);
      const days = Number(document.getElementById('est-days').value);
      const tier = Number(document.getElementById('est-tier').value);
      document.getElementById('est-ppl-lbl').textContent = ppl;
      document.getElementById('est-days-lbl').textContent = days;
      document.getElementById('est-total').textContent = formatMoney(ppl * days * tier);
    }
    ['est-ppl', 'est-days', 'est-tier'].forEach((id) => document.getElementById(id).addEventListener('input', calcEst));
    calcEst();

    document.getElementById('service-inquiry-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.inquiries.unshift({
        id: 'inq-' + Date.now(),
        name: document.getElementById('inq-name').value.trim(),
        email: document.getElementById('inq-email').value.trim(),
        service: document.getElementById('inq-service').value,
        message: document.getElementById('inq-msg').value.trim(),
        createdAt: new Date().toISOString(),
        status: 'New'
      });
      saveState();
      e.target.reset();
      showToast('Concierge request sent! Our team will reach out shortly.', 'success');
    });
  }

  /* ========================================================================
     PAGE 5: BOOKING CHECKOUT (/booking)
     ======================================================================== */
  function renderBooking() {
    const root = document.getElementById('app-root');
    const draft = state.bookingDraft || { type: 'package', id: state.packages[0]?.id };
    let bookingType = draft.type || 'package';
    let selectedId = draft.id || (bookingType === 'package' ? state.packages[0]?.id : state.hotels[0]?.id);
    let roomIndex = draft.roomIndex || 0;
    let appliedPromo = null;
    const selectedAddons = new Set();

    const defaultIn = '2027-02-14';
    const defaultOut = '2027-02-19';

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Step 1 of 2 · Trip Reservation</span>
          <h1>Reserve Your Journey</h1>
          <p>Customize dates, travelers, and curated add-ons with instant transparent pricing before proceeding to the payment gateway.</p>
        </div>
      </section>
      <section class="section" style="padding-top:38px;">
        <div class="container">
          <form id="booking-form" class="checkout-layout">
            <div>
              <div class="panel-card">
                <h2 class="panel-title">1. Choose Experience</h2>
                <div class="filter-chips" style="margin-bottom:18px;">
                  <button type="button" class="chip ${bookingType === 'package' ? 'active' : ''}" data-btype="package">Tour Package</button>
                  <button type="button" class="chip ${bookingType === 'hotel' ? 'active' : ''}" data-btype="hotel">Hotel Stay</button>
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                  <label for="bk-item">Select Destination / Property</label>
                  <select class="select" id="bk-item"></select>
                </div>
                <div class="form-group" id="bk-room-wrap" style="display:none;margin-bottom:14px;">
                  <label for="bk-room">Room Category</label>
                  <select class="select" id="bk-room"></select>
                </div>
                <div class="form-grid-2">
                  <div class="form-group"><label for="bk-in">Check-in / Start Date</label><input class="input" type="date" id="bk-in" value="${defaultIn}" required /></div>
                  <div class="form-group"><label for="bk-out">Check-out / End Date</label><input class="input" type="date" id="bk-out" value="${defaultOut}" required /></div>
                </div>
                <div class="form-grid-3" style="margin-top:14px;">
                  <div class="form-group"><label for="bk-adults">Adults</label><input class="input" type="number" id="bk-adults" min="1" max="16" value="2" /></div>
                  <div class="form-group"><label for="bk-children">Children (50%)</label><input class="input" type="number" id="bk-children" min="0" max="10" value="0" /></div>
                  <div class="form-group"><label for="bk-rooms">Rooms</label><input class="input" type="number" id="bk-rooms" min="1" max="8" value="1" /></div>
                </div>
              </div>

              <div class="panel-card">
                <h2 class="panel-title">2. Enhance Your Trip (Optional)</h2>
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${ADDONS.map((a) => `
                    <label class="addon-option" data-addon-label="${a.id}">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <input type="checkbox" value="${a.id}" class="addon-cb" />
                        <div>
                          <div style="font-weight:600;font-size:14px;">${esc(a.title)}</div>
                          <div style="font-size:12px;color:var(--ink-muted);">${esc(a.desc)}</div>
                        </div>
                      </div>
                      <strong style="font-size:13.5px;">+${formatMoney(a.priceINR)}</strong>
                    </label>
                  `).join('')}
                </div>
              </div>

              <div class="panel-card">
                <h2 class="panel-title">3. Lead Traveler Details</h2>
                <div class="form-grid-2">
                  <div class="form-group"><label for="bk-name">Full Name (as on ID)</label><input class="input" id="bk-name" required placeholder="e.g. Aarav Mehta" /></div>
                  <div class="form-group"><label for="bk-email">Email for E-Ticket</label><input class="input" type="email" id="bk-email" required placeholder="aarav@example.com" /></div>
                </div>
                <div class="form-grid-2" style="margin-top:14px;">
                  <div class="form-group"><label for="bk-phone">Mobile Number</label><input class="input" type="tel" id="bk-phone" required placeholder="+91 98200 12345" /></div>
                  <div class="form-group"><label for="bk-city">Departure City</label><input class="input" id="bk-city" placeholder="Mumbai, Delhi, Bengaluru..." /></div>
                </div>
                <div class="form-group" style="margin-top:14px;">
                  <label for="bk-notes">Special Requests</label>
                  <textarea class="textarea" id="bk-notes" style="min-height:80px;" placeholder="Dietary preferences, honeymoon setup, early check-in..."></textarea>
                </div>
              </div>
            </div>

            <aside class="summary-sticky">
              <div class="panel-card">
                <h3 class="serif" style="font-size:1.35rem;margin-bottom:14px;">Booking Summary</h3>
                <img id="sum-img" class="summary-preview-img" src="" alt="Selected destination" />
                <div id="sum-title" style="font-weight:700;font-size:1.02rem;margin-bottom:4px;"></div>
                <div id="sum-meta" style="font-size:12.5px;color:var(--ink-muted);margin-bottom:16px;"></div>

                <div style="display:flex;gap:8px;margin-bottom:16px;">
                  <input class="input" id="bk-promo" placeholder="Promo code (SOLSTICE10)" style="padding:9px 12px;font-size:13px;" />
                  <button type="button" class="btn btn-outline btn-sm" id="bk-promo-btn">Apply</button>
                </div>
                <div id="promo-msg" style="font-size:12px;margin:-10px 0 12px;"></div>

                <div class="summary-line"><span id="sum-base-label">Base fare</span><strong id="sum-base"></strong></div>
                <div class="summary-line"><span>Add-ons</span><strong id="sum-addons"></strong></div>
                <div class="summary-line" id="sum-disc-row" style="display:none;color:var(--success);"><span>Discount</span><strong id="sum-disc"></strong></div>
                <div class="summary-line"><span>Taxes &amp; GST (12%)</span><strong id="sum-tax"></strong></div>
                <div class="summary-line total"><span>Total Payable</span><span id="sum-total"></span></div>

                <button type="submit" class="btn btn-primary btn-lg btn-block" style="margin-top:18px;">Proceed to Payment →</button>
                <p style="font-size:11.5px;color:var(--ink-muted);text-align:center;margin-top:10px;">Free cancellation up to 7 days prior · Instant e-ticket</p>
              </div>
            </aside>
          </form>
        </div>
      </section>
    `;

    function populateItems() {
      const sel = document.getElementById('bk-item');
      const roomWrap = document.getElementById('bk-room-wrap');
      if (bookingType === 'package') {
        sel.innerHTML = state.packages.map((p) => `<option value="${p.id}">${esc(p.title)} — ${formatMoney(p.priceINR)}</option>`).join('');
        if (!state.packages.some((p) => p.id === selectedId)) selectedId = state.packages[0]?.id;
        roomWrap.style.display = 'none';
      } else {
        sel.innerHTML = state.hotels.map((h) => `<option value="${h.id}">${esc(h.name)} (${esc(h.location)}) — ${formatMoney(h.pricePerNightINR)}/nt</option>`).join('');
        if (!state.hotels.some((h) => h.id === selectedId)) selectedId = state.hotels[0]?.id;
        roomWrap.style.display = 'flex';
        populateRooms();
      }
      sel.value = selectedId;
      recalc();
    }

    function populateRooms() {
      const h = state.hotels.find((x) => x.id === selectedId);
      if (!h) return;
      const roomSel = document.getElementById('bk-room');
      roomSel.innerHTML = h.rooms.map((r, i) => `<option value="${i}">${esc(r.type)} (${formatMoney(h.pricePerNightINR * r.multiplier)}/nt)</option>`).join('');
      roomSel.value = String(Math.min(roomIndex, h.rooms.length - 1));
    }

    function calcTotals() {
      const adults = Math.max(1, Number(document.getElementById('bk-adults').value || 1));
      const children = Math.max(0, Number(document.getElementById('bk-children').value || 0));
      const rooms = Math.max(1, Number(document.getElementById('bk-rooms').value || 1));
      const inD = new Date(document.getElementById('bk-in').value);
      const outD = new Date(document.getElementById('bk-out').value);
      const nights = Math.max(1, Math.round((outD - inD) / (1000 * 60 * 60 * 24)) || 1);

      let itemTitle = '', itemImage = '', baseINR = 0, label = '';
      if (bookingType === 'package') {
        const p = state.packages.find((x) => x.id === selectedId) || state.packages[0];
        itemTitle = p.title;
        itemImage = p.image;
        baseINR = Math.round(p.priceINR * (adults + children * 0.5));
        label = `${adults} adult(s)${children ? ` + ${children} child(ren)` : ''}`;
      } else {
        const h = state.hotels.find((x) => x.id === selectedId) || state.hotels[0];
        const r = h.rooms[Number(document.getElementById('bk-room').value || 0)] || h.rooms[0];
        itemTitle = `${h.name} (${r.type})`;
        itemImage = h.image;
        baseINR = Math.round(h.pricePerNightINR * r.multiplier * nights * rooms);
        label = `${nights} night(s) × ${rooms} room(s)`;
      }

      const addonNames = [];
      let addonsINR = 0;
      selectedAddons.forEach((id) => {
        const a = ADDONS.find((x) => x.id === id);
        if (a) { addonsINR += a.priceINR; addonNames.push(a.title); }
      });

      const subtotalINR = baseINR + addonsINR;
      let discountINR = 0;
      if (appliedPromo) {
        discountINR = appliedPromo.type === 'percent'
          ? Math.round(subtotalINR * (appliedPromo.value / 100))
          : Math.min(subtotalINR, appliedPromo.value);
      }
      const taxable = Math.max(0, subtotalINR - discountINR);
      const taxINR = Math.round(taxable * 0.12);
      const totalINR = taxable + taxINR;
      return { itemTitle, itemImage, baseINR, addonsINR, addonNames, subtotalINR, discountINR, taxINR, totalINR, label, adults, children, rooms, nights };
    }

    function recalc() {
      const t = calcTotals();
      document.getElementById('sum-img').src = t.itemImage;
      document.getElementById('sum-title').textContent = t.itemTitle;
      document.getElementById('sum-meta').textContent = `${document.getElementById('bk-in').value} → ${document.getElementById('bk-out').value} · ${t.label}`;
      document.getElementById('sum-base-label').textContent = `Base fare (${t.label})`;
      document.getElementById('sum-base').textContent = formatMoney(t.baseINR);
      document.getElementById('sum-addons').textContent = formatMoney(t.addonsINR);
      document.getElementById('sum-disc-row').style.display = t.discountINR > 0 ? 'flex' : 'none';
      document.getElementById('sum-disc').textContent = `−${formatMoney(t.discountINR)}`;
      document.getElementById('sum-tax').textContent = formatMoney(t.taxINR);
      document.getElementById('sum-total').textContent = formatMoney(t.totalINR);
    }

    root.querySelectorAll('[data-btype]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bookingType = btn.dataset.btype;
        root.querySelectorAll('[data-btype]').forEach((b) => b.classList.toggle('active', b === btn));
        populateItems();
      });
    });
    document.getElementById('bk-item').addEventListener('change', (e) => {
      selectedId = e.target.value;
      roomIndex = 0;
      if (bookingType === 'hotel') populateRooms();
      recalc();
    });
    ['bk-room', 'bk-in', 'bk-out', 'bk-adults', 'bk-children', 'bk-rooms'].forEach((id) => {
      document.getElementById(id).addEventListener('change', recalc);
    });

    root.querySelectorAll('.addon-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        const lbl = cb.closest('.addon-option');
        if (cb.checked) { selectedAddons.add(cb.value); lbl.classList.add('selected'); }
        else { selectedAddons.delete(cb.value); lbl.classList.remove('selected'); }
        recalc();
      });
    });

    document.getElementById('bk-promo-btn').addEventListener('click', () => {
      const code = document.getElementById('bk-promo').value.trim().toUpperCase();
      const promo = state.promos.find((p) => p.code.toUpperCase() === code && p.active);
      const msg = document.getElementById('promo-msg');
      if (promo) {
        appliedPromo = promo;
        msg.style.color = 'var(--success)';
        msg.textContent = `✓ Applied ${promo.code}: ${promo.desc}`;
        showToast(`Promo ${promo.code} applied!`, 'success');
      } else {
        appliedPromo = null;
        msg.style.color = 'var(--danger)';
        msg.textContent = 'Invalid or inactive promo code. Try SOLSTICE10.';
      }
      recalc();
    });

    document.getElementById('booking-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const t = calcTotals();
      state.pendingBooking = {
        ref: generateRef(),
        createdAt: new Date().toISOString(),
        bookingType,
        itemId: selectedId,
        itemTitle: t.itemTitle,
        itemImage: t.itemImage,
        travelerName: document.getElementById('bk-name').value.trim(),
        email: document.getElementById('bk-email').value.trim(),
        phone: document.getElementById('bk-phone').value.trim(),
        checkIn: document.getElementById('bk-in').value,
        checkOut: document.getElementById('bk-out').value,
        adults: t.adults,
        children: t.children,
        rooms: t.rooms,
        addons: t.addonNames,
        promoCode: appliedPromo ? appliedPromo.code : '',
        subtotalINR: t.subtotalINR,
        discountINR: t.discountINR,
        taxINR: t.taxINR,
        totalINR: t.totalINR,
        paymentMethod: 'Pending',
        status: 'Pending',
        specialRequests: document.getElementById('bk-notes').value.trim()
      };
      saveState();
      Router.navigate('/payment');
    });

    populateItems();
  }

  /* ========================================================================
     PAGE 6: PAYMENT GATEWAY (/payment)
     ======================================================================== */
  function renderPayment() {
    const root = document.getElementById('app-root');
    const pb = state.pendingBooking || {
      ref: generateRef(),
      createdAt: new Date().toISOString(),
      bookingType: 'package',
      itemId: state.packages[0]?.id,
      itemTitle: state.packages[0]?.title || 'Royal Rajasthan Heritage Circuit',
      itemImage: state.packages[0]?.image || './assets/rajasthan.jpg',
      travelerName: 'Guest Traveler',
      email: 'guest@solsticetravels.in',
      phone: '+91 98200 11223',
      checkIn: '2027-02-14',
      checkOut: '2027-02-20',
      adults: 2,
      children: 0,
      rooms: 1,
      addons: [],
      promoCode: '',
      subtotalINR: state.packages[0]?.priceINR * 2 || 97000,
      discountINR: 0,
      taxINR: Math.round((state.packages[0]?.priceINR * 2 || 97000) * 0.12),
      totalINR: Math.round((state.packages[0]?.priceINR * 2 || 97000) * 1.12),
      status: 'Pending'
    };

    let activeMethod = 'UPI';
    let selectedBank = 'HDFC Bank';

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Step 2 of 2 · Encrypted Sandbox Checkout</span>
          <h1>Payment Gateway</h1>
          <p>Demo payment sandbox — no real money is charged. Choose UPI, Card, Net Banking, or Wallet to generate an instant confirmed e-ticket.</p>
        </div>
      </section>
      <section class="section" style="padding-top:38px;">
        <div class="container">
          <div class="checkout-layout">
            <div class="panel-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:10px;">
                <h2 class="panel-title" style="margin:0;">Select Payment Method</h2>
                <span class="badge badge-teal">256-Bit SSL Demo Sandbox</span>
              </div>

              <div class="pay-tabs" id="pay-tabs">
                <button type="button" class="pay-tab active" data-method="UPI">UPI / QR</button>
                <button type="button" class="pay-tab" data-method="Credit Card">Card</button>
                <button type="button" class="pay-tab" data-method="Net Banking">Net Banking</button>
                <button type="button" class="pay-tab" data-method="Wallet">Wallets</button>
              </div>

              <div id="pay-pane"></div>

              <button type="button" class="btn btn-primary btn-lg btn-block" id="pay-submit-btn" style="margin-top:22px;">
                Pay ${formatMoney(pb.totalINR)} Securely
              </button>
              <p style="font-size:11.5px;color:var(--ink-muted);text-align:center;margin-top:10px;">By clicking Pay, your simulated booking is saved to My Trips &amp; the Admin Dashboard.</p>
            </div>

            <aside class="summary-sticky">
              <div class="panel-card">
                <div class="eyebrow">Order Summary</div>
                <img src="${esc(pb.itemImage)}" alt="${esc(pb.itemTitle)}" class="summary-preview-img" />
                <div style="font-weight:700;font-size:1.05rem;">${esc(pb.itemTitle)}</div>
                <div style="font-size:12.5px;color:var(--ink-muted);margin:4px 0 14px;">Ref: ${esc(pb.ref)} · ${esc(pb.travelerName)}</div>
                <div class="summary-line"><span>Dates</span><span>${esc(pb.checkIn)} → ${esc(pb.checkOut)}</span></div>
                <div class="summary-line"><span>Guests</span><span>${pb.adults} Adults${pb.children ? `, ${pb.children} Ch` : ''}</span></div>
                <div class="summary-line"><span>Subtotal</span><strong>${formatMoney(pb.subtotalINR)}</strong></div>
                ${pb.discountINR ? `<div class="summary-line" style="color:var(--success);"><span>Discount (${esc(pb.promoCode)})</span><strong>−${formatMoney(pb.discountINR)}</strong></div>` : ''}
                <div class="summary-line"><span>Taxes &amp; GST (12%)</span><strong>${formatMoney(pb.taxINR)}</strong></div>
                <div class="summary-line total"><span>Amount Due</span><span>${formatMoney(pb.totalINR)}</span></div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    `;

    function renderPane() {
      const pane = document.getElementById('pay-pane');
      if (activeMethod === 'UPI') {
        pane.innerHTML = `
          <div class="qr-box">
            <svg width="132" height="132" viewBox="0 0 28 28" style="background:#fff;padding:8px;border-radius:10px;border:1px solid var(--border);">
              <rect x="2" y="2" width="8" height="8" fill="#0e242b"/><rect x="4" y="4" width="4" height="4" fill="#fff"/><rect x="5" y="5" width="2" height="2" fill="#0e242b"/>
              <rect x="18" y="2" width="8" height="8" fill="#0e242b"/><rect x="20" y="4" width="4" height="4" fill="#fff"/><rect x="21" y="5" width="2" height="2" fill="#0e242b"/>
              <rect x="2" y="18" width="8" height="8" fill="#0e242b"/><rect x="4" y="20" width="4" height="4" fill="#fff"/><rect x="5" y="21" width="2" height="2" fill="#0e242b"/>
              <rect x="12" y="2" width="2" height="6" fill="#0e242b"/><rect x="12" y="10" width="4" height="4" fill="#c85a32"/><rect x="18" y="12" width="6" height="2" fill="#0e242b"/>
              <rect x="12" y="18" width="4" height="2" fill="#0e242b"/><rect x="18" y="18" width="4" height="6" fill="#0e242b"/><rect x="24" y="20" width="2" height="6" fill="#0e242b"/>
              <rect x="4" y="12" width="6" height="2" fill="#0e242b"/><rect x="12" y="24" width="4" height="2" fill="#0e242b"/>
            </svg>
            <div style="font-weight:700;font-size:14px;">Scan with GPay, PhonePe, Paytm or BHIM</div>
            <div style="width:100%;max-width:340px;">
              <input class="input" id="upi-id" placeholder="yourname@okaxis (optional demo)" value="traveler@okaxis" />
            </div>
          </div>
        `;
      } else if (activeMethod === 'Credit Card') {
        pane.innerHTML = `
          <div class="credit-card-preview">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="cc-chip"></div>
              <span style="font-weight:700;font-size:13px;letter-spacing:0.08em;">SOLSTICE PAY</span>
            </div>
            <div class="cc-number" id="cc-prev-num">•••• •••• •••• 4242</div>
            <div class="cc-bottom">
              <div><div style="font-size:9px;opacity:0.7;">Card Holder</div><div id="cc-prev-name">${esc(pb.travelerName.toUpperCase())}</div></div>
              <div><div style="font-size:9px;opacity:0.7;">Expires</div><div id="cc-prev-exp">09/29</div></div>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:14px;">
            <label for="cc-num">Card Number (Demo)</label>
            <input class="input" id="cc-num" maxlength="19" placeholder="4532 8910 2234 4242" value="4532 8910 2234 4242" />
          </div>
          <div class="form-grid-3">
            <div class="form-group"><label for="cc-holder">Name on Card</label><input class="input" id="cc-holder" value="${esc(pb.travelerName)}" /></div>
            <div class="form-group"><label for="cc-exp">MM/YY</label><input class="input" id="cc-exp" maxlength="5" value="09/29" /></div>
            <div class="form-group"><label for="cc-cvv">CVV</label><input class="input" id="cc-cvv" maxlength="4" type="password" value="842" /></div>
          </div>
        `;
        document.getElementById('cc-num').addEventListener('input', (e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
          const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
          e.target.value = formatted;
          document.getElementById('cc-prev-num').textContent = formatted || '•••• •••• •••• ••••';
        });
        document.getElementById('cc-holder').addEventListener('input', (e) => {
          document.getElementById('cc-prev-name').textContent = e.target.value.toUpperCase() || 'CARD HOLDER';
        });
        document.getElementById('cc-exp').addEventListener('input', (e) => {
          document.getElementById('cc-prev-exp').textContent = e.target.value || 'MM/YY';
        });
      } else if (activeMethod === 'Net Banking') {
        const banks = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra', 'IndusInd'];
        pane.innerHTML = `
          <div class="bank-grid">
            ${banks.map((b) => `<button type="button" class="bank-option ${b === selectedBank ? 'active' : ''}" data-bank="${b}">${b}</button>`).join('')}
          </div>
          <p style="font-size:13px;color:var(--ink-muted);">Selected: <strong>${esc(selectedBank)}</strong>. Clicking Pay simulates instant bank authorization.</p>
        `;
        pane.querySelectorAll('[data-bank]').forEach((btn) => {
          btn.addEventListener('click', () => { selectedBank = btn.dataset.bank; renderPane(); });
        });
      } else {
        pane.innerHTML = `
          <div class="bank-grid">
            <div class="bank-option active">Paytm Wallet</div>
            <div class="bank-option">Amazon Pay</div>
            <div class="bank-option">Mobikwik</div>
          </div>
          <p style="font-size:13px;color:var(--ink-muted);">Express wallet checkout enabled with zero convenience fee.</p>
        `;
      }
    }

    root.querySelectorAll('#pay-tabs .pay-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeMethod = tab.dataset.method;
        root.querySelectorAll('#pay-tabs .pay-tab').forEach((t) => t.classList.toggle('active', t === tab));
        renderPane();
      });
    });

    document.getElementById('pay-submit-btn').addEventListener('click', () => {
      const overlay = document.getElementById('processing-overlay');
      const title = document.getElementById('processing-title');
      const sub = document.getElementById('processing-sub');
      title.textContent = `Authorizing via ${activeMethod}`;
      sub.textContent = 'Verifying your simulated transaction securely...';
      overlay.classList.add('open');

      setTimeout(() => {
        title.textContent = 'Payment Confirmed!';
        sub.textContent = `Generating e-ticket ${pb.ref}...`;
      }, 950);

      setTimeout(() => {
        overlay.classList.remove('open');
        const confirmed = { ...pb, paymentMethod: activeMethod === 'Net Banking' ? `Net Banking (${selectedBank})` : activeMethod, status: 'Confirmed' };
        state.bookings.unshift(confirmed);
        state.pendingBooking = null;
        saveState();
        showToast(`Booking ${confirmed.ref} confirmed!`, 'success');
        openReceiptModal(confirmed);
        Router.navigate('/', { preserveScroll: true });
      }, 1700);
    });

    renderPane();
  }

  // Expose shared helpers for chatbot-admin.js
  window.SolsticeApp = {
    esc,
    showToast,
    openModal,
    closeModal,
    openPackageModal,
    openReceiptModal,
    startBooking,
    renderHome,
    renderPackages,
    renderHotels,
    renderServices,
    renderBooking,
    renderPayment
  };

  // Global Bootstrap
  document.addEventListener('DOMContentLoaded', () => {
    // Currency switcher
    const curSel = document.getElementById('currency-switcher');
    curSel.value = state.currency;
    curSel.addEventListener('change', () => {
      state.currency = curSel.value;
      saveState();
      showToast(`Currency switched to ${state.currency}`);
      Router.navigate(Router.getCurrentPath(), { replace: true, preserveScroll: true });
    });

    // Wishlist & My Trips
    updateWishlistBadge();
    document.getElementById('wishlist-btn').addEventListener('click', openWishlistDrawer);
    document.getElementById('drawer-close').addEventListener('click', () => document.getElementById('drawer-backdrop').classList.remove('open'));
    document.getElementById('drawer-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'drawer-backdrop') e.target.classList.remove('open');
    });
    document.getElementById('my-trips-btn').addEventListener('click', openTrackBookingModal);
    document.getElementById('footer-track-btn').addEventListener('click', (e) => { e.preventDefault(); openTrackBookingModal(); });

    // Modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeModal(); document.getElementById('drawer-backdrop').classList.remove('open'); }
    });

    // Mobile Menu
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      document.getElementById('mobile-nav').classList.toggle('open');
    });
    document.getElementById('mobile-nav').addEventListener('click', (e) => {
      if (e.target.id === 'mobile-nav') e.target.classList.remove('open');
    });

    // Scroll shadow on sticky header
    window.addEventListener('scroll', () => {
      document.getElementById('site-header').classList.toggle('scrolled', window.scrollY > 12);
    });

    // Register routes
    Router.register('/', renderHome);
    Router.register('/package', renderPackages);
    Router.register('/hotels', renderHotels);
    Router.register('/services', renderServices);
    Router.register('/booking', renderBooking);
    Router.register('/payment', renderPayment);
    if (window.SolsticeExtras) {
      Router.register('/chatbot', window.SolsticeExtras.renderChatbotPage);
      Router.register('/admin', window.SolsticeExtras.renderAdminPage);
      window.SolsticeExtras.initChatWidget();
    }

    Router.start();
  });
})();
