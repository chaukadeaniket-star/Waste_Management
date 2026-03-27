const yearEl = document.getElementById('year');
const logoutBtn = document.getElementById('logoutBtn');
const userNameEl = document.getElementById('userName');

const getCurrentPage = () => {
  const path = window.location.pathname;
  const page = path.substring(path.lastIndexOf('/') + 1);
  return page || 'index.html';
};

const CURRENT_PAGE = getCurrentPage();
const AUTH_PAGES = ['Dashboard.html', 'Waste_Pickup.html', 'Complaints.html'];
const isAuthPage = AUTH_PAGES.includes(CURRENT_PAGE);
const isIndexPage = CURRENT_PAGE === '' || CURRENT_PAGE === 'index.html';

const STORAGE_KEY = 'smwm_user';
const PICKUPS_KEY = 'smwm_pickups';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeStoredUser = (user) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
};

const clearStoredUser = () => {
  localStorage.removeItem(STORAGE_KEY);
};

const readStoredPickups = () => {
  try {
    const raw = localStorage.getItem(PICKUPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeStoredPickups = (pickups) => {
  localStorage.setItem(PICKUPS_KEY, JSON.stringify(pickups));
};

const addPickup = (pickup) => {
  const pickups = readStoredPickups();
  pickups.unshift(pickup);
  writeStoredPickups(pickups);
};

const generateRandomLocation = () => {
  // Generates a pseudo-random location near the default center (Nairobi)
  const latOffset = (Math.random() - 0.5) * 0.15;
  const lngOffset = (Math.random() - 0.5) * 0.15;
  return {
    lat: DEFAULT_CENTER.lat + latOffset,
    lng: DEFAULT_CENTER.lng + lngOffset,
  };
};

const getPickupStatus = ({ createdAt }) => {
  const minutes = Math.floor((Date.now() - createdAt) / 60000);
  if (minutes < 1) return 'Scheduled';
  if (minutes < 3) return 'In progress';
  return 'Completed';
};

const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'In progress':
      return 'status-badge--in-progress';
    case 'Completed':
      return 'status-badge--completed';
    default:
      return 'status-badge--scheduled';
  }
};

const isLoggedIn = () => {
  const user = readStoredUser();
  return Boolean(user?.signedIn);
};

let mapCenter = null;
let mapIframe = null;
let openMapsLink = null;

const DEFAULT_CENTER = { lat: 1.2921, lng: 36.8219 }; // Nairobi as default

const getMapsEmbedUrl = ({ lat, lng, zoom = 14 }) =>
  `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;

const getMapsUrl = ({ lat, lng }) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

const updateMapLocation = (location) => {
  if (!mapIframe || !openMapsLink) return;
  const lat = Number(location.lat);
  const lng = Number(location.lng);
  mapCenter = { lat, lng };
  mapIframe.src = getMapsEmbedUrl({ lat, lng });
  openMapsLink.href = getMapsUrl({ lat, lng });
};

const initMap = () => {
  if (mapIframe) return;
  mapIframe = document.getElementById('googleMapEmbed');
  openMapsLink = document.getElementById('openInMaps');
  updateMapLocation(DEFAULT_CENTER);
};

const renderMapMarkers = () => {
  const pickups = readStoredPickups();
  const location = pickups.length ? pickups[0].location : DEFAULT_CENTER;
  updateMapLocation(location);
};

const renderStatusPage = () => {
  const list = document.getElementById('statusList');
  if (!list) return;

  const pickups = readStoredPickups();
  if (!pickups.length) {
    list.innerHTML = '<p class="text-center">No pickup requests yet. Submit a request from the Waste Pickup page to see status updates.</p>';
    return;
  }

  list.innerHTML = pickups
    .map((pickup) => {
      const status = getPickupStatus(pickup);
      const badgeClass = getStatusBadgeClass(status);
      const location = pickup.location || DEFAULT_CENTER;
      return `
        <div class="status-card">
          <h4>${pickup.type} pickup</h4>
          <div class="status-meta">
            <span>Pickup date: <strong>${new Date(pickup.date).toLocaleDateString()}</strong></span>
            <span class="status-badge ${badgeClass}">${status}</span>
          </div>
          <p>${pickup.notes || 'No additional notes provided.'}</p>
          <button
            type="button"
            class="btn btn-secondary"
            data-lat="${location.lat}"
            data-lng="${location.lng}"
          >
            Track on map
          </button>
        </div>
      `;
    })
    .join('');

  renderMapMarkers();
};

const switchTo = (pageId) => {
  const tabs = document.querySelectorAll('.tab[data-tab]');
  const pages = document.querySelectorAll('.page');
  const pagesContainer = document.querySelector('.pages');
  const pagesArr = Array.from(pages);

  tabs.forEach((tab) => {
    const isActive = tab.dataset.tab === pageId;
    tab.classList.toggle('active', isActive);
  });

  pages.forEach((page) => {
    const isActive = page.id === pageId;
    page.classList.toggle('page--active', isActive);
  });

  if (pagesContainer) {
    const targetIndex = pagesArr.findIndex((p) => p.id === pageId);
    if (targetIndex >= 0) {
      pagesContainer.style.transform = `translateX(-${targetIndex * 100}%)`;
    }
  }

  if (pageId === 'dashboard' || pageId === 'status') {
    // Keep the map up to date when the dashboard/status pages are shown.
    renderMapMarkers();
  }

  if (pageId === 'status') {
    renderStatusPage();
  }
};

const setAuthState = (signedIn) => {
  const appNav = document.querySelector('.app-nav');
  if (appNav) appNav.classList.toggle('hidden', !signedIn);
  if (logoutBtn) logoutBtn.classList.toggle('hidden', !signedIn);

  const storedUser = readStoredUser();
  if (signedIn && storedUser?.name && userNameEl) {
    userNameEl.textContent = storedUser.name;
  } else if (userNameEl) {
    userNameEl.textContent = 'John Doe';
  }
};

const highlightActiveTab = () => {
  const tabs = document.querySelectorAll('.app-nav .tab');
  if (!tabs.length) return;

  const current = CURRENT_PAGE.toLowerCase();
  tabs.forEach((tab) => {
    const href = tab.getAttribute('href');
    if (!href) return;
    const tabPage = href.split('/').pop().toLowerCase();
    tab.classList.toggle('active', tabPage === current);
  });
};

const onNavClick = (event) => {
  const target = event.target.closest('button[data-tab]');
  if (!target) return;
  const pageId = target.dataset.tab;
  switchTo(pageId);
};

const onActionClick = (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;

  switch (action) {
    case 'sign-in':
      switchTo('signin');
      break;
    case 'sign-up':
      switchTo('signup');
      break;
    case 'forgot-password':
      switchTo('forgot-password');
      break;
    default:
      break;
  }
};

const onStatusListClick = (event) => {
  const button = event.target.closest('button[data-lat][data-lng]');
  if (!button) return;

  const lat = parseFloat(button.dataset.lat);
  const lng = parseFloat(button.dataset.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    updateMapLocation({ lat, lng });
  }
};

const onFormSubmit = (event) => {
  event.preventDefault();
  const form = event.target;
  const submitButton = form.querySelector('button[type="submit"]');

  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';

  window.setTimeout(() => {
    submitButton.disabled = false;
    submitButton.textContent = submitButton.dataset.original || submitButton.textContent;

    if (form.id === 'signInForm' || form.id === 'signUpForm') {
      const nameInput = form.querySelector('input[type="text"]');
      const emailInput = form.querySelector('input[type="email"]');

      const storedUser = {
        signedIn: true,
        name: nameInput?.value || emailInput?.value || 'User',
      };

      writeStoredUser(storedUser);
      setAuthState(true);
      window.alert('Welcome! You are now signed in.');
      form.reset();
    } else if (form.id === 'forgotPasswordForm') {
      window.alert('A password reset link has been sent to your email address (simulated).');
      switchTo('signin');
      form.reset();
    } else if (form.id === 'pickupForm') {
      const type = form.querySelector('select')?.value || 'Unknown';
      const date = form.querySelector('input[type="date"]')?.value || '';
      const notes = form.querySelector('textarea')?.value || '';

      addPickup({
        id: `pickup_${Date.now()}`,
        type,
        date,
        notes,
        createdAt: Date.now(),
        location: generateRandomLocation(),
      });

      window.alert('Your pickup request is saved! You can check status on the Track Status page.');
      form.reset();
      window.location.href = 'Dashboard.html#status';
    } else if (form.id === 'complaintForm') {
      window.alert('Thank you! Your complaint has been submitted.');
      form.reset();
      window.location.href = 'Dashboard.html';
    } else {
      window.alert('Thank you! Your request has been received.');
      form.reset();
    }
  }, 750);
};

const init = () => {
  yearEl.textContent = new Date().getFullYear();

  if (isAuthPage && !isLoggedIn()) {
    window.location.href = 'index.html';
    return;
  }

  if (isIndexPage && isLoggedIn()) {
    window.location.href = 'Dashboard.html';
    return;
  }

  const headerEl = document.querySelector('header');
  if (headerEl) headerEl.addEventListener('click', onNavClick);
  document.body.addEventListener('click', onActionClick);

  document.querySelectorAll('.card button').forEach((button) => {
    button.addEventListener('click', (event) => {
      const targetTab = event.currentTarget.dataset.tab;
      if (targetTab) switchTo(targetTab);
    });
  });

  const pickupForm = document.getElementById('pickupForm');
  if (pickupForm) pickupForm.addEventListener('submit', onFormSubmit);

  const complaintForm = document.getElementById('complaintForm');
  if (complaintForm) complaintForm.addEventListener('submit', onFormSubmit);

  const signInForm = document.getElementById('signInForm');
  if (signInForm) signInForm.addEventListener('submit', onFormSubmit);

  const signUpForm = document.getElementById('signUpForm');
  if (signUpForm) signUpForm.addEventListener('submit', onFormSubmit);

  const forgotPasswordForm = document.getElementById('forgotPasswordForm');
  if (forgotPasswordForm) forgotPasswordForm.addEventListener('submit', onFormSubmit);

  const statusList = document.getElementById('statusList');
  if (statusList) statusList.addEventListener('click', onStatusListClick);

  document.querySelectorAll('button[type="submit"]').forEach((btn) => {
    btn.dataset.original = btn.textContent;
  });

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearStoredUser();
      setAuthState(false);
      window.location.href = 'index.html';
    });
  }

  initMap();
  setAuthState(isLoggedIn());
  highlightActiveTab();
  renderStatusPage();
  renderMapMarkers();
};

init();
