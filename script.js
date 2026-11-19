document.addEventListener('DOMContentLoaded', () => {
  // Set footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('open');
    });
  }

  // Live IST & Local Clock Helper (10:00 AM - 6:00 PM IST, All 7 Days)
  const istClockEl = document.getElementById('istClock');
  const localClockEl = document.getElementById('localClock');
  const statusBadgeEl = document.getElementById('clinicStatusBadge');

  function updateClocks() {
    const now = new Date();
    if (istClockEl) {
      istClockEl.textContent = now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }) + ' IST';
    }
    if (localClockEl) {
      localClockEl.textContent = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }
    if (statusBadgeEl) {
      const istHour = Number(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          hour12: false
        }).format(now)
      );
      if (istHour >= 10 && istHour < 18) {
        statusBadgeEl.textContent = 'Within Consultation Hours (10:00 AM – 6:00 PM IST)';
      } else {
        statusBadgeEl.textContent = 'Outside 10:00 AM – 6:00 PM IST — Submit anytime for next slot';
      }
    }
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  // Set minimum booking date to today
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const todayIso = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', todayIso);
  }

  // Emergency Screening Gate
  const emergencyRadios = document.querySelectorAll('input[name="emergencyCheck"]');
  const emergencyBlockPanel = document.getElementById('emergencyBlockPanel');
  const consultationForm = document.getElementById('consultationForm');
  const confirmationPanel = document.getElementById('confirmationPanel');

  emergencyRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'yes') {
        emergencyBlockPanel.classList.remove('hidden');
        consultationForm.classList.add('hidden');
        confirmationPanel.classList.add('hidden');
      } else {
        emergencyBlockPanel.classList.add('hidden');
        consultationForm.classList.remove('hidden');
      }
    });
  });

  // Booking Form Submission -> Email Inbox (drmanjeetkaurmhp@gmail.com)
  const formError = document.getElementById('formError');
  const refIdDisplay = document.getElementById('refIdDisplay');
  const summaryPreview = document.getElementById('summaryPreview');
  const directMailtoLink = document.getElementById('directMailtoLink');
  const copySummaryBtn = document.getElementById('copySummaryBtn');

  if (consultationForm) {
    consultationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.classList.add('hidden');

      const isEmergency = document.querySelector('input[name="emergencyCheck"]:checked')?.value === 'yes';
      if (isEmergency) {
        emergencyBlockPanel.classList.remove('hidden');
        consultationForm.classList.add('hidden');
        return;
      }

      if (!consultationForm.checkValidity()) {
        formError.textContent = 'Please complete all required fields and accept the Non-Emergency & Teleconsultation Disclaimer.';
        formError.classList.remove('hidden');
        consultationForm.reportValidity();
        return;
      }

      const refId = 'SHC-' + Date.now().toString().slice(-6);
      const data = {
        consultType: document.getElementById('consultType').value,
        consultMode: document.getElementById('consultMode').value,
        fullName: document.getElementById('fullName').value.trim(),
        ageGender: document.getElementById('ageGender').value.trim(),
        patientEmail: document.getElementById('patientEmail').value.trim(),
        patientPhone: document.getElementById('patientPhone').value.trim(),
        locationTz: document.getElementById('locationTz').value.trim(),
        preferredDate: document.getElementById('preferredDate').value,
        preferredSlot: document.getElementById('preferredSlot').value,
        chiefComplaint: document.getElementById('chiefComplaint').value.trim(),
        medicalHistory: document.getElementById('medicalHistory').value.trim() || 'None specified'
      };

      const subject = `[${refId}] ${data.consultType} - ${data.fullName}`;
      const bodyLines = [
        `Sukhmani Homeo Clinic — Online Consultation Request (${refId})`,
        `------------------------------------------------------------`,
        `Consultation Type: ${data.consultType}`,
        `Preferred Mode: ${data.consultMode}`,
        `Patient Name: ${data.fullName}`,
        `Age & Gender: ${data.ageGender}`,
        `Phone: ${data.patientPhone}`,
        `Email: ${data.patientEmail}`,
        `Location & Time Zone: ${data.locationTz}`,
        `Preferred Date: ${data.preferredDate}`,
        `Preferred IST Slot: ${data.preferredSlot}`,
        ``,
        `Chief Non-Emergency Concern & Duration:`,
        `${data.chiefComplaint}`,
        ``,
        `Medical History / Medications / Prior Reference:`,
        `${data.medicalHistory}`,
        ``,
        `Confirmation: Patient confirmed this is NOT a medical emergency and accepted the Teleconsultation Disclaimer.`
      ];
      const formattedBody = bodyLines.join('\n');
      const mailtoHref = `mailto:drmanjeetkaurmhp@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedBody)}`;

      refIdDisplay.textContent = refId;
      summaryPreview.textContent = formattedBody;
      directMailtoLink.setAttribute('href', mailtoHref);
      confirmationPanel.classList.remove('hidden');
      confirmationPanel.scrollIntoView({ behavior: 'smooth' });

      window.location.href = mailtoHref;
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(summaryPreview.textContent).then(() => {
        copySummaryBtn.textContent = 'Copied to Clipboard!';
        setTimeout(() => {
          copySummaryBtn.textContent = 'Copy Request Summary';
        }, 2500);
      });
    });
  }
});
