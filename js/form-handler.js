(function () {
  'use strict';

  var API_ENDPOINT = '/api/send-quote';
  var SITE_KEY = 'springbank';

  var SUCCESS_TEXT = 'Thank you! Your request has been sent. We will contact you shortly.';
  var ERROR_TEXT = 'Something went wrong. Please try again or call us.';

  function getStatus(form) {
    var el = form.querySelector('.cf-status');
    if (!el) {
      el = document.createElement('p');
      el.className = 'cf-status';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      var actions = form.querySelector('.cf-actions');
      form.insertBefore(el, actions || null);
    }
    return el;
  }

  function setStatus(form, text, type) {
    var el = getStatus(form);
    el.textContent = text;
    el.className = 'cf-status' + (type ? ' cf-status--' + type : '');
  }

  function clearDraft() {
    try { sessionStorage.removeItem('cf-draft'); } catch (e) { /* ignore */ }
  }

  function clearOtherForms(current) {
    document.querySelectorAll('form').forEach(function (f) {
      if (f !== current) f.reset();
    });
  }

  async function send(form) {
    var button = form.querySelector('button[type="submit"]');
    var originalLabel = button ? button.textContent : '';
    var payload = Object.fromEntries(new FormData(form));
    payload.siteKey = SITE_KEY;
    payload.pageUrl = window.location.href;

    if (button) {
      button.disabled = true;
      button.textContent = 'Sending...';
    }
    form.setAttribute('aria-busy', 'true');
    setStatus(form, '', '');

    try {
      var response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      var data = null;
      try { data = await response.json(); } catch (e) { /* non-JSON body */ }
      if (!response.ok || (data && data.success === false)) {
        throw new Error((data && (data.error || data.message)) || ERROR_TEXT);
      }
      form.reset();
      clearDraft();
      clearOtherForms(form);
      setStatus(form, SUCCESS_TEXT, 'success');
    } catch (err) {
      var text = err && err.message && err.message !== 'Failed to fetch' ? err.message : ERROR_TEXT;
      setStatus(form, text, 'error');
    } finally {
      form.removeAttribute('aria-busy');
      if (button) {
        button.disabled = false;
        button.textContent = originalLabel;
      }
    }
  }

  function init(form) {
    if (form.dataset.formHandler === '1') return;
    form.dataset.formHandler = '1';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // Existing validation (js/contact-form.js) runs first and marks bad fields.
      if (form.querySelector('.cf-invalid')) return;
      if (!form.checkValidity()) {
        setStatus(form, 'Please fill in all required fields correctly.', 'error');
        return;
      }
      var button = form.querySelector('button[type="submit"]');
      if (button && button.disabled) return;
      send(form);
    });
  }

  function initAll() {
    document.querySelectorAll('form').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
