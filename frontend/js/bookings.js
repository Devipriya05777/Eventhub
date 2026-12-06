document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('bookingsList'); if (!requireLogin()) return;
  try {
    const bookings = await api('/bookings/mine/list');
    list.innerHTML = bookings.length ? bookings.map(b => `<article class="event-card"><div class="event-content"><span class="tag">${b.status}</span><h3>${b.event ? b.event.title : 'Event removed'}</h3><p>${b.event ? new Date(b.event.date).toLocaleDateString() + ' · ' + b.event.venue : ''}</p>${b.status === 'confirmed' ? `<button onclick="cancelBooking('${b._id}')">Cancel booking</button>` : ''}</div></article>`).join('') : '<p>You have no bookings yet.</p>';
  } catch (err) { showMessage(err.message); }
});
async function cancelBooking(id) { try { await api('/bookings/' + id + '/cancel', { method: 'PATCH', body: '{}' }); location.reload(); } catch (err) { showMessage(err.message); } }
