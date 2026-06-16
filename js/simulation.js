// ADHD RCT Platform - Simulation State Manager & Flow Controller

(function() {
  // Initialize state
  const defaultState = {
    registered: false,
    loggedIn: false,
    consented: false,
    screeningA: 'none', // 'none', 'eligible', 'ineligible'
    screeningB: false, // true if ASRS completed
    asrsScore: 0,
    docsUploaded: false,
    screeningApproved: 'pending', // 'pending', 'approved', 'rejected'
    group: 'unassigned', // 'unassigned', 'experimental', 'control'
    t0Completed: false,
    t1Completed: false,
    t2Completed: false,
    m1VideoWatched: false,
    m1QuizPassed: false,
    m1ChecklistSubmitted: false,
    m1Completed: false
  };

  // Load from localStorage or set defaults
  function getState() {
    const saved = localStorage.getItem('adhd_rct_sim_state');
    if (!saved) {
      localStorage.setItem('adhd_rct_sim_state', JSON.stringify(defaultState));
      return defaultState;
    }
    return JSON.parse(saved);
  }

  // Save state
  function saveState(state) {
    localStorage.setItem('adhd_rct_sim_state', JSON.stringify(state));
  }

  // Update a single state field
  window.updateSimState = function(key, value) {
    const state = getState();
    state[key] = value;
    saveState(state);
    
    // Custom triggers based on state changes
    if (key === 'group') {
      const path = window.location.pathname;
      if (path.includes('dashboard')) {
        if (value === 'experimental') {
          window.location.href = 'dashboard-experimental.html';
        } else if (value === 'control') {
          window.location.href = 'dashboard-control.html';
        }
      }
    }
    
    // Refresh simulation bar display
    renderSimBar();
  };

  // Reset simulation state
  window.resetSimData = function() {
    localStorage.removeItem('adhd_rct_sim_state');
    window.location.href = 'index.html';
  };

  // Helper to determine the current page filename
  function getCurrentPageName() {
    const path = window.location.pathname;
    return path.substring(path.lastIndexOf('/') + 1) || 'index.html';
  }

  // Setup form auto-filling for bypass validation
  function autoFillRequiredFieldsOnPage(form) {
    // Fill text inputs
    form.querySelectorAll('input[type="text"][required], input:not([type])[required]').forEach(input => {
      if (!input.value.trim()) {
        if (input.id.includes('name')) input.value = 'John Doe';
        else if (input.id.includes('clinician')) input.value = 'Dr. A. Smith';
        else input.value = 'ADHD Clinical Test';
        input.classList.remove('invalid');
      }
    });
    
    // Fill emails
    form.querySelectorAll('input[type="email"][required]').forEach(input => {
      if (!input.value.trim()) {
        input.value = 'participant@adhd-study.org';
        input.classList.remove('invalid');
      }
    });
    
    // Fill passwords
    form.querySelectorAll('input[type="password"][required]').forEach(input => {
      if (!input.value.trim()) {
        input.value = 'Password123!';
        input.classList.remove('invalid');
      }
    });
    
    // Fill phones
    form.querySelectorAll('input[type="tel"][required]').forEach(input => {
      if (!input.value.trim()) {
        input.value = '+91 98765 43210';
        input.classList.remove('invalid');
      }
    });
    
    // Fill dates
    form.querySelectorAll('input[type="date"][required]').forEach(input => {
      if (!input.value) {
        input.value = '2025-06-16';
        input.classList.remove('invalid');
      }
    });
    
    // Fill numbers
    form.querySelectorAll('input[type="number"][required]').forEach(input => {
      if (!input.value) {
        if (input.id.includes('age')) input.value = '25';
        else input.value = '1';
        input.classList.remove('invalid');
      }
    });
    
    // Fill selects
    form.querySelectorAll('select[required]').forEach(select => {
      if (!select.value) {
        const validOption = Array.from(select.options).find(opt => opt.value && !opt.disabled);
        if (validOption) {
          select.value = validOption.value;
        }
        select.classList.remove('invalid');
      }
    });
    
    // Tick required checkboxes and consent checks
    form.querySelectorAll('input[type="checkbox"][required], .consent-gate').forEach(chk => {
      chk.checked = true;
    });
    
    // Fill radio button groups
    const radioNames = new Set();
    form.querySelectorAll('input[type="radio"]').forEach(radio => {
      radioNames.add(radio.name);
    });
    
    radioNames.forEach(name => {
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      if (!checked) {
        let optionToClick = form.querySelector(`input[name="${name}"][value="yes"]`);
        if (!optionToClick) optionToClick = form.querySelector(`input[name="${name}"][value="no"]`);
        if (!optionToClick) optionToClick = form.querySelector(`input[name="${name}"][value="0"]`);
        if (!optionToClick) optionToClick = form.querySelector(`input[name="${name}"][value="1"]`);
        if (!optionToClick) optionToClick = form.querySelector(`input[name="${name}"]:not([value="wrong"]):not([value="4"]):not([value="5"]):not([value="6"])`);
        if (!optionToClick) optionToClick = form.querySelector(`input[name="${name}"]`);
        
        if (optionToClick) {
          optionToClick.checked = true;
        }
      }
    });

    // Clear validation error containers
    form.querySelectorAll('.field-error-msg, .alert-danger').forEach(err => {
      err.style.display = 'none';
      err.classList.add('d-none');
    });
  }

  // Intercept submit event in capture phase to pre-fill required fields
  document.addEventListener('submit', function(e) {
    const form = e.target;
    if (form && form.tagName === 'FORM') {
      autoFillRequiredFieldsOnPage(form);
    }
  }, true);

  // Auto-Fill and Proceed to Next Page action
  window.autoFillAndNextStep = function() {
    const currentPage = getCurrentPageName();
    const state = getState();
    
    if (currentPage === 'index.html') {
      window.location.href = 'register.html';
      return;
    }
    
    if (currentPage === 'register.html') {
      updateSimState('registered', true);
      window.location.href = 'login.html';
      return;
    }
    
    if (currentPage === 'login.html') {
      updateSimState('registered', true);
      updateSimState('loggedIn', true);
      window.location.href = 'pis.html';
      return;
    }
    
    if (currentPage === 'pis.html') {
      window.location.href = 'consent.html';
      return;
    }
    
    if (currentPage === 'consent.html') {
      updateSimState('consented', true);
      window.location.href = 'eligibility-a.html';
      return;
    }
    
    if (currentPage === 'eligibility-a.html') {
      updateSimState('screeningA', 'eligible');
      window.location.href = 'eligibility-b.html';
      return;
    }
    
    if (currentPage === 'eligibility-b.html') {
      updateSimState('screeningB', true);
      updateSimState('asrsScore', 42);
      window.location.href = 'upload-docs.html';
      return;
    }
    
    if (currentPage === 'upload-docs.html') {
      updateSimState('docsUploaded', true);
      updateSimState('screeningApproved', 'approved');
      if (state.group === 'unassigned') {
        updateSimState('group', 'experimental');
      }
      window.location.href = 'assessment-t0.html';
      return;
    }
    
    if (currentPage === 'admin-dashboard.html') {
      updateSimState('screeningApproved', 'approved');
      if (state.group === 'unassigned') {
        updateSimState('group', 'experimental');
      }
      window.location.href = 'assessment-t0.html';
      return;
    }
    
    if (currentPage === 'assessment-t0.html') {
      updateSimState('t0Completed', true);
      if (state.group === 'unassigned') {
        updateSimState('group', 'experimental');
      }
      const nextDest = state.group === 'control' ? 'dashboard-control.html' : 'dashboard-experimental.html';
      window.location.href = nextDest;
      return;
    }
    
    if (currentPage === 'dashboard-experimental.html' || currentPage === 'dashboard-control.html') {
      updateSimState('m1VideoWatched', true);
      updateSimState('m1QuizPassed', true);
      updateSimState('m1ChecklistSubmitted', true);
      updateSimState('m1Completed', true);
      window.location.href = 'assessment-t1.html';
      return;
    }
    
    if (currentPage === 'assessment-t1.html') {
      updateSimState('t1Completed', true);
      window.location.href = 'report.html';
      return;
    }
    
    if (currentPage === 'report.html') {
      window.location.href = 'assessment-t2.html';
      return;
    }
    
    if (currentPage === 'assessment-t2.html') {
      updateSimState('t2Completed', true);
      const s = getState();
      s.results_notification_opt_in = true;
      saveState(s);
      window.location.href = 'study-complete.html';
      return;
    }
    
    if (currentPage === 'study-complete.html') {
      resetSimData();
      return;
    }
  };

  // Inject Simulation Bar UI into the DOM
  function renderSimBar() {
    const state = getState();
    const currentPage = getCurrentPageName();
    
    // Check if simulation bar already exists
    let simBar = document.getElementById('rct-simulation-bar');
    if (!simBar) {
      simBar = document.createElement('header');
      simBar.id = 'rct-simulation-bar';
      simBar.className = 'sim-header fixed-top text-white';
      document.body.prepend(simBar);
    }

    const pages = [
      { name: "🏠 Portal Home", url: "index.html" },
      { name: "📝 Register", url: "register.html" },
      { name: "🔑 Log In", url: "login.html" },
      { name: "📖 Information PIS", url: "pis.html" },
      { name: "✒️ Informed Consent", url: "consent.html" },
      { name: "📋 Screening A (In/Ex)", url: "eligibility-a.html" },
      { name: "📊 Screening B (ASRS)", url: "eligibility-b.html" },
      { name: "📁 Upload Documents", url: "upload-docs.html" },
      { name: "🔍 Admin Console", url: "admin-dashboard.html" },
      { name: "🧪 Baseline T0 Survey", url: "assessment-t0.html" },
      { name: "🧬 Exp. Dashboard", url: "dashboard-experimental.html" },
      { name: "⏳ Control Dashboard", url: "dashboard-control.html" },
      { name: "🎯 Post T1 Survey", url: "assessment-t1.html" },
      { name: "📈 T0-T1 Progress Report", url: "report.html" },
      { name: "🔔 Follow-up T2 Survey", url: "assessment-t2.html" },
      { name: "🏁 Study Complete", url: "study-complete.html" }
    ];

    const steps = [
      { id: 'start', label: '1. Home / Register', urls: ['index.html', 'register.html', 'login.html'], active: ['index.html', 'register.html', 'login.html'].includes(currentPage), completed: state.registered },
      { id: 'consent', label: '2. Informed Consent', urls: ['pis.html', 'consent.html'], active: ['pis.html', 'consent.html'].includes(currentPage), completed: state.consented },
      { id: 'screening', label: '3. Eligibility Screening', urls: ['eligibility-a.html', 'eligibility-b.html'], active: ['eligibility-a.html', 'eligibility-b.html'].includes(currentPage), completed: state.screeningB },
      { id: 'verify', label: '4. Diagnosis Verification', urls: ['upload-docs.html', 'admin-dashboard.html'], active: ['upload-docs.html', 'admin-dashboard.html'].includes(currentPage), completed: state.screeningApproved === 'approved' },
      { id: 'baseline', label: '5. Baseline (T0) Survey', urls: ['assessment-t0.html'], active: ['assessment-t0.html'].includes(currentPage), completed: state.t0Completed },
      { id: 'dashboard', label: '6. Active Period', urls: ['dashboard-experimental.html', 'dashboard-control.html'], active: ['dashboard-experimental.html', 'dashboard-control.html'].includes(currentPage), completed: state.m1Completed },
      { id: 't1', label: '7. Week 8 (T1) Survey', urls: ['assessment-t1.html', 'report.html'], active: ['assessment-t1.html', 'report.html'].includes(currentPage), completed: state.t1Completed },
      { id: 't2', label: '8. 3-Month Follow-Up (T2)', urls: ['assessment-t2.html', 'study-complete.html'], active: ['assessment-t2.html', 'study-complete.html'].includes(currentPage), completed: state.t2Completed }
    ];

    let pageOptionsHtml = '';
    pages.forEach(p => {
      const selected = currentPage === p.url ? 'selected' : '';
      pageOptionsHtml += `<option value="${p.url}" ${selected}>${p.name}</option>`;
    });

    let stepsHtml = '<div class="sim-timeline-container">';
    steps.forEach((s, idx) => {
      let statusClass = '';
      if (s.active) statusClass = 'active';
      else if (s.completed) statusClass = 'completed';
      
      stepsHtml += `
        <a href="${s.urls[0]}" class="sim-timeline-node ${statusClass}" data-tooltip="${s.label}">
          ${idx + 1}
        </a>
      `;
      if (idx < steps.length - 1) {
        stepsHtml += `<span class="sim-flow-step-arrow mx-1"><i class="bi bi-chevron-right"></i></span>`;
      }
    });
    stepsHtml += '</div>';

    simBar.innerHTML = `
      <div class="container-fluid d-flex flex-wrap align-items-center justify-content-between">
        <div class="d-flex align-items-center gap-2 py-1">
          <a href="index.html" class="badge text-uppercase font-monospace text-decoration-none" style="background:#553c9a; font-size: 0.72rem; color:#fff;">ADHD RCT Study</a>
          <span class="badge bg-${state.loggedIn ? 'success' : 'secondary'}" style="font-size:0.7rem;">
            ${state.loggedIn ? 'Logged In' : 'Logged Out'}
          </span>
          <span class="badge ${state.group === 'experimental' ? 'bg-info' : state.group === 'control' ? 'bg-warning text-dark' : 'bg-secondary'}" style="font-size:0.7rem;">
            Group: ${state.group.toUpperCase()}
          </span>
        </div>
        
        <div class="sim-flow-steps d-none d-md-flex align-items-center py-1">
          ${stepsHtml}
        </div>
        
        <div class="d-flex align-items-center gap-2 py-1">
          <button onclick="autoFillAndNextStep()" class="btn btn-autofill btn-sm py-1 px-3" style="font-size: 0.75rem; border-radius: 6px;">
            <i class="bi bi-lightning-fill"></i> Auto-Fill & Next
          </button>
          
          <select id="sim-jump" class="form-select form-select-sm bg-dark text-white border-secondary py-0 px-2" style="font-size: 0.75rem; width: 140px; height: 28px;" onchange="window.location.href=this.value">
            ${pageOptionsHtml}
          </select>
          
          <button onclick="resetSimData()" class="btn btn-outline-danger btn-sm py-0 px-2" style="font-size: 0.75rem; height: 28px;">Reset</button>
        </div>
      </div>
    `;
  }

  // Setup form constraints, invalid indicators, password togglers when DOM content is loaded
  document.addEventListener('DOMContentLoaded', () => {
    renderSimBar();
    
    // Setup Password Toggles
    const toggleButtons = document.querySelectorAll('.password-toggle-btn');
    toggleButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        const inputId = btn.getAttribute('data-target');
        const input = document.getElementById(inputId);
        const eyeIcon = btn.querySelector('.bi-eye') || btn.querySelector('.icon-eye');
        const eyeSlashIcon = btn.querySelector('.bi-eye-slash') || btn.querySelector('.icon-eye-off');
        
        if (input.type === 'password') {
          input.type = 'text';
          btn.setAttribute('aria-pressed', 'true');
          btn.setAttribute('aria-label', 'Hide password');
          if (eyeIcon) eyeIcon.classList.add('d-none');
          if (eyeSlashIcon) eyeSlashIcon.classList.remove('d-none');
        } else {
          input.type = 'password';
          btn.setAttribute('aria-pressed', 'false');
          btn.setAttribute('aria-label', 'Show password');
          if (eyeIcon) eyeIcon.classList.remove('d-none');
          if (eyeSlashIcon) eyeSlashIcon.classList.add('d-none');
        }
      });
    });

    // Setup Form Validation Fields (Blur triggers visual validation style)
    const validateFields = document.querySelectorAll('input[required], select[required], textarea[required]');
    validateFields.forEach(field => {
      field.addEventListener('blur', function() {
        field.classList.add('touched');
        const errSpan = document.getElementById(field.id + '-error');
        if (field.validity.valid) {
          field.classList.remove('invalid');
          field.classList.add('valid');
          if (errSpan) errSpan.style.display = 'none';
        } else {
          field.classList.add('invalid');
          field.classList.remove('valid');
          if (errSpan) {
            errSpan.style.display = 'block';
            if (field.validity.valueMissing) {
              errSpan.textContent = 'This field is required.';
            } else if (field.validity.typeMismatch && field.type === 'email') {
              errSpan.textContent = 'Please enter a valid email address.';
            } else if (field.validity.tooShort) {
              errSpan.textContent = `Must be at least ${field.minLength} characters.`;
            }
          }
        }
      });

      field.addEventListener('input', function() {
        if (field.validity.valid) {
          field.classList.remove('invalid');
          const errSpan = document.getElementById(field.id + '-error');
          if (errSpan) errSpan.style.display = 'none';
        }
      });
    });

    // Bypass PIS Scroll Restrictions for walkthrough ease
    const continueBtn = document.getElementById('btn-continue-consent');
    if (continueBtn) {
      continueBtn.removeAttribute('disabled');
      const instr = document.getElementById('scroll-instruction');
      if (instr) {
        instr.className = 'alert alert-success py-2 px-3 mb-4 d-flex align-items-center gap-2';
        instr.innerHTML = '<i class="bi bi-check-circle-fill text-success fs-5"></i><div>Document read confirmed (Auto-Unlocked). You may now continue.</div>';
      }
    }

    // Tick Consent checkboxes for walkthrough ease
    const consentForm = document.getElementById('consent-form');
    if (consentForm) {
      const submitBtn = document.getElementById('btn-submit-consent');
      if (submitBtn) {
        submitBtn.removeAttribute('disabled');
      }
      const alertPane = document.getElementById('consent-alert');
      if (alertPane) {
        alertPane.className = 'alert alert-success py-2 px-3 my-4 d-flex align-items-center gap-2';
        alertPane.innerHTML = '<i class="bi bi-check-circle-fill text-success fs-5"></i><div>Ready to sign. Click below to continue.</div>';
      }
      document.querySelectorAll('.consent-gate').forEach(chk => chk.checked = true);
    }
  });

  // Make State accessible
  window.getSimState = getState;
  window.saveSimState = saveState;

})();
