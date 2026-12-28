/* ==========================================================================
   SOLSTICE TRAVELS — AI Concierge Chatbot ("Aria") & Admin Dashboard
   Routes: /chatbot, /admin
   ========================================================================== */

(function () {
  const { state, saveState, resetState, formatMoney } = window.SolsticeData;
  const Router = window.SolsticeRouter;

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  /* ========================================================================
     AI CONCIERGE ("ARIA") ENGINE
     ======================================================================== */
  function generateAriaReply(rawMsg) {
    const msg = rawMsg.trim();
    const low = msg.toLowerCase();

    // 1. Booking reference lookup
    const refMatch = msg.match(/SOL-\d{4}-\d{4}/i);
    if (refMatch) {
      const ref = refMatch[0].toUpperCase();
      const b = state.bookings.find((x) => x.ref.toUpperCase() === ref);
      if (b) {
        return {
          text: `Found booking **${b.ref}** for ${b.travelerName}! It is currently **${b.status}** — ${b.itemTitle} (${b.checkIn} to ${b.checkOut}), total ${formatMoney(b.totalINR)}. Paid via ${b.paymentMethod}.`,
          cards: [{ type: 'receipt', ref: b.ref, title: b.itemTitle, sub: `${b.status} · ${formatMoney(b.totalINR)}`, img: b.itemImage }]
        };
      }
      return { text: `I couldn't find a booking matching ${ref}. Double-check the reference ID or click the briefcase icon in the top bar.`, cards: [] };
    }

    // 2. Promo / offers
    if (low.includes('promo') || low.includes('offer') || low.includes('coupon') || low.includes('discount') || low.includes('code')) {
      const active = state.promos.filter((p) => p.active);
      return {
        text: `Here are our active promo codes you can apply at /booking:\n` + active.map((p) => `• ${p.code} — ${p.desc}`).join('\n'),
        cards: []
      };
    }

    // 3. Visa & documents
    if (low.includes('visa') || low.includes('passport') || low.includes('schengen')) {
      return {
        text: 'Our Visa Concierge handles Schengen (Greece, Switzerland), Japan, UK, and Bali VOA guidance with a 99.2% approval rate. Visit /services to submit your dates and traveler count — we respond within 2 hours.',
        cards: []
      };
    }

    // 4. Honeymoon recommendations
    if (low.includes('honeymoon') || low.includes('romantic') || low.includes('couple')) {
      const list = state.packages.filter((p) => p.category === 'Honeymoon');
      return {
        text: 'Our top-rated romantic escapes right now feature private plunge pools, sunset cruises, and couple spa rituals:',
        cards: list.map((p) => ({ type: 'pkg', id: p.id, title: p.title, sub: `${p.duration} · ${formatMoney(p.priceINR)}`, img: p.image }))
      };
    }

    // 5. Budget / under X
    const budgetMatch = low.match(/(\d{2,6})/);
    if (low.includes('under') || low.includes('budget') || low.includes('cheap') || (budgetMatch && low.includes('k'))) {
      let limit = 55000;
      if (low.includes('k') && budgetMatch) limit = Number(budgetMatch[1]) * 1000;
      else if (budgetMatch) limit = Number(budgetMatch[1]);
      const list = state.packages.filter((p) => p.priceINR <= limit);
      if (list.length > 0) {
        return {
          text: `Here are curated tours priced under ${formatMoney(limit)} per traveler:`,
          cards: list.slice(0, 3).map((p) => ({ type: 'pkg', id: p.id, title: p.title, sub: `${p.duration} · ${formatMoney(p.priceINR)}`, img: p.image }))
        };
      }
      return { text: `Our lowest tour package currently starts at ${formatMoney(Math.min(...state.packages.map((p) => p.priceINR)))}. Try asking for "under 50k" or check our boutique hotels on /hotels.`, cards: [] };
    }

    // 6. Specific destinations
    const matchedPkgs = state.packages.filter((p) =>
      p.title.toLowerCase().includes(low) || p.destination.toLowerCase().includes(low) ||
      ['rajasthan', 'udaipur', 'jaipur', 'kerala', 'santorini', 'greece', 'swiss', 'alps', 'bali', 'ubud'].some((kw) => low.includes(kw) && (p.title + p.destination).toLowerCase().includes(kw))
    );
    if (matchedPkgs.length > 0) {
      return {
        text: `Great choice! Here is what we have curated matching your interest:`,
        cards: matchedPkgs.slice(0, 2).map((p) => ({ type: 'pkg', id: p.id, title: p.title, sub: `${p.duration} · ${formatMoney(p.priceINR)}`, img: p.image }))
      };
    }

    // 7. Hotels
    if (low.includes('hotel') || low.includes('stay') || low.includes('resort') || low.includes('villa')) {
      return {
        text: 'We partner with 4- and 5-star boutique havelis, cliffside sanctuaries, and alpine chalets. You can even compare up to 3 stays side-by-side on /hotels:',
        cards: state.hotels.slice(0, 2).map((h) => ({ type: 'hotel', id: h.id, title: h.name, sub: `${h.location} · ${formatMoney(h.pricePerNightINR)}/nt`, img: h.image }))
      };
    }

    // 8. Packing tips
    if (low.includes('pack') || low.includes('luggage') || low.includes('weather')) {
      return {
        text: 'Quick packing checklist: passport (6+ months validity), universal adapter, layered outerwear for evenings, comfortable walking shoes, sunscreen, and a soft daypack for guided tours. Use the Packing List tool on /chatbot for a tailored list!',
        cards: []
      };
    }

    // 9. Payment / cancellation
    if (low.includes('pay') || low.includes('cancel') || low.includes('refund') || low.includes('upi')) {
      return {
        text: 'We accept UPI, Credit/Debit Cards, Net Banking, and Wallets via our encrypted checkout (/payment). Free cancellation applies up to 7 days before departure with instant refund processing in 3–5 business days.',
        cards: []
      };
    }

    // Default helpful response
    return {
      text: 'I can recommend tour packages, compare boutique hotels, share active promo codes, check visa requirements, or track a booking by ID (like SOL-2026-4812). What would you like to explore?',
      cards: state.packages.slice(0, 2).map((p) => ({ type: 'pkg', id: p.id, title: p.title, sub: `${p.duration} · ${formatMoney(p.priceINR)}`, img: p.image }))
    };
  }

  function formatChatText(txt) {
    return esc(txt)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function renderMessagesInto(container) {
    if (!container) return;
    container.innerHTML = state.chatHistory.map((m) => `
      <div class="chat-msg ${m.role}">
        <div>${formatChatText(m.text)}</div>
        ${(m.cards || []).map((c) => `
          <div class="chat-reco-card">
            <img src="${esc(c.img)}" alt="${esc(c.title)}" />
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.title)}</div>
              <div style="font-size:11.5px;color:var(--ink-muted);margin:2px 0 6px;">${esc(c.sub)}</div>
              <button class="btn btn-primary btn-sm" style="padding:3px 10px;font-size:11px;" data-chat-action="${c.type}" data-chat-id="${esc(c.id || c.ref)}">
                ${c.type === 'receipt' ? 'View Receipt' : 'Book Now'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `).join('');

    container.querySelectorAll('[data-chat-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.chatAction;
        const id = btn.dataset.chatId;
        if (type === 'receipt') {
          const b = state.bookings.find((x) => x.ref === id);
          if (b) window.SolsticeApp.openReceiptModal(b);
        } else if (type === 'pkg') {
          document.getElementById('chat-window')?.classList.remove('open');
          window.SolsticeApp.startBooking('package', id);
        } else if (type === 'hotel') {
          document.getElementById('chat-window')?.classList.remove('open');
          window.SolsticeApp.startBooking('hotel', id);
        }
      });
    });

    container.scrollTop = container.scrollHeight;
  }

  function sendChatMessage(text, alsoRenderStudio = false) {
    const clean = text.trim();
    if (!clean) return;
    state.chatHistory.push({ role: 'user', text: clean, cards: [] });
    const reply = generateAriaReply(clean);
    state.chatHistory.push({ role: 'bot', text: reply.text, cards: reply.cards });
    if (state.chatHistory.length > 40) state.chatHistory = state.chatHistory.slice(-40);
    saveState();
    renderMessagesInto(document.getElementById('widget-chat-messages'));
    if (alsoRenderStudio) renderMessagesInto(document.getElementById('studio-chat-messages'));
  }

  function initChatWidget() {
    const fab = document.getElementById('chat-fab');
    const win = document.getElementById('chat-window');
    const closeBtn = document.getElementById('chat-close-btn');
    const form = document.getElementById('widget-chat-form');
    const input = document.getElementById('widget-chat-input');

    renderMessagesInto(document.getElementById('widget-chat-messages'));

    fab.addEventListener('click', () => {
      win.classList.toggle('open');
      if (win.classList.contains('open')) {
        renderMessagesInto(document.getElementById('widget-chat-messages'));
        input.focus();
      }
    });
    closeBtn.addEventListener('click', () => win.classList.remove('open'));
    document.getElementById('chat-expand-btn').addEventListener('click', () => win.classList.remove('open'));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage(input.value, true);
      input.value = '';
    });

    document.querySelectorAll('#widget-chat-quick .chat-quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => sendChatMessage(chip.dataset.prompt, true));
    });
  }

  function renderChatbotPage() {
    const root = document.getElementById('app-root');
    const packingSets = {
      beach: ['Light linen shirts & swimwear', 'Reef-safe SPF 50 sunscreen', 'Polarized sunglasses & hat', 'Waterproof phone pouch', 'Evening smart-casual outfit'],
      mountain: ['Thermal base layers', 'Windproof insulated jacket', 'Waterproof hiking boots', 'Lip balm & moisturizer', 'Gloves & knit beanie'],
      heritage: ['Breathable cotton attire', 'Comfortable slip-on walking shoes', 'Light shawl / scarf for temples', 'Reusable water bottle', 'Camera & spare power bank']
    };

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">24/7 AI Travel Concierge</span>
          <h1>Meet Aria</h1>
          <p>Instant itinerary recommendations, promo codes, visa guidance, live booking lookup, and a smart packing checklist builder.</p>
        </div>
      </section>
      <section class="section" style="padding-top:38px;">
        <div class="container">
          <div class="chat-studio-grid">
            <div class="panel-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;height:560px;">
              <div class="chat-header">
                <div>
                  <div style="font-weight:700;">Aria · Interactive Travel Studio</div>
                  <div style="font-size:12px;color:rgba(255,255,255,0.72);">Online · Synced with live packages &amp; bookings</div>
                </div>
                <button class="btn btn-light btn-sm" id="studio-clear-btn">Clear Chat</button>
              </div>
              <div class="chat-messages" id="studio-chat-messages" style="flex:1;"></div>
              <div class="chat-quick-row">
                <button class="chat-quick-chip studio-q" data-prompt="Best honeymoon packages">Honeymoon</button>
                <button class="chat-quick-chip studio-q" data-prompt="Tours under 50k">Under ₹50k</button>
                <button class="chat-quick-chip studio-q" data-prompt="Show boutique hotels">Hotels</button>
                <button class="chat-quick-chip studio-q" data-prompt="Track SOL-2026-4812">Track SOL-2026-4812</button>
                <button class="chat-quick-chip studio-q" data-prompt="Visa help">Visa Info</button>
              </div>
              <form class="chat-input-bar" id="studio-chat-form">
                <input type="text" id="studio-chat-input" placeholder="Ask Aria anything about your next journey..." autocomplete="off" />
                <button type="submit" class="btn btn-primary btn-sm">Send</button>
              </form>
            </div>

            <div class="panel-card">
              <span class="eyebrow">Bonus Travel Utility</span>
              <h3 class="serif" style="font-size:1.45rem;margin-bottom:8px;">Smart Packing Checklist</h3>
              <p style="font-size:13.5px;color:var(--ink-muted);margin-bottom:14px;">Pick your trip climate to generate an interactive checklist.</p>
              <div class="filter-chips" style="margin-bottom:16px;" id="pack-chips">
                <button class="chip active" data-pack="beach">Beach / Island</button>
                <button class="chip" data-pack="mountain">Alpine / Cold</button>
                <button class="chip" data-pack="heritage">Heritage / City</button>
              </div>
              <div id="pack-list" style="display:flex;flex-direction:column;gap:10px;"></div>
            </div>
          </div>
        </div>
      </section>
    `;

    renderMessagesInto(document.getElementById('studio-chat-messages'));

    document.getElementById('studio-chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('studio-chat-input');
      sendChatMessage(inp.value, true);
      inp.value = '';
    });
    root.querySelectorAll('.studio-q').forEach((btn) => btn.addEventListener('click', () => sendChatMessage(btn.dataset.prompt, true)));
    document.getElementById('studio-clear-btn').addEventListener('click', () => {
      state.chatHistory = [{ role: 'bot', text: 'Fresh start! Where are you dreaming of traveling next?', cards: [] }];
      saveState();
      renderMessagesInto(document.getElementById('studio-chat-messages'));
      renderMessagesInto(document.getElementById('widget-chat-messages'));
    });

    function drawPack(key) {
      document.getElementById('pack-list').innerHTML = packingSets[key].map((item) => `
        <label class="addon-option" style="padding:10px 14px;">
          <span style="display:flex;align-items:center;gap:10px;font-size:13.5px;">
            <input type="checkbox" /> <span>${esc(item)}</span>
          </span>
        </label>
      `).join('');
    }
    root.querySelectorAll('#pack-chips .chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('#pack-chips .chip').forEach((c) => c.classList.toggle('active', c === btn));
        drawPack(btn.dataset.pack);
      });
    });
    drawPack('beach');
  }

  /* ========================================================================
     ADMIN LOGIN & DASHBOARD (/admin)
     ======================================================================== */
  function renderAdminPage() {
    if (!state.adminAuth.loggedIn) {
      renderAdminLogin();
    } else {
      renderAdminDashboard();
    }
  }

  function renderAdminLogin() {
    const root = document.getElementById('app-root');
    root.innerHTML = `
      <section class="section" style="padding:48px 24px;">
        <div class="admin-login-wrap">
          <div style="text-align:center;margin-bottom:26px;">
            <div class="brand-mark" style="margin:0 auto 14px;width:48px;height:48px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <span class="eyebrow">Operations Portal</span>
            <h1 class="serif" style="font-size:1.95rem;font-weight:500;">Admin Login</h1>
            <p style="font-size:13.5px;color:var(--ink-muted);margin-top:6px;">Manage tour packages, hotels, bookings, promo codes, and concierge inquiries.</p>
          </div>
          <form id="admin-login-form" style="display:flex;flex-direction:column;gap:16px;">
            <div class="form-group">
              <label for="adm-user">Username</label>
              <input class="input" id="adm-user" required autocomplete="username" placeholder="admin" />
            </div>
            <div class="form-group">
              <label for="adm-pass">Password</label>
              <input class="input" id="adm-pass" type="password" required autocomplete="current-password" placeholder="••••••••" />
            </div>
            <div id="adm-error" class="form-error" style="display:none;"></div>
            <button type="submit" class="btn btn-dark btn-lg btn-block">Sign In to Console</button>
          </form>
          <div style="margin-top:20px;padding:12px 14px;border-radius:10px;background:var(--bg-soft);border:1px solid var(--border);font-size:12.5px;color:var(--ink-muted);text-align:center;">
            Demo credentials: <strong>${esc(state.adminAuth.username)}</strong> / <strong>${esc(state.adminAuth.password)}</strong>
          </div>
        </div>
      </section>
    `;

    document.getElementById('admin-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('adm-user').value.trim();
      const p = document.getElementById('adm-pass').value;
      if (u === state.adminAuth.username && p === state.adminAuth.password) {
        state.adminAuth.loggedIn = true;
        saveState();
        window.SolsticeApp.showToast('Signed in to Admin Console', 'success');
        renderAdminDashboard();
      } else {
        const err = document.getElementById('adm-error');
        err.style.display = 'block';
        err.textContent = 'Invalid username or password. Check the demo credentials below.';
      }
    });
  }

  function renderAdminDashboard(activeTab = 'overview') {
    const root = document.getElementById('app-root');

    root.innerHTML = `
      <div class="admin-layout">
        <aside class="admin-sidebar">
          <div style="padding:4px 12px 18px;border-bottom:1px solid rgba(255,255,255,0.12);margin-bottom:10px;">
            <div style="font-weight:700;color:#fff;font-size:15px;">Solstice Admin</div>
            <div style="font-size:11.5px;color:rgba(255,255,255,0.6);">Signed in as ${esc(state.adminAuth.username)}</div>
          </div>
          <button class="admin-nav-btn ${activeTab === 'overview' ? 'active' : ''}" data-atab="overview">Overview &amp; KPIs</button>
          <button class="admin-nav-btn ${activeTab === 'bookings' ? 'active' : ''}" data-atab="bookings">Bookings (${state.bookings.length})</button>
          <button class="admin-nav-btn ${activeTab === 'packages' ? 'active' : ''}" data-atab="packages">Packages (${state.packages.length})</button>
          <button class="admin-nav-btn ${activeTab === 'hotels' ? 'active' : ''}" data-atab="hotels">Hotels (${state.hotels.length})</button>
          <button class="admin-nav-btn ${activeTab === 'inquiries' ? 'active' : ''}" data-atab="inquiries">Inquiries (${state.inquiries.length})</button>
          <button class="admin-nav-btn ${activeTab === 'promos' ? 'active' : ''}" data-atab="promos">Promo Codes</button>
          <button class="admin-nav-btn ${activeTab === 'settings' ? 'active' : ''}" data-atab="settings">Settings &amp; Security</button>
          <div style="margin-top:auto;padding-top:16px;border-top:1px solid rgba(255,255,255,0.12);">
            <button class="admin-nav-btn" id="admin-logout-btn">Sign Out</button>
          </div>
        </aside>
        <div class="admin-main" id="admin-content"></div>
      </div>
    `;

    root.querySelectorAll('[data-atab]').forEach((btn) => {
      btn.addEventListener('click', () => renderAdminDashboard(btn.dataset.atab));
    });
    document.getElementById('admin-logout-btn').addEventListener('click', () => {
      state.adminAuth.loggedIn = false;
      saveState();
      window.SolsticeApp.showToast('Signed out');
      renderAdminLogin();
    });

    const content = document.getElementById('admin-content');
    const confirmedBookings = state.bookings.filter((b) => b.status === 'Confirmed');
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + Number(b.totalINR || 0), 0);

    if (activeTab === 'overview') {
      content.innerHTML = `
        <h1 class="serif" style="font-size:2rem;font-weight:500;margin-bottom:6px;">Operations Overview</h1>
        <p style="color:var(--ink-muted);margin-bottom:24px;">Real-time metrics synced directly from customer bookings, packages, and inquiries.</p>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">Confirmed Revenue</div><div class="kpi-value">${formatMoney(totalRevenue)}</div><div class="kpi-sub">${confirmedBookings.length} confirmed bookings</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Bookings</div><div class="kpi-value">${state.bookings.length}</div><div class="kpi-sub">${state.bookings.filter((b) => b.status === 'Pending').length} awaiting payment</div></div>
          <div class="kpi-card"><div class="kpi-label">Active Catalog</div><div class="kpi-value">${state.packages.length + state.hotels.length}</div><div class="kpi-sub">${state.packages.length} tours · ${state.hotels.length} hotels</div></div>
          <div class="kpi-card"><div class="kpi-label">Open Inquiries</div><div class="kpi-value">${state.inquiries.filter((i) => i.status === 'New').length}</div><div class="kpi-sub">${state.subscribers.length} newsletter subscribers</div></div>
        </div>
        <div class="panel-card">
          <h2 class="panel-title">Recent Bookings</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Reference</th><th>Traveler</th><th>Experience</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                ${state.bookings.slice(0, 6).map((b) => `
                  <tr>
                    <td><strong>${esc(b.ref)}</strong></td>
                    <td>${esc(b.travelerName)}</td>
                    <td>${esc(b.itemTitle)}</td>
                    <td><strong>${formatMoney(b.totalINR)}</strong></td>
                    <td><span class="badge ${b.status === 'Confirmed' ? 'badge-success' : b.status === 'Cancelled' ? 'badge-danger' : 'badge-warning'}">${esc(b.status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === 'bookings') {
      content.innerHTML = `
        <h1 class="serif" style="font-size:2rem;font-weight:500;margin-bottom:20px;">Bookings Manager</h1>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ref</th><th>Traveler</th><th>Dates</th><th>Method</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.bookings.map((b) => `
                <tr>
                  <td><strong>${esc(b.ref)}</strong></td>
                  <td>${esc(b.travelerName)}<div style="font-size:11.5px;color:var(--ink-muted);">${esc(b.email)}</div></td>
                  <td>${esc(b.checkIn)}<div style="font-size:11.5px;color:var(--ink-muted);">${esc(b.itemTitle)}</div></td>
                  <td>${esc(b.paymentMethod)}</td>
                  <td><strong>${formatMoney(b.totalINR)}</strong></td>
                  <td>
                    <select class="select" style="padding:5px 8px;font-size:12px;width:120px;" data-bstatus="${esc(b.ref)}">
                      <option ${b.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                      <option ${b.status === 'Pending' ? 'selected' : ''}>Pending</option>
                      <option ${b.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                  </td>
                  <td style="white-space:nowrap;">
                    <button class="btn btn-outline btn-sm" style="padding:5px 10px;font-size:12px;" data-bview="${esc(b.ref)}">Ticket</button>
                    <button class="btn btn-ghost btn-sm" style="padding:5px 10px;font-size:12px;color:var(--danger);" data-bdel="${esc(b.ref)}">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      content.querySelectorAll('[data-bstatus]').forEach((sel) => sel.addEventListener('change', () => {
        const b = state.bookings.find((x) => x.ref === sel.dataset.bstatus);
        if (b) { b.status = sel.value; saveState(); window.SolsticeApp.showToast(`Booking ${b.ref} marked ${b.status}`, 'success'); }
      }));
      content.querySelectorAll('[data-bview]').forEach((btn) => btn.addEventListener('click', () => {
        const b = state.bookings.find((x) => x.ref === btn.dataset.bview);
        if (b) window.SolsticeApp.openReceiptModal(b);
      }));
      content.querySelectorAll('[data-bdel]').forEach((btn) => btn.addEventListener('click', () => {
        state.bookings = state.bookings.filter((x) => x.ref !== btn.dataset.bdel);
        saveState(); renderAdminDashboard('bookings');
      }));
    } else if (activeTab === 'packages') {
      content.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
          <h1 class="serif" style="font-size:2rem;font-weight:500;">Packages Catalog</h1>
          <button class="btn btn-primary btn-sm" id="add-pkg-btn">+ Add Package</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Package</th><th>Destination</th><th>Category</th><th>Duration</th><th>Price</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.packages.map((p) => `
                <tr>
                  <td><strong>${esc(p.title)}</strong></td>
                  <td>${esc(p.destination)}</td>
                  <td><span class="badge badge-teal">${esc(p.category)}</span></td>
                  <td>${esc(p.duration)}</td>
                  <td><strong>${formatMoney(p.priceINR)}</strong></td>
                  <td><button class="btn btn-ghost btn-sm" style="color:var(--danger);" data-pdel="${esc(p.id)}">Delete</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      document.getElementById('add-pkg-btn').addEventListener('click', () => {
        window.SolsticeApp.openModal(`
          <div style="padding:28px;">
            <h2 class="serif" style="font-size:1.6rem;margin-bottom:16px;">Add New Tour Package</h2>
            <form id="new-pkg-form" style="display:flex;flex-direction:column;gap:14px;">
              <div class="form-group"><label>Title</label><input class="input" id="np-title" required placeholder="e.g. Ladakh High Passes Expedition" /></div>
              <div class="form-grid-2">
                <div class="form-group"><label>Destination</label><input class="input" id="np-dest" required placeholder="Leh · Nubra · Pangong" /></div>
                <div class="form-group"><label>Category</label><select class="select" id="np-cat"><option>Adventure</option><option>Cultural</option><option>Honeymoon</option><option>Luxury</option></select></div>
              </div>
              <div class="form-grid-2">
                <div class="form-group"><label>Days</label><input class="input" type="number" id="np-days" min="2" value="6" /></div>
                <div class="form-group"><label>Price per Traveler (INR)</label><input class="input" type="number" id="np-price" min="5000" value="42000" /></div>
              </div>
              <div class="form-group"><label>Summary</label><textarea class="textarea" id="np-sum" style="min-height:80px;" required placeholder="Short editorial summary..."></textarea></div>
              <button type="submit" class="btn btn-primary">Publish Live to /package</button>
            </form>
          </div>
        `, 'narrow');
        document.getElementById('new-pkg-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const days = Number(document.getElementById('np-days').value || 5);
          state.packages.unshift({
            id: 'pkg-' + Date.now(),
            title: document.getElementById('np-title').value.trim(),
            destination: document.getElementById('np-dest').value.trim(),
            region: 'India',
            category: document.getElementById('np-cat').value,
            duration: `${days} Days / ${days - 1} Nights`,
            days,
            priceINR: Number(document.getElementById('np-price').value),
            originalINR: Math.round(Number(document.getElementById('np-price').value) * 1.15),
            rating: 4.9,
            reviews: 12,
            bestSeason: 'Year-Round',
            image: './assets/swiss.jpg',
            badge: 'New',
            summary: document.getElementById('np-sum').value.trim(),
            inclusions: ['Accommodation', 'Daily Breakfast', 'Private Transfers'],
            exclusions: ['Flights', 'Personal expenses'],
            itinerary: [{ day: 'Day 1', title: 'Arrival & Welcome', desc: 'Private transfer and orientation.' }]
          });
          saveState(); window.SolsticeApp.closeModal(); window.SolsticeApp.showToast('New package published live!', 'success');
          renderAdminDashboard('packages');
        });
      });
      content.querySelectorAll('[data-pdel]').forEach((btn) => btn.addEventListener('click', () => {
        state.packages = state.packages.filter((p) => p.id !== btn.dataset.pdel);
        saveState(); renderAdminDashboard('packages');
      }));
    } else if (activeTab === 'hotels') {
      content.innerHTML = `
        <h1 class="serif" style="font-size:2rem;font-weight:500;margin-bottom:20px;">Hotels Directory</h1>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Hotel Name</th><th>Location</th><th>Stars</th><th>Price / Night</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.hotels.map((h) => `
                <tr>
                  <td><strong>${esc(h.name)}</strong></td>
                  <td>${esc(h.location)}</td>
                  <td>${'★'.repeat(h.stars)}</td>
                  <td><strong>${formatMoney(h.pricePerNightINR)}</strong></td>
                  <td><button class="btn btn-ghost btn-sm" style="color:var(--danger);" data-hdel="${esc(h.id)}">Remove</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      content.querySelectorAll('[data-hdel]').forEach((btn) => btn.addEventListener('click', () => {
        state.hotels = state.hotels.filter((h) => h.id !== btn.dataset.hdel);
        saveState(); renderAdminDashboard('hotels');
      }));
    } else if (activeTab === 'inquiries') {
      content.innerHTML = `
        <h1 class="serif" style="font-size:2rem;font-weight:500;margin-bottom:20px;">Concierge Inquiries &amp; Subscribers</h1>
        <div class="table-wrap" style="margin-bottom:22px;">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Service</th><th>Message</th><th>Status</th></tr></thead>
            <tbody>
              ${state.inquiries.map((q) => `
                <tr>
                  <td><strong>${esc(q.name)}</strong><div style="font-size:11.5px;color:var(--ink-muted);">${esc(q.email)}</div></td>
                  <td>${esc(q.service)}</td>
                  <td style="max-width:300px;">${esc(q.message)}</td>
                  <td><span class="badge ${q.status === 'New' ? 'badge-accent' : 'badge-success'}">${esc(q.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="panel-card">
          <h3 class="serif" style="font-size:1.25rem;margin-bottom:8px;">Newsletter Subscribers (${state.subscribers.length})</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${state.subscribers.map((s) => `<span class="mini-tag">${esc(s)}</span>`).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'promos') {
      content.innerHTML = `
        <h1 class="serif" style="font-size:2rem;font-weight:500;margin-bottom:20px;">Promo Codes</h1>
        <form id="add-promo-form" class="panel-card" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:20px;">
          <div class="form-group" style="flex:1;min-width:140px;"><label>Code</label><input class="input" id="pr-code" required placeholder="WINTER15" /></div>
          <div class="form-group" style="width:130px;"><label>Type</label><select class="select" id="pr-type"><option value="percent">Percent (%)</option><option value="flat">Flat (INR)</option></select></div>
          <div class="form-group" style="width:120px;"><label>Value</label><input class="input" type="number" id="pr-val" required value="15" /></div>
          <button type="submit" class="btn btn-primary">Create</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Code</th><th>Offer</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${state.promos.map((p, i) => `
                <tr>
                  <td><strong>${esc(p.code)}</strong></td>
                  <td>${esc(p.desc)}</td>
                  <td><span class="badge ${p.active ? 'badge-success' : 'badge-warning'}">${p.active ? 'Active' : 'Paused'}</span></td>
                  <td><button class="btn btn-outline btn-sm" data-ptog="${i}">${p.active ? 'Pause' : 'Activate'}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      document.getElementById('add-promo-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('pr-code').value.trim().toUpperCase();
        const type = document.getElementById('pr-type').value;
        const val = Number(document.getElementById('pr-val').value);
        state.promos.push({ code, type, value: val, active: true, desc: type === 'percent' ? `${val}% off booking` : `Flat ₹${val} off` });
        saveState(); renderAdminDashboard('promos');
      });
      content.querySelectorAll('[data-ptog]').forEach((btn) => btn.addEventListener('click', () => {
        const p = state.promos[Number(btn.dataset.ptog)];
        p.active = !p.active; saveState(); renderAdminDashboard('promos');
      }));
    } else if (activeTab === 'settings') {
      content.innerHTML = `
        <h1 class="serif" style="font-size:2rem;font-weight:500;margin-bottom:20px;">Settings &amp; Security</h1>
        <div class="form-grid-2">
          <div class="panel-card">
            <h2 class="panel-title">Update Admin Credentials</h2>
            <form id="cred-form" style="display:flex;flex-direction:column;gap:14px;">
              <div class="form-group"><label>Admin Username</label><input class="input" id="set-user" value="${esc(state.adminAuth.username)}" required /></div>
              <div class="form-group"><label>New Password</label><input class="input" id="set-pass" type="password" value="${esc(state.adminAuth.password)}" required minlength="6" /></div>
              <button type="submit" class="btn btn-dark">Save Credentials</button>
            </form>
          </div>
          <div class="panel-card">
            <h2 class="panel-title">Reset Sandbox Data</h2>
            <p style="font-size:14px;color:var(--ink-muted);margin-bottom:18px;">Restore default tour packages, boutique hotels, sample bookings, promo codes, and admin password.</p>
            <button class="btn btn-outline" style="border-color:var(--danger);color:var(--danger);" id="reset-data-btn">Reset All Demo Data</button>
          </div>
        </div>
      `;
      document.getElementById('cred-form').addEventListener('submit', (e) => {
        e.preventDefault();
        state.adminAuth.username = document.getElementById('set-user').value.trim();
        state.adminAuth.password = document.getElementById('set-pass').value;
        saveState(); window.SolsticeApp.showToast('Admin credentials updated!', 'success');
      });
      document.getElementById('reset-data-btn').addEventListener('click', () => {
        resetState();
        window.SolsticeApp.showToast('Demo data restored to defaults');
        Router.navigate('/');
      });
    }
  }

  window.SolsticeExtras = {
    initChatWidget,
    renderChatbotPage,
    renderAdminPage
  };
})();
