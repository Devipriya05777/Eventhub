function eventCard(event) {
  const image = event.imageUrl ? `<img src="${escapeHtml(event.imageUrl)}" alt="">` : '✦';
  const seats = Math.max(0, event.capacity - (event.bookedSeats || 0));
  return `<article class="event-card"><div class="event-image">${image}</div><div class="event-content"><span class="tag">${escapeHtml(event.category)}</span><h3>${escapeHtml(event.title)}</h3><p>${escapeHtml(event.description.slice(0,110))}${event.description.length>110?'…':''}</p><div class="event-meta">📅 ${new Date(event.date).toLocaleDateString()} · ${escapeHtml(event.time)}</div><div class="event-meta">📍 ${escapeHtml(event.venue)}</div><div class="event-meta">${seats} seats left</div><button onclick="location.href='event-details.html?id=${event._id}'">View details</button></div></article>`;
}
function escapeHtml(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function loadEvents() {
  const grid = document.getElementById('eventsGrid'); if (!grid) return;
  try {
    const search = document.getElementById('searchInput')?.value || '';
    const category = document.getElementById('categoryFilter')?.value || '';
    const params = new URLSearchParams(); if (search) params.set('search', search); if (category) params.set('category', category);
    const events = await api('/events?' + params.toString());
    grid.innerHTML = events.length ? events.map(eventCard).join('') : '<p>No events found. Please check again later.</p>';
  } catch (err) { grid.innerHTML = `<p>${escapeHtml(err.message)}. Make sure the backend is running.</p>`; }
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('searchBtn')?.addEventListener('click', loadEvents);
  document.getElementById('categoryFilter')?.addEventListener('change', loadEvents);
  loadEvents();
  const detail = document.getElementById('eventDetail');
  if (detail) loadEventDetail(detail);
});
async function loadEventDetail(container) {
  try {
    const id = new URLSearchParams(location.search).get('id'); if (!id) throw new Error('Event ID is missing');
    const event = await api('/events/' + id); const seats = event.capacity - event.bookedSeats;
    container.innerHTML = `<div class="detail-panel"><span class="tag">${escapeHtml(event.category)}</span><h1>${escapeHtml(event.title)}</h1><p>${escapeHtml(event.description)}</p><p>📅 ${new Date(event.date).toLocaleDateString()} · ${escapeHtml(event.time)}</p><p>📍 ${escapeHtml(event.venue)}</p><p>${seats} seats available</p><button class="primary" id="bookBtn" ${seats<=0?'disabled':''}>Register for event</button><p id="message" class="message"></p></div>`;
    document.getElementById('bookBtn').addEventListener('click', async () => {
      if (!requireLogin()) return;
      try { const result = await api('/bookings/' + id, { method: 'POST', body: '{}' }); showMessage(result.message); }
      catch (err) { showMessage(err.message); }
    });
  } catch (err) { container.textContent = err.message; }
}
