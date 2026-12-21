import {localDate,fmtDate,toast,closeModal} from './js/utils.js';
import {loadState,saveState,downloadBackup} from './js/storage.js';
import {renderPrayers,openPrayerModal,savePrayer} from './js/prayers.js';
import {renderTasks,updateTaskCheck,addTask} from './js/checklist.js';
import {renderGarden} from './js/garden.js';
import {bindReportActions} from './js/reports.js';

// Firebase SDK imports (browser CDN modules)
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,doc,setDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyC7GNtJui6hfjeZPfvpw93PMA9iHw3Es30",
  authDomain: "taqi-salah-checklist.firebaseapp.com",
  projectId: "taqi-salah-checklist",
  storageBucket: "taqi-salah-checklist.firebasestorage.app",
  messagingSenderId: "13518801942",
  appId: "1:13518801942:web:335fd3c500e8400d947937"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// Application state and selected day live here. Feature modules receive these as arguments.
const state = loadState();
let selectedDate = localDate(new Date());
let currentUser = null;
let unsubscribeSync = null;

const persist = () => {
  saveState(state);
  if (currentUser) {
    setDoc(doc(db, 'users', currentUser.uid), {
      state: JSON.parse(JSON.stringify(state)),
      updatedAt: Date.now()
    }).catch(err => console.warn('Cloud sync error:', err));
  }
};

function render() {
  document.getElementById('dayPicker').value = selectedDate;
  document.getElementById('dateCaption').textContent = fmtDate(selectedDate);
  renderPrayers(state, selectedDate);
  renderTasks(state, selectedDate, handleTaskChange, handleTaskRemove);
  renderGarden(state, selectedDate);
}

function bindAuth() {
  const authBtn = document.getElementById('googleAuthBtn');
  const userLabel = document.getElementById('userLabel');
  if (!authBtn) return;

  authBtn.onclick = () => {
    if (currentUser) {
      signOut(auth).then(() => toast('Signed out. Local mode active.'));
    } else {
      signInWithPopup(auth, provider).catch(err => {
        console.error(err);
        toast('Could not sign in with Google.');
      });
    }
  };

  onAuthStateChanged(auth, user => {
    currentUser = user;
    if (unsubscribeSync) {
      unsubscribeSync();
      unsubscribeSync = null;
    }

    if (user) {
      authBtn.textContent = 'Sign out';
      if (userLabel) userLabel.textContent = user.displayName || user.email;
      const userDocRef = doc(db, 'users', user.uid);

      // Listen for real-time updates from other devices
      unsubscribeSync = onSnapshot(userDocRef, snapshot => {
        if (snapshot.exists()) {
          const cloudState = snapshot.data().state;
          if (cloudState) {
            Object.keys(state).forEach(key => delete state[key]);
            Object.assign(state, cloudState);
            saveState(state);
            render();
          }
        } else {
          // First time signing in: upload existing local data to cloud
          persist();
        }
      });
      toast('Synced with Google! ☁️');
    } else {
      authBtn.textContent = 'Sign in with Google';
      if (userLabel) userLabel.textContent = '';
    }
  });
}

function handleTaskChange(id, checked) {
  updateTaskCheck(state, selectedDate, id, checked);
  persist();
  renderTasks(state, selectedDate, handleTaskChange, handleTaskRemove);
  renderGarden(state, selectedDate);
  if (checked) toast('Lovely work! 🌷');
}

function handleTaskRemove(id) {
  if (!confirm('Remove this task from your checklist?')) return;
  state.tasks = state.tasks.filter(task => task.id !== id);
  persist();
  render();
}

function bindPrayerActions() {
  document.getElementById('prayerCards').addEventListener('click', event => {
    const button = event.target.closest('[data-prayer]');
    if (button) openPrayerModal(state, selectedDate, button.dataset.prayer);
  });
  document.getElementById('prayerForm').onsubmit = event => {
    event.preventDefault();
    const name = document.getElementById('prayerName').value;
    const time = document.getElementById('prayerTime').value;
    savePrayer(state, selectedDate, name, time);
    persist();
    closeModal('prayerModal');
    render();
    toast(name + ' saved. MashaAllah! 💜');
  };
}

function bindChecklistActions() {
  document.getElementById('addTaskBtn').onclick = () => {
    document.getElementById('taskForm').reset();
    document.getElementById('taskModal').classList.add('open');
  };
  document.getElementById('taskForm').onsubmit = event => {
    event.preventDefault();
    const name = document.getElementById('newTaskName').value.trim();
    const duration = document.getElementById('newTaskDuration').value.trim();
    if (!name) return;
    addTask(state, name, duration);
    persist();
    closeModal('taskModal');
    render();
    toast('Your new task is ready! 🌈');
  };
}

function bindNavigationAndDates() {
  document.getElementById('dayPicker').onchange = event => {
    if (event.target.value) {
      selectedDate = event.target.value;
      render();
    }
  };
  document.getElementById('todayBtn').onclick = () => {
    selectedDate = localDate(new Date());
    render();
  };
  document.getElementById('historyBtn').onclick = () =>
    document.querySelector('.history-section').scrollIntoView({behavior: 'smooth'});
  const backup = () => {
    downloadBackup(state);
    toast('Backup downloaded. Keep it safe! 💜');
  };
  document.getElementById('backupBtn').onclick = backup;
  document.getElementById('backupNavBtn').onclick = backup;
}

function bindModals() {
  document.querySelectorAll('[data-close]').forEach(button =>
    button.onclick = () => closeModal(button.dataset.close)
  );
  document.querySelectorAll('.modal-backdrop').forEach(modal =>
    modal.addEventListener('click', event => {
      if (event.target === modal) closeModal(modal.id);
    })
  );
}

function startApp() {
  bindAuth();
  bindPrayerActions();
  bindChecklistActions();
  bindNavigationAndDates();
  bindModals();
  bindReportActions(state);
  render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () =>
      navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup unavailable:', error))
    );
  }
}

startApp();
