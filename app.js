import {localDate,fmtDate,toast,closeModal} from './js/utils.js';
import {loadState,saveState,downloadBackup} from './js/storage.js';
import {renderPrayers,openPrayerModal,savePrayer,findPrayer,undoPrayer} from './js/prayers.js';
import {renderTasks,updateTaskCheck,addTask,removeTask} from './js/checklist.js';
import {renderGarden} from './js/garden.js';
import {renderBadges} from './js/badges.js';
import {bindReportActions} from './js/reports.js';

// Application state and selected day live here. Feature modules receive these as arguments.
const state = loadState();
let selectedDate = localDate(new Date());
let currentUser = null;
let unsubscribeSync = null;
let cloud = null;

const persist = () => {
  saveState(state);
  if (currentUser && cloud) {
    cloud.write(currentUser.uid,state).catch(err => console.warn('Cloud sync error:', err));
  }
};

function render() {
  document.getElementById('dayPicker').value = selectedDate;
  document.getElementById('dateCaption').textContent = fmtDate(selectedDate);
  renderPrayers(state, selectedDate);
  renderTasks(state, selectedDate, handleTaskChange, handleTaskRemove);
  renderGarden(state, selectedDate);
  renderBadges(state, selectedDate);
}

async function bindAuth() {
  const authBtn = document.getElementById('googleAuthBtn');
  const userLabel = document.getElementById('userLabel');
  if (!authBtn) return;
  if (location.protocol === 'file:') {
    authBtn.disabled = true;
    authBtn.textContent = 'Google sign-in needs hosted app';
    return;
  }

  authBtn.disabled = true;
  authBtn.textContent = 'Loading sign-in…';
  try {
    const {connectCloud}=await import('./js/cloud.js');
    cloud=connectCloud();
  } catch (error) {
    console.warn('Google sign-in could not load. Local journal remains available.',error);
    authBtn.disabled = false;
    authBtn.textContent = 'Retry Google sign-in';
    authBtn.onclick = ()=>location.reload();
    return;
  }
  authBtn.disabled = false;
  authBtn.textContent = 'Sign in with Google';
  authBtn.onclick = () => {
    if (currentUser) {
      cloud.signOut().then(() => toast('Signed out. Local mode active.'))
        .catch(() => toast('Could not sign out.'));
    } else {
      cloud.signIn().catch(err => {
        console.error(err);
        toast('Could not sign in with Google.');
      });
    }
  };

  cloud.onUser(user => {
    currentUser = user;
    if (unsubscribeSync) {
      unsubscribeSync();
      unsubscribeSync = null;
    }

    if (user) {
      authBtn.textContent = 'Sign out';
      if (userLabel) userLabel.textContent = user.displayName || user.email;
      // Listen for real-time updates from other devices
      unsubscribeSync = cloud.watch(user.uid, snapshot => {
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
      }, error=>console.warn('Cloud sync unavailable:',error));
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
  render();
  if (checked) toast('Lovely work! 🌷');
}

function handleTaskRemove(id) {
  if (!confirm('Remove this task from your checklist?')) return;
  removeTask(state, selectedDate, id);
  persist();
  render();
}

function bindPrayerActions() {
  document.getElementById('prayerCards').addEventListener('click', event => {
    const edit = event.target.closest('[data-edit-prayer]');
    if (edit) {
      openPrayerModal(state, selectedDate, edit.dataset.editPrayer);
      return;
    }
    const button = event.target.closest('[data-prayer]');
    if (!button) return;
    const name = button.dataset.prayer;
    if (findPrayer(state, selectedDate, name)) {
      undoPrayer(state, selectedDate, name);
      persist();
      render();
      toast(name + ' marked undone.');
    } else {
      openPrayerModal(state, selectedDate, name);
    }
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
    addTask(state, selectedDate, name, duration);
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
