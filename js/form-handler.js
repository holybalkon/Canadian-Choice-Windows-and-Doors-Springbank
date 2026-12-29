(function () {
  const API_ENDPOINT = '/api/send-quote';
  const SITE_KEY = 'springbank';

  document.addEventListener('DOMContentLoaded', () => {
    const forms = document.querySelectorAll('form');

    forms.forEach((form) => {
      if (form.dataset.formHandler === 'true') return;
      form.dataset.formHandler = 'true';

      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (form.querySelector('.cf-invalid')) return;

        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
        const originalBtnText = submitBtn ? (submitBtn.textContent || submitBtn.value) : '';

        let statusEl = form.querySelector('.cf-status');
        if (!statusEl) {
          statusEl = document.createElement('div');
          statusEl.className = 'cf-status';
          statusEl.style.marginTop = '12px';
          form.appendChild(statusEl);
        }

        const payload = Object.fromEntries(new FormData(form).entries());
        payload.siteKey = SITE_KEY;
        payload.pageUrl = window.location.href;

        if (submitBtn) {
          submitBtn.disabled = true;
          if (submitBtn.tagName === 'BUTTON') submitBtn.textContent = 'Sending...';
          else submitBtn.value = 'Sending...';
        }

        statusEl.textContent = '';
        statusEl.className = 'cf-status';

        try {
          const res = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          const data = await res.json().catch(() => ({}));

          if (!res.ok) throw new Error(data.error || data.message || 'Failed to send request.');

          statusEl.textContent = 'Thank you! Your request has been sent. We will contact you shortly.';
          statusEl.classList.add('cf-status--success');
          form.reset();
          try { sessionStorage.removeItem('cf-draft'); } catch (_) {}
        } catch (err) {
          statusEl.textContent = err.message || 'Something went wrong. Please try again.';
          statusEl.classList.add('cf-status--error');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            if (submitBtn.tagName === 'BUTTON') submitBtn.textContent = originalBtnText;
            else submitBtn.value = originalBtnText;
          }
        }
      });
    });
  });
})();
