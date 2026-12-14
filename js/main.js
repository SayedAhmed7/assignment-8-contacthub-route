var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var address = document.getElementById("address");
var group = document.getElementById("group");
var notes = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");
var contactForm = document.getElementById("contactForm");
var contactModal = document.getElementById("addContactModal");
var modalTitle = document.getElementById("addContactModalLabel");
var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var searchInput = document.getElementById("searchInput");
var rowData = document.getElementById("rowData");
var contactsCount = document.getElementById("contactsCount");
var totalContacts = document.getElementById("totalContacts");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var colors = ["bg-primary", "bg-danger", "bg-success", "bg-warning", "bg-info"];

var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var editIndex = null;
var currentPhoto = "";

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML.replace(/"/g, "&quot;");
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function getAvatar(contact) {
  if (contact.photo) {
    return `<img src="${escapeHtml(contact.photo)}" alt="" style="border-radius: inherit" />`;
  }
  return escapeHtml(getInitials(contact.name));
}

function saveContacts(newContacts) {
  try {
    localStorage.setItem("contacts", JSON.stringify(newContacts));
  } catch (error) {
    Swal.fire(
      "Storage full",
      "Could not save. Try a contact without a photo",
      "error",
    );
    return false;
  }
  contacts = newContacts;
  displayAll();
  return true;
}

function isValidForm() {
  var name = fullName.value.trim();
  var phone = phoneNumber.value.trim();
  var email = emailAddress.value.trim();

  if (name === "") {
    Swal.fire("Missing name", "Please enter the full name", "error");
    return false;
  }

  if (!/^01[0125][0-9]{8}$/.test(phone)) {
    Swal.fire(
      "Invalid phone",
      "Please enter a valid Egyptian phone number",
      "error",
    );
    return false;
  }

  var exists = contacts.some(
    (contact, i) => contact.phone === phone && i !== editIndex,
  );
  if (exists) {
    Swal.fire(
      "Duplicate number",
      "This phone number already exists",
      "warning",
    );
    return false;
  }

  if (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    Swal.fire("Invalid email", "Please enter a valid email address", "error");
    return false;
  }

  return true;
}

function getFormData() {
  return {
    name: fullName.value.trim(),
    phone: phoneNumber.value.trim(),
    email: emailAddress.value.trim(),
    address: address.value.trim(),
    group: group.value,
    notes: notes.value.trim(),
    favorite: isFavorite.checked,
    emergency: isEmergency.checked,
    photo: currentPhoto,
  };
}

function addContact() {
  if (!isValidForm()) return;

  if (saveContacts([...contacts, getFormData()])) {
    closeModal();
    Swal.fire("Saved", "Contact added successfully", "success");
  }
}

function editContact(index) {
  var contact = contacts[index];
  editIndex = index;

  fullName.value = contact.name;
  phoneNumber.value = contact.phone;
  emailAddress.value = contact.email;
  address.value = contact.address;
  group.value = contact.group;
  notes.value = contact.notes;
  isFavorite.checked = contact.favorite;
  isEmergency.checked = contact.emergency;
  showPhoto(contact.photo || "");

  modalTitle.textContent = "Edit Contact";
  saveContactBtn.classList.add("d-none");
  updateContactBtn.classList.remove("d-none");
  bootstrap.Modal.getOrCreateInstance(contactModal).show();
}

function updateContact() {
  if (editIndex === null || !isValidForm()) return;

  var newContacts = [...contacts];
  newContacts[editIndex] = getFormData();

  if (saveContacts(newContacts)) {
    closeModal();
    Swal.fire("Updated", "Contact updated successfully", "success");
  }
}

function closeModal() {
  bootstrap.Modal.getOrCreateInstance(contactModal).hide();
}

function resetForm() {
  contactForm.reset();
  showPhoto("");
  editIndex = null;
  modalTitle.textContent = "Add New Contact";
  saveContactBtn.classList.remove("d-none");
  updateContactBtn.classList.add("d-none");
}

function showPhoto(photo) {
  currentPhoto = photo;
  photoPreview.innerHTML = photo
    ? `<img src="${escapeHtml(photo)}" alt="" />`
    : `<i class="fas fa-user"></i>`;
}

function choosePhoto() {
  var file = photoInput.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = () => {
    var img = new Image();
    img.onload = () => {
      var size = 200;
      var side = Math.min(img.width, img.height);
      var canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas
        .getContext("2d")
        .drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size,
        );
      showPhoto(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () =>
      Swal.fire("Invalid image", "Please choose another photo", "error");
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function toggleField(index, field) {
  var newContacts = [...contacts];
  newContacts[index] = { ...contacts[index], [field]: !contacts[index][field] };
  saveContacts(newContacts);
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete contact?",
    text: `${contacts[index].name} will be removed`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    confirmButtonText: "Delete",
  }).then((result) => {
    if (result.isConfirmed) {
      saveContacts(contacts.filter((contact, i) => i !== index));
    }
  });
}

function createCard(contact, index) {
  var email = escapeHtml(contact.email);
  var color = colors[index % colors.length];

  return `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar ${color} ${contact.favorite ? "favorite" : ""} ${contact.emergency ? "emergency" : ""}">
            ${getAvatar(contact)}
          </div>
          <div class="contact-info">
            <h4>${escapeHtml(contact.name)}</h4>
          </div>
        </div>

        <div class="contact-details">
          <div class="contact-detail phone">
            <i class="fas fa-phone"></i>
            <span>${escapeHtml(contact.phone)}</span>
          </div>
          ${
            contact.email
              ? `
          <div class="contact-detail email">
            <i class="fas fa-envelope"></i>
            <span>${email}</span>
          </div>`
              : ""
          }
          ${
            contact.address
              ? `
          <div class="contact-detail address">
            <i class="fas fa-map-marker-alt"></i>
            <span>${escapeHtml(contact.address)}</span>
          </div>`
              : ""
          }
          ${contact.notes ? `<small class="text-muted">${escapeHtml(contact.notes)}</small>` : ""}
        </div>

        <div class="contact-tags">
          ${contact.group ? `<span class="tag ${escapeHtml(contact.group)}">${escapeHtml(contact.group)}</span>` : ""}
          ${contact.emergency ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>` : ""}
        </div>

        <div class="contact-actions">
          <a href="tel:${escapeHtml(contact.phone)}" class="contact-action call" title="Call">
            <i class="fas fa-phone"></i>
          </a>
          ${
            contact.email
              ? `
          <a href="mailto:${email}" class="contact-action email" title="Email">
            <i class="fas fa-envelope"></i>
          </a>`
              : ""
          }
          <button class="contact-action favorite ${contact.favorite ? "active" : ""}" title="Favorite" onclick="toggleField(${index}, 'favorite')">
            <i class="${contact.favorite ? "fas" : "far"} fa-star"></i>
          </button>
          <button class="contact-action emergency ${contact.emergency ? "active" : ""}" title="Emergency" onclick="toggleField(${index}, 'emergency')">
            <i class="${contact.emergency ? "fas" : "far"} fa-heart"></i>
          </button>
          <button class="contact-action" title="Edit" onclick="editContact(${index})">
            <i class="fas fa-edit"></i>
          </button>
          <button class="contact-action delete" title="Delete" onclick="deleteContact(${index})">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>`;
}

function displayContacts() {
  var term = searchInput.value.trim().toLowerCase();
  var cards = "";

  contacts.forEach((contact, index) => {
    var text =
      `${contact.name} ${contact.phone} ${contact.email}`.toLowerCase();
    if (text.includes(term)) {
      cards += createCard(contact, index);
    }
  });

  rowData.innerHTML =
    cards ||
    `<div class="col-12">
       <p class="alert alert-danger text-center">No contacts found</p>
     </div>`;
}

function displaySidebar(list, field, buttonClass, emptyText) {
  var cards = "";

  contacts.forEach((contact, index) => {
    if (!contact[field]) return;
    cards += `
      <div class="sidebar-contact-card">
        <div class="sidebar-contact-avatar ${colors[index % colors.length]}">
          ${getAvatar(contact)}
        </div>
        <div class="sidebar-contact-info">
          <h5>${escapeHtml(contact.name)}</h5>
          <p>${escapeHtml(contact.phone)}</p>
        </div>
        <a href="tel:${escapeHtml(contact.phone)}" class="sidebar-call-btn ${buttonClass}" title="Call">
          <i class="fas fa-phone"></i>
        </a>
      </div>`;
  });

  list.innerHTML = cards || `<p class="empty-state">${emptyText}</p>`;
}

function displayAll() {
  totalContacts.textContent = contacts.length;
  contactsCount.textContent = contacts.length;
  favoritesCount.textContent = contacts.filter((c) => c.favorite).length;
  emergencyCount.textContent = contacts.filter((c) => c.emergency).length;

  displayContacts();
  displaySidebar(
    favoritesList,
    "favorite",
    "favorites-call",
    "No favorites yet",
  );
  displaySidebar(
    emergencyList,
    "emergency",
    "emergency-call",
    "No emergency contacts",
  );
}

saveContactBtn.addEventListener("click", addContact);
updateContactBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", displayContacts);
photoInput.addEventListener("change", choosePhoto);
contactModal.addEventListener("hidden.bs.modal", resetForm);
contactForm.addEventListener("submit", (event) => event.preventDefault());

displayAll();
