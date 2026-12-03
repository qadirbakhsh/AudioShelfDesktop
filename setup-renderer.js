'use strict';
const form = document.querySelector('form');
const address = document.querySelector('#address');
const message = document.querySelector('#message');
const connect = document.querySelector('button');

connect.disabled = true;
window.serverSetup.read().then((state) => {
  address.value = state.serverUrl;
  message.textContent = state.message;
  connect.disabled = false;
  address.focus();
}).catch(() => { message.textContent = 'Could not open local server settings.'; });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  connect.disabled = true;
  message.textContent = '';
  try {
    const result = await window.serverSetup.save(address.value);
    if (result.ok) { window.serverSetup.open(); return; }
    message.textContent = result.error;
  } catch { message.textContent = 'Could not save the server settings.'; }
  connect.disabled = false;
  address.focus();
});
