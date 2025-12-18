// ---------------- LOGIN CHECK ----------------
function checkLogin() {
  if (!localStorage.getItem("loggedInUser")) {
    alert("Please login first!");
    window.location.href = "login.html";
  }
}

// ---------------- MAP ----------------
window.addEventListener("DOMContentLoaded", function () {
  // Turf coordinates
  const turfLocations = {
    "Adyar": [13.0108, 80.2621],
    "Anna Nagar": [13.0878, 80.2000],
    "T. Nagar": [13.0629, 80.2370],
    "Velachery": [12.9916, 80.2252],
    "Vadapalani": [13.0606, 80.2102],
    "Mylapore": [13.0350, 80.2700],
    "Egmore": [13.0827, 80.2710],
    "Nungambakkam": [13.0567, 80.2390],
    "Perambur": [13.1196, 80.2190],
    "Chromepet": [12.9500, 80.1400],
    "Besant Nagar": [13.0100, 80.2650],
    "Kilpauk": [13.0850, 80.2200],
    "Guindy": [13.0150, 80.2250],
    "Shenoy Nagar": [13.0770, 80.2200],
    "Porur": [13.0320, 80.1700]
  };

  // Initialize map with default location
  let map = L.map("map").setView([13.0827, 80.2700], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);
  let marker;

  // Update map when area changes
  document.getElementById("area").addEventListener("change", function () {
    let area = this.value;
    if (turfLocations[area]) {
      let coords = turfLocations[area];
      map.setView(coords, 14);
      if (marker) map.removeLayer(marker);
      marker = L.marker(coords).addTo(map).bindPopup(area + " Turf").openPopup();
    }
  });

  // Populate time slots
  const timeSelect = document.getElementById("time");
  const timeSlots = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
  timeSlots.forEach(slot => {
    const option = document.createElement("option");
    option.value = slot;
    option.textContent = slot;
    timeSelect.appendChild(option);
  });
});


// ---------------- SPORT SELECTION & PRICE ----------------
const sportCards = document.querySelectorAll(".sportCard");
const sportPrices = { "Football": 200, "Basketball": 150, "Cricket": 300, "Tennis": 180 };
const areaMultiplier = { "Adyar": 1, "Anna Nagar": 1.1, "T. Nagar": 1.05, "Velachery": 0.9, "Vadapalani": 1.2, "Mylapore": 1, "Egmore":1, "Nungambakkam":1, "Perambur":1, "Chromepet":1, "Besant Nagar":1, "Kilpauk":1, "Guindy":1, "Shenoy Nagar":1, "Porur":1 };
const totalPriceEl = document.getElementById("totalPrice");

sportCards.forEach(card => {
  const input = card.querySelector("input");
  const priceDisplay = card.querySelector(".priceDisplay");

  card.addEventListener("click", () => {
    // Only one sport can be selected
    sportCards.forEach(c => c.classList.remove("selected"));
    card.classList.add("selected");
    updatePrice();
  });

  input.addEventListener("input", updatePrice);

  function updatePrice() {
    const selectedCard = document.querySelector(".sportCard.selected");
    if (!selectedCard) {
      totalPriceEl.textContent = "0";
      return;
    }
    const people = parseInt(selectedCard.querySelector("input").value) || 0;
    const sport = selectedCard.dataset.sport;
    const area = document.getElementById("area").value;
    const price = Math.round((sportPrices[sport] || 0) * people * (areaMultiplier[area] || 1));
    selectedCard.querySelector(".priceDisplay").textContent = "Price: ₹" + price;
    totalPriceEl.textContent = price;
  }
});

// ---------------- BOOKING FORM ----------------
document.getElementById("form").addEventListener("submit", function(e) {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const area = document.getElementById("area").value;
  const contact = document.getElementById("contact").value;

  const selectedCard = document.querySelector(".sportCard.selected");
  if (!selectedCard) {
    alert("Please select a sport.");
    return;
  }

  const sportName = selectedCard.dataset.sport;
  const peopleCount = parseInt(selectedCard.querySelector("input").value);
  if (!peopleCount || peopleCount < 2) {
    alert("Please enter valid number of people for the selected sport.");
    return;
  }

  const price = Math.round((sportPrices[sportName] || 0) * peopleCount * (areaMultiplier[area] || 1));

  if (!confirm(`Total Price: ₹${price}\nDo you want to confirm the booking?`)) return;

  let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
const duplicate = bookings.find(b =>
  b.area.trim() === area.trim() &&
  b.date.trim() === date.trim() &&
  b.time.trim() === time.trim()
);
if (duplicate) {
  alert("⚠️ This turf is already booked at the selected date and time. Please choose another slot.");
  return;
}

  const booking = { name, date, time, area, contact, sports: [{ name: sportName, sets: peopleCount }], price };
  bookings.push(booking);
  localStorage.setItem("bookings", JSON.stringify(bookings));

  document.getElementById("confirmation").innerText = `✅ Booking Successful! Total Price: ₹${price}`;
  this.reset();
  selectedCard.classList.remove("selected");
  selectedCard.querySelector(".priceDisplay").textContent = "Price: ₹0";
  totalPriceEl.textContent = "0";
});

// ---------------- LOGOUT ----------------
function logout(){
  localStorage.removeItem("loggedInUser");
  alert("Logged out");
  window.location.href = "login.html";
}

