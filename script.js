document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('open');
    });
  }

  const istClockEl = document.getElementById('istClock');
  const localClockEl = document.getElementById('localClock');
  const statusBadgeEl = document.getElementById('clinicStatusBadge');
  function updateClocks() {
    const now = new Date();
    if (istClockEl) istClockEl.textContent = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true
    }) + ' IST';
    if (localClockEl) localClockEl.textContent = now.toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', hour12: true
    });
    if (statusBadgeEl) {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(now);
      const hour = Number(parts.find(part => part.type === 'hour').value);
      statusBadgeEl.textContent = hour >= 10 && hour < 18
        ? 'Within Consultation Hours (10:00 AM – 6:00 PM IST)'
        : 'Outside 10:00 AM – 6:00 PM IST — You may prepare a request for a later slot';
    }
  }
  updateClocks();
  window.setInterval(updateClocks, 30000);

  // Derive today's date in India time, not UTC or the visitor's local time.
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const part = type => parts.find(item => item.type === type).value;
    dateInput.min = `${part('year')}-${part('month')}-${part('day')}`;
  }

  const emergencyRadios = document.querySelectorAll('input[name="emergencyCheck"]');
  const emergencyBlockPanel = document.getElementById('emergencyBlockPanel');
  const consultationForm = document.getElementById('consultationForm');
  const confirmationPanel = document.getElementById('confirmationPanel');
  const formError = document.getElementById('formError');
  const refIdDisplay = document.getElementById('refIdDisplay');
  const summaryPreview = document.getElementById('summaryPreview');
  const directMailtoLink = document.getElementById('directMailtoLink');
  const copySummaryBtn = document.getElementById('copySummaryBtn');

  function updateEmergencyGate() {
    const selected = document.querySelector('input[name="emergencyCheck"]:checked');
    const isEmergency = selected?.value === 'yes';
    const isNonEmergency = selected?.value === 'no';
    if (emergencyBlockPanel) emergencyBlockPanel.classList.toggle('hidden', !isEmergency);
    if (consultationForm) consultationForm.classList.toggle('hidden', !isNonEmergency);
    if (confirmationPanel) confirmationPanel.classList.add('hidden');
  }
  emergencyRadios.forEach(radio => radio.addEventListener('change', updateEmergencyGate));
  updateEmergencyGate();

  if (consultationForm) {
    consultationForm.addEventListener('submit', event => {
      event.preventDefault();
      if (formError) formError.classList.add('hidden');

      const selected = document.querySelector('input[name="emergencyCheck"]:checked');
      if (!selected) {
        if (formError) {
          formError.textContent = 'Please answer the emergency screening question before continuing.';
          formError.classList.remove('hidden');
        }
        return;
      }
      if (selected.value === 'yes') {
        updateEmergencyGate();
        return;
      }
      if (!consultationForm.reportValidity()) return;

      // Only scheduling/contact details are included. No health details are collected here.
      const value = id => document.getElementById(id).value.trim();
      const refId = 'SHC-DRAFT-' + new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
      const lines = [
        'Sukhmani Homeo Clinic — Appointment Request Draft',
        `Draft reference (generated on your device; not a clinic booking number): ${refId}`,
        `Consultation type: ${value('consultType')}`,
        `Preferred mode: ${value('consultMode')}`,
        `Patient name: ${value('fullName')}`,
        `Email: ${value('patientEmail')}`,
        `Phone: ${value('patientPhone')}`,
        `City, country and time zone: ${value('locationTz')}`,
        `Preferred date: ${value('preferredDate')}`,
        `Preferred time: ${value('preferredSlot')}`,
        '',
        'I confirm this is a non-emergency appointment request.',
        'I understand this email must be sent by me and the appointment is not confirmed until the clinic replies.',
        'No medical history or symptom details are included in this request.'
      ];
      const body = lines.join('\n');
      const subject = `Appointment request — ${refId}`;
      const mailto = `mailto:drmanjeetkaurmhp@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      refIdDisplay.textContent = refId;
      summaryPreview.textContent = body;
      directMailtoLink.href = mailto;
      confirmationPanel.classList.remove('hidden');
      confirmationPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // User must explicitly open/send the draft using the link; no automatic navigation.
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summaryPreview.textContent);
        copySummaryBtn.textContent = 'Copied to Clipboard!';
      } catch {
        copySummaryBtn.textContent = 'Copy unavailable — select the text above';
      }
      window.setTimeout(() => { copySummaryBtn.textContent = 'Copy Request Summary'; }, 3000);
    });
  }
});
