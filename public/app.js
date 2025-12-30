/* ================================ 
   IMPORTS (ONE VERSION, ONE TIME) 
================================ */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import {
  collection,
  getDocs,
  addDoc,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

/* ================================ 
   AUTHENTICATION 
================================ */

// REGISTER
window.register = async function () {
  const email = document.getElementById("email")?.value;
  const password = document.getElementById("password")?.value;

  if (!email || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    await createUserWithEmailAndPassword(window.auth, email, password);
    alert("✅ Registration successful");
    window.location.href = "login.html";
  } catch (error) {
    alert(error.message);
  }
};

// LOGIN
window.login = async function () {
  const email = document.getElementById("email")?.value;
  const password = document.getElementById("password")?.value;

  if (!email || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    await signInWithEmailAndPassword(window.auth, email, password);
    window.location.href = "dashboard.html";
  } catch (error) {
    alert(error.message);
  }
};

/* ================================ 
   ADMIN: ADD EVENT 
================================ */
window.addEvent = async function () {
  const title = document.getElementById("title")?.value;
  const date = document.getElementById("date")?.value;

  if (!title || !date) {
    alert("Please fill all fields");
    return;
  }

  try {
    await addDoc(collection(window.db, "events"), {
      title,
      date,
      createdAt: new Date()
    });

    alert("✅ Event Added Successfully");

    document.getElementById("title").value = "";
    document.getElementById("date").value = "";

    loadAdminEvents(); // Refresh admin events list

  } catch (error) {
    console.error(error);
    alert("❌ Error adding event");
  }
};

/* ================================ 
   LOAD EVENTS (DASHBOARD) 
================================ */
window.loadEvents = async function () {
  const eventsDiv = document.getElementById("events");
  if (!eventsDiv) return;

  eventsDiv.innerHTML = "Loading events...";

  try {
    const querySnapshot = await getDocs(
      collection(window.db, "events")
    );

    eventsDiv.innerHTML = "";

    if (querySnapshot.empty) {
      eventsDiv.innerHTML = "<p>No events available</p>";
      return;
    }

    querySnapshot.forEach((doc) => {
      const event = doc.data();

      eventsDiv.innerHTML += `
        <div class="card">
          <h3>${event.title}</h3>
          <p>📅 ${event.date}</p>
          <button onclick="registerEvent('${doc.id}')">Register</button>
        </div>
      `;
    });

    loadMyRegistrations(); // Load the student's registered events as well

  } catch (error) {
    console.error(error);
    eventsDiv.innerHTML = "<p>Error loading events</p>";
  }
};

/* ================================ 
   REGISTER EVENT FUNCTION 
================================ */
window.registerEvent = async function(eventId) {
  try {
    const user = window.auth.currentUser;

    if (!user) {
      alert("❌ Please login first to register for an event");
      return;
    }

    // Check if already registered
    const regDocRef = doc(window.db, "registrations", `${user.uid}_${eventId}`);
    const regDocSnap = await getDoc(regDocRef);

    if (regDocSnap.exists()) {
      alert("⚠️ You have already registered for this event");
      return;
    }

    // Save registration
    await setDoc(regDocRef, {
      userId: user.uid,
      email: user.email,
      eventId: eventId,
      timestamp: new Date()
    });

    alert("✅ Successfully registered for the event!");
    loadMyRegistrations(); // Update “My Registered Events” list

  } catch (error) {
    console.error(error);
    alert("❌ Error registering for the event");
  }
};

/* ================================ 
   LOAD STUDENT REGISTERED EVENTS 
================================ */
window.loadMyRegistrations = async function() {
  const user = window.auth.currentUser;
  const myDiv = document.getElementById("my-registrations");
  if (!user || !myDiv) return;

  myDiv.innerHTML = "Loading your registrations...";

  try {
    const q = query(collection(window.db, "registrations"), where("userId", "==", user.uid));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      myDiv.innerHTML = "<p>You have not registered for any events.</p>";
      return;
    }

    myDiv.innerHTML = "";
    snapshot.forEach(doc => {
      const reg = doc.data();
      myDiv.innerHTML += `
        <div class="card">
          <p>Event ID: ${reg.eventId}</p>
          <p>Registered on: ${reg.timestamp.toDate().toLocaleString()}</p>
        </div>
      `;
    });

  } catch (error) {
    console.error(error);
    myDiv.innerHTML = "<p>Error loading your registrations.</p>";
  }
};

/* ================================ 
   ADMIN: LOAD & DELETE EVENTS 
================================ */
window.loadAdminEvents = async function() {
  const div = document.getElementById("admin-events");
  if (!div) return;

  div.innerHTML = "Loading events...";

  try {
    const snapshot = await getDocs(collection(window.db, "events"));
    div.innerHTML = "";

    snapshot.forEach(doc => {
      const e = doc.data();
      div.innerHTML += `
        <div class="card">
          <h3>${e.title}</h3>
          <p>📅 ${e.date}</p>
          <button onclick="deleteEvent('${doc.id}')">Delete</button>
          <button onclick="viewRegisteredStudents('${doc.id}')">View Students</button>
        </div>
      `;
    });

  } catch (error) {
    console.error(error);
    div.innerHTML = "<p>Error loading events</p>";
  }
};

window.deleteEvent = async function(eventId) {
  if (!confirm("Are you sure you want to delete this event?")) return;

  try {
    await deleteDoc(doc(window.db, "events", eventId));
    alert("✅ Event deleted");
    loadAdminEvents();
  } catch (error) {
    console.error(error);
    alert("❌ Error deleting event");
  }
};

/* ================================ 
   ADMIN: VIEW REGISTERED STUDENTS 
================================ */
window.viewRegisteredStudents = async function(eventId) {
  const snapshot = await getDocs(collection(window.db, "registrations"));
  const students = snapshot.docs
    .map(d => d.data())
    .filter(r => r.eventId === eventId);

  if (students.length === 0) {
    alert("No students registered for this event");
    return;
  }

  let list = "Registered Students:\n\n";
  students.forEach(s => {
    list += `• ${s.email} (Registered on: ${s.timestamp.toDate().toLocaleString()})\n`;
  });

  alert(list);
};

/* ================================ 
   INITIALIZE DASHBOARD / ADMIN 
================================ */
document.addEventListener("DOMContentLoaded", () => {
  loadEvents();
  loadMyRegistrations();
  loadAdminEvents();
});
