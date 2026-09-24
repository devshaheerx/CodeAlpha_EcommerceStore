/* Login and register pages share this script. */
(() => {
  const form = document.getElementById('auth-form');
  const errorBox = document.getElementById('form-error');
  const mode = form.dataset.mode; // "login" or "register"

  const next = safeNext(new URLSearchParams(location.search).get('next'));

  // Keep the "next" destination when moving between login and register
  const swap = document.getElementById('swap-link');
  if (next !== '/') swap.href += '?next=' + encodeURIComponent(next);

  if (auth.token) {
    location.replace(next);
    return;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const data = Object.fromEntries(new FormData(form).entries());
    if (mode === 'register' && !data.name.trim()) return showError('Enter your full name.');
    if (!data.email.trim()) return showError('Enter your email address.');
    if (!data.password) return showError('Enter your password.');
    if (mode === 'register' && data.password.length < 6) return showError('Password must be at least 6 characters.');

    const btn = form.querySelector('button[type="submit"]');
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = mode === 'login' ? 'Logging in…' : 'Creating account…';

    try {
      const body = mode === 'login' ? { email: data.email, password: data.password } : data;
      const result = await api('/auth/' + mode, { method: 'POST', body });
      auth.save(result);
      location.href = next;
    } catch (err) {
      showError(err.message);
      btn.disabled = false;
      btn.textContent = label;
    }
  });
})();
