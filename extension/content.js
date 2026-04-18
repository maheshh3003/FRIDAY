async function summonFRIDAY() {
  console.log("⚡ FRIDAY Extension Activated");

  // Remove any previous overlay
  document.getElementById('friday-overlay')?.remove();

  // Step 1: Fetch profiles from the vault
  const profiles = await new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "FRIDAY_GET_PROFILES" }, (res) => {
      if (res?.success && res.data?.profiles) {
        resolve(res.data.profiles);
      } else {
        resolve([]);
      }
    });
  });

  if (profiles.length === 0) {
    alert("FRIDAY: No profiles found. Please add profiles in the Vault first.");
    return;
  }

  // Step 2: Show profile picker overlay
  showProfilePicker(profiles);
}


function showProfilePicker(profiles) {
  const overlay = document.createElement('div');
  overlay.id = 'friday-overlay';
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 999999;
    background: rgba(10, 5, 16, 0.85);
    backdrop-filter: blur(12px);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    animation: fridayFadeIn 0.3s ease;
  `;

  const card = document.createElement('div');
  card.style.cssText = `
    background: linear-gradient(135deg, rgba(88, 28, 135, 0.15), rgba(219, 39, 119, 0.08));
    border: 1px solid rgba(168, 85, 247, 0.25);
    border-radius: 20px;
    padding: 32px;
    min-width: 340px;
    max-width: 420px;
    box-shadow: 0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(168, 85, 247, 0.1);
  `;

  // Header
  const header = document.createElement('div');
  header.innerHTML = `
    <div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;">
      <div style="width:32px; height:32px; border-radius:10px; background:linear-gradient(135deg, rgba(168,85,247,0.3), rgba(244,114,182,0.3)); border:1px solid rgba(244,114,182,0.3); display:flex; align-items:center; justify-content:center;">
        <div style="width:12px; height:12px; border-radius:50%; background:rgba(244,114,182,0.8); box-shadow:0 0 10px rgba(244,114,182,0.8);"></div>
      </div>
      <span style="font-size:18px; font-weight:300; letter-spacing:3px; color:rgba(255,255,255,0.9); text-transform:uppercase;">
        FRI<span style="font-weight:500; color:rgb(249,168,212);">DAY</span>
      </span>
    </div>
    <p style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:rgba(216,180,254,0.5); margin:0 0 24px 0;">Select identity profile to auto-fill</p>
  `;
  card.appendChild(header);

  // Profile buttons
  profiles.forEach(profile => {
    const btn = document.createElement('button');
    const profileName = profile.profile_id || profile.name || 'Unknown';
    const profileEmail = profile.email || '';
    
    btn.style.cssText = `
      width: 100%;
      padding: 14px 18px;
      margin-bottom: 10px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(168, 85, 247, 0.2);
      border-radius: 14px;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      gap: 14px;
    `;
    
    btn.innerHTML = `
      <div style="width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg, rgba(168,85,247,0.2), rgba(244,114,182,0.15)); border:1px solid rgba(255,255,255,0.1); display:flex; align-items:center; justify-content:center; font-size:16px; color:rgba(244,114,182,0.8); flex-shrink:0;">
        ${profileName.charAt(0).toUpperCase()}
      </div>
      <div style="flex:1; min-width:0;">
        <div style="font-size:14px; font-weight:400; color:rgba(255,255,255,0.85);">${profileName}</div>
        <div style="font-size:11px; color:rgba(216,180,254,0.4); margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${profileEmail}</div>
      </div>
      <div style="font-size:10px; letter-spacing:1px; text-transform:uppercase; color:rgba(244,114,182,0.5); padding:4px 10px; border:1px solid rgba(244,114,182,0.2); border-radius:6px;">Fill</div>
    `;

    btn.addEventListener('mouseenter', function() {
      this.style.background = 'rgba(168, 85, 247, 0.1)';
      this.style.borderColor = 'rgba(244, 114, 182, 0.4)';
      this.style.boxShadow = '0 0 20px rgba(244, 114, 182, 0.1)';
    });
    btn.addEventListener('mouseleave', function() {
      this.style.background = 'rgba(255,255,255,0.03)';
      this.style.borderColor = 'rgba(168, 85, 247, 0.2)';
      this.style.boxShadow = 'none';
    });

    const selectedProfile = profile.profile_id || profileName;
    btn.addEventListener('click', function() {
      overlay.remove();
      runAutoFill(selectedProfile);
    });

    card.appendChild(btn);
  });

  // Cancel button
  const cancel = document.createElement('button');
  cancel.textContent = 'Cancel';
  cancel.style.cssText = `
    width: 100%;
    padding: 10px;
    margin-top: 6px;
    background: transparent;
    border: 1px dashed rgba(168, 85, 247, 0.15);
    border-radius: 10px;
    cursor: pointer;
    color: rgba(216, 180, 254, 0.3);
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
    transition: all 0.2s;
  `;
  cancel.addEventListener('mouseenter', function() { this.style.color = 'rgba(244,114,182,0.6)'; });
  cancel.addEventListener('mouseleave', function() { this.style.color = 'rgba(216,180,254,0.3)'; });
  cancel.addEventListener('click', function() { overlay.remove(); });
  card.appendChild(cancel);

  overlay.appendChild(card);

  // Add fade-in animation
  const style = document.createElement('style');
  style.textContent = `@keyframes fridayFadeIn { from { opacity: 0; } to { opacity: 1; } }`;
  overlay.appendChild(style);

  document.body.appendChild(overlay);
}


async function runAutoFill(profileId) {
  console.log(`⚡ FRIDAY: Filling with profile "${profileId}"`);

  // Scroll to load all fields
  await forceRenderAll();

  const dataFields = collectFields();
  console.log("FRIDAY Detected Fields:", dataFields.map(f => f.context));

  if (dataFields.length === 0) {
    alert("FRIDAY: No fillable inputs detected.");
    return;
  }

  document.body.style.boxShadow = "inset 0 0 50px rgba(244,114,182,0.8)";
  document.body.style.transition = "box-shadow 0.3s ease-in-out";

  const savedElements = {};
  dataFields.forEach(f => { savedElements[f.id] = document.getElementById(f.id); });

  chrome.runtime.sendMessage(
    { type: "FRIDAY_AUTOFILL", fields: dataFields, profile_id: profileId },
    async (response) => {
      if (!response || !response.success) {
        alert("FRIDAY Error: " + (response?.error || "Could not reach backend."));
        document.body.style.boxShadow = "none";
        return;
      }

      const data = response.data;

      if (data.status === "success" && data.answers) {
        for (const ans of data.answers) {
          if (!ans.value) continue;
          let el = savedElements[ans.id] || document.getElementById(ans.id);
          if (!el) {
            await scrollToFindElement(ans.id);
            el = document.getElementById(ans.id);
          }
          if (el) {
            el.scrollIntoView({ block: 'center', behavior: 'instant' });
            await delay(100);
            doFill(el, ans.value);
            await delay(100);
          }
        }
        document.body.style.boxShadow = "inset 0 0 50px rgba(16,185,129,0.8)";
        setTimeout(() => { document.body.style.boxShadow = "none"; }, 2000);
      } else if (data.detail) {
        alert("FRIDAY Error: " + data.detail);
        document.body.style.boxShadow = "none";
      }
    }
  );
}


function collectFields() {
  const dataFields = [];
  const seen = new Set();
  const allInputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea');
  allInputs.forEach((input, index) => {
    if (!input.id) input.id = `fri_${index}`;
    const label = findLabel(input);
    if (label && !seen.has(label)) {
      seen.add(label);
      dataFields.push({ id: input.id, context: label });
    }
  });
  return dataFields;
}


function findLabel(input) {
  let label = input.getAttribute('aria-label');
  if (label && label !== 'Your answer') return label.trim();
  const questionBlock = input.closest('[data-params]') || input.closest('.Qr7Oae');
  if (questionBlock) {
    const titleEl = questionBlock.querySelector('[role="heading"], .M7eMe');
    if (titleEl) { let t = titleEl.innerText.replace(/\n/g, ' ').replace(/\*/g, '').trim(); if (t) return t; }
  }
  if (input.placeholder && input.placeholder !== 'Your answer') return input.placeholder.trim();
  let el = input.parentElement;
  for (let i = 0; i < 8 && el; i++) {
    const headings = el.querySelectorAll('[role="heading"], h1, h2, h3, h4, label');
    for (const h of headings) { const t = h.innerText?.trim(); if (t && t.length > 1 && t.length < 100 && t !== 'Your answer') return t; }
    el = el.parentElement;
  }
  return null;
}


function doFill(el, value) {
  el.focus();
  el.click();
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
              || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
  if (setter) { setter.call(el, value); } else { el.value = value; }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new KeyboardEvent("keydown", { key: 'a', bubbles: true }));
  el.dispatchEvent(new KeyboardEvent("keyup", { key: 'a', bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
}


async function forceRenderAll() {
  const body = document.documentElement;
  const totalHeight = body.scrollHeight;
  let current = 0;
  while (current < totalHeight) {
    current += 400;
    window.scrollTo(0, current);
    await delay(150);
  }
  await delay(500);
  window.scrollTo(0, 0);
  await delay(500);
}

async function scrollToFindElement(id) {
  const totalHeight = document.documentElement.scrollHeight;
  let current = 0;
  while (current < totalHeight) {
    current += 300;
    window.scrollTo(0, current);
    await delay(100);
    if (document.getElementById(id)) return;
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


summonFRIDAY();
