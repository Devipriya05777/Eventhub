document.addEventListener("DOMContentLoaded", () => {
  if (!requireLogin()) return;
  if (currentUser()?.role !== "admin") {
    document.querySelector("main").innerHTML = "<h2>Admin access required</h2>";
    return;
  }
  document.getElementById("eventForm").addEventListener("submit", createEvent);
  loadAdminEvents();
});
async function createEvent(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  data.capacity = Number(data.capacity);
  try {
    await api("/events", { method: "POST", body: JSON.stringify(data) });
    showMessage("Event created successfully");
    e.target.reset();
    loadAdminEvents();
  } catch (err) {
    showMessage(err.message);
  }
}
async function loadAdminEvents() {
  const box = document.getElementById("adminEvents");
  try {
    const events = await api("/events");
    const totalEvents = events.length;

    const totalBookings = events.reduce(
      (sum, event) => sum + (event.bookedSeats || 0),
      0,
    );

    const availableSeats = events.reduce(
      (sum, event) =>
        sum + Math.max(0, event.capacity - (event.bookedSeats || 0)),
      0,
    );

    document.getElementById("totalEvents").textContent = totalEvents;
    document.getElementById("totalBookings").textContent = totalBookings;
    document.getElementById("availableSeats").textContent = availableSeats;
    box.innerHTML =
      events
        .map(
          (e) =>
            `<article class="event-card"><div class="event-content"><h3>${escapeHtml(e.title)}</h3><p>${new Date(e.date).toLocaleDateString()} · ${escapeHtml(e.venue)}</p><p>${e.bookedSeats || 0} registered / ${e.capacity} seats</p><button onclick="deleteEvent('${e._id}')">Delete event</button><button onclick="viewParticipants('${e._id}')">View participants</button></div></article>`,
        )
        .join("") || "<p>No events created yet.</p>";
  } catch (err) {
    box.textContent = err.message;
  }
}
async function editEvent(id) {
  try {
    const event = await api("/events/" + id);

    const title = prompt("Enter event title:", event.title);
    if (title === null) return;

    const category = prompt("Enter category:", event.category);
    if (category === null) return;

    const description = prompt("Enter description:", event.description);
    if (description === null) return;

    const venue = prompt("Enter venue:", event.venue);
    if (venue === null) return;

    const updatedEvent = {
      ...event,
      title,
      category,
      description,
      venue,
    };

    await api("/events/" + id, {
      method: "PUT",
      body: JSON.stringify(updatedEvent),
    });

    alert("Event updated successfully!");
    loadAdminEvents();
  } catch (err) {
    alert(err.message);
  }
}
async function deleteEvent(id) {
  if (!confirm("Delete this event and its bookings?")) return;
  try {
    await api("/events/" + id, { method: "DELETE" });
    loadAdminEvents();
  } catch (err) {
    showMessage(err.message);
  }
}
async function viewParticipants(id) {
  try {
    const rows = await api("/bookings/event/" + id + "/participants");
    alert(
      rows.map((x) => `${x.user.name} — ${x.user.email}`).join("\n") ||
        "No participants yet",
    );
  } catch (err) {
    showMessage(err.message);
  }
}
