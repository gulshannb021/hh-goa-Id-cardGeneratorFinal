(function () {
  "use strict";

  // --- Background Asset ---
  const GOA_SUNSET_BG = 'assets/goa_sunset_bg.jpg';

  // --- ID Card Template Geometry (Canvas: 1024 x 1536) ---
  const CANVAS_WIDTH = 1024;
  const CANVAS_HEIGHT = 1536;

  // Photo Frame Bounds
  const PHOTO_FRAME = {
    x: 182,
    y: 245,
    w: 660,
    h: 710,
    radius: 24
  };

  // State Management
  const state = {
    imgEl: null,
    photoZoom: 1.0,
    photoPanX: 0,
    photoPanY: 0,
    roleType: 'BUILDER', // BUILDER, SPEAKER, MENTOR, SPONSOR
    name: 'Jagmohan Palo',
    stack: 'Full-Stack • AI / Web3',
    social: 'jagmohan_palo'
  };

  // Preload Background Image
  const bgImage = new Image();
  let bgLoaded = false;

  bgImage.onload = () => {
    bgLoaded = true;
    renderAllCanvases();
  };
  bgImage.src = GOA_SUNSET_BG;

  // --- DOM Elements ---
  const steps = {
    1: document.getElementById('step1'),
    2: document.getElementById('step2'),
    3: document.getElementById('step3')
  };

  const stepDots = document.querySelectorAll('.step-dot');
  const toastEl = document.getElementById('toast');

  // Canvases
  const uploadCanvas = document.getElementById('uploadCanvas');
  const previewCanvas = document.getElementById('previewCanvas');
  const resultCanvas = document.getElementById('resultCanvas');

  const uCtx = uploadCanvas.getContext('2d');
  const pCtx = previewCanvas.getContext('2d');
  const rCtx = resultCanvas.getContext('2d');

  // Form Inputs
  const nameInput = document.getElementById('nameInput');
  const stackInput = document.getElementById('stackInput');
  const socialInput = document.getElementById('socialInput');
  const rolePills = document.getElementById('rolePills');
  const nameError = document.getElementById('nameError');

  // Photo Controls
  const fileInput = document.getElementById('fileInput');
  const uploadDropzone = document.getElementById('uploadDropzone');
  const photoControls = document.getElementById('photoControls');
  const zoomSlider = document.getElementById('zoomSlider');
  const resetPhotoBtn = document.getElementById('resetPhotoBtn');
  const changePhotoBtn = document.getElementById('changePhotoBtn');
  const toStep2Btn = document.getElementById('toStep2');

  // --- Step Wizard Navigation ---
  function goToStep(stepNum) {
    Object.keys(steps).forEach((s) => {
      steps[s].classList.toggle('active', parseInt(s) === stepNum);
    });

    stepDots.forEach((dot) => {
      const s = parseInt(dot.dataset.step);
      dot.classList.toggle('active', s === stepNum);
      dot.classList.toggle('done', s < stepNum);
    });

    if (stepNum === 2 || stepNum === 3) {
      renderAllCanvases();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- Toast Feedback ---
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // --- Canvas Helper Functions ---
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitFont(ctx, text, maxW, startSize, minSize, weight, family) {
    let size = startSize;
    ctx.font = `${weight} ${size}px '${family}', sans-serif`;
    while (ctx.measureText(text).width > maxW && size > minSize) {
      size -= 2;
      ctx.font = `${weight} ${size}px '${family}', sans-serif`;
    }
    return size;
  }

  // --- Core ID Card Drawing Engine ---
  function renderIDCard(ctx, showDetails = true) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 1. Draw Background Poster Image
    if (bgLoaded) {
      ctx.drawImage(bgImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else {
      // Dark tropical gradient fallback
      const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      bgGrad.addColorStop(0, '#02140b');
      bgGrad.addColorStop(0.5, '#062316');
      bgGrad.addColorStop(1, '#02140b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // 2. Draw Top Outer Card Border Frame
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.4)';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 30, 30, CANVAS_WIDTH - 60, CANVAS_HEIGHT - 60, 32);
    ctx.stroke();
    ctx.restore();

    // 3. DRAW TOP HEADING ("HACKER HOUSE GOA MUST BE ON TOP OF ID CARD")
    ctx.save();

    // Role Badge Pill at Top (Y: 75px)
    const roleColors = {
      BUILDER: '#ffd700',
      SPEAKER: '#ff2a85',
      MENTOR: '#00e676',
      SPONSOR: '#00f2fe'
    };
    const activeColor = roleColors[state.roleType] || '#ffd700';

    ctx.fillStyle = activeColor;
    drawRoundedRect(ctx, 372, 75, 280, 42, 12);
    ctx.fill();

    ctx.fillStyle = '#02140b';
    ctx.font = "700 20px 'JetBrains Mono', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${state.roleType} PASS 2026`, 512, 96);

    // Main Heading: HACKER HOUSE GOA (Top of ID Card, Y: 165px)
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.font = "800 54px 'Space Grotesk', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('HACKER HOUSE GOA', 512, 170);

    // Subtitle (Y: 215px)
    ctx.fillStyle = '#ffd700';
    ctx.shadowBlur = 8;
    ctx.font = "700 21px 'JetBrains Mono', monospace";
    ctx.fillText('GOA, INDIA • 2026 EDITION', 512, 212);
    ctx.restore();

    // 4. Draw Attendee Photo inside Photo Frame (Y: 245px to 955px)
    if (state.imgEl) {
      ctx.save();
      // Clip to Photo Frame
      drawRoundedRect(ctx, PHOTO_FRAME.x, PHOTO_FRAME.y, PHOTO_FRAME.w, PHOTO_FRAME.h, PHOTO_FRAME.radius);
      ctx.clip();

      const img = state.imgEl;
      // Cover fit calculation with user zoom and pan
      const baseScale = Math.max(PHOTO_FRAME.w / img.width, PHOTO_FRAME.h / img.height);
      const finalScale = baseScale * state.photoZoom;

      const dw = img.width * finalScale;
      const dh = img.height * finalScale;

      const defaultDx = PHOTO_FRAME.x + (PHOTO_FRAME.w - dw) / 2;
      const defaultDy = PHOTO_FRAME.y + (PHOTO_FRAME.h - dh) / 2;

      const finalDx = defaultDx + state.photoPanX;
      const finalDy = defaultDy + state.photoPanY;

      ctx.drawImage(img, finalDx, finalDy, dw, dh);
      ctx.restore();
    } else {
      // Empty Photo Placeholder State
      ctx.save();
      ctx.fillStyle = 'rgba(6, 35, 22, 0.85)';
      drawRoundedRect(ctx, PHOTO_FRAME.x, PHOTO_FRAME.y, PHOTO_FRAME.w, PHOTO_FRAME.h, PHOTO_FRAME.radius);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd700';
      ctx.font = "700 32px 'Space Grotesk', sans-serif";
      ctx.fillText('YOUR PHOTO HERE', 512, 570);

      ctx.fillStyle = '#94c2ad';
      ctx.font = "500 20px 'Inter', sans-serif";
      ctx.fillText('Click or drop photo to upload', 512, 620);
      ctx.restore();
    }

    // Photo Frame Border & HUD Reticles
    ctx.save();
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, PHOTO_FRAME.x, PHOTO_FRAME.y, PHOTO_FRAME.w, PHOTO_FRAME.h, PHOTO_FRAME.radius);
    ctx.stroke();

    // Corner reticles
    const reticleLen = 30;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    // Top-Left corner
    ctx.beginPath();
    ctx.moveTo(PHOTO_FRAME.x + 10, PHOTO_FRAME.y + 10 + reticleLen);
    ctx.lineTo(PHOTO_FRAME.x + 10, PHOTO_FRAME.y + 10);
    ctx.lineTo(PHOTO_FRAME.x + 10 + reticleLen, PHOTO_FRAME.y + 10);
    ctx.stroke();
    // Top-Right corner
    ctx.beginPath();
    ctx.moveTo(PHOTO_FRAME.x + PHOTO_FRAME.w - 10 - reticleLen, PHOTO_FRAME.y + 10);
    ctx.lineTo(PHOTO_FRAME.x + PHOTO_FRAME.w - 10, PHOTO_FRAME.y + 10);
    ctx.lineTo(PHOTO_FRAME.x + PHOTO_FRAME.w - 10, PHOTO_FRAME.y + 10 + reticleLen);
    ctx.stroke();
    // Bottom-Left corner
    ctx.beginPath();
    ctx.moveTo(PHOTO_FRAME.x + 10, PHOTO_FRAME.y + PHOTO_FRAME.h - 10 - reticleLen);
    ctx.lineTo(PHOTO_FRAME.x + 10, PHOTO_FRAME.y + PHOTO_FRAME.h - 10);
    ctx.lineTo(PHOTO_FRAME.x + 10 + reticleLen, PHOTO_FRAME.y + PHOTO_FRAME.h - 10);
    ctx.stroke();
    // Bottom-Right corner
    ctx.beginPath();
    ctx.moveTo(PHOTO_FRAME.x + PHOTO_FRAME.w - 10 - reticleLen, PHOTO_FRAME.y + PHOTO_FRAME.h - 10);
    ctx.lineTo(PHOTO_FRAME.x + PHOTO_FRAME.w - 10, PHOTO_FRAME.y + PHOTO_FRAME.h - 10);
    ctx.lineTo(PHOTO_FRAME.x + PHOTO_FRAME.w - 10, PHOTO_FRAME.y + PHOTO_FRAME.h - 10 - reticleLen);
    ctx.stroke();
    ctx.restore();

    // 5. DRAW DETAILS PANEL (Enlarged, Prominent Name & Role/Stack)
    ctx.save();
    const panelX = 112;
    const panelY = 985;
    const panelW = 800;
    const panelH = 460;
    const panelR = 28;

    // Glassmorphic Off-White Panel Base
    ctx.fillStyle = 'rgba(255, 251, 237, 0.95)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, panelR);
    ctx.fill();

    // Panel Gold Border
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    if (showDetails) {
      // --- ATTENDEE NAME (ENLARGED & PROMINENT) ---
      ctx.fillStyle = '#062316'; // Deep emerald
      ctx.font = "700 15px 'JetBrains Mono', monospace";
      ctx.fillText('BUILDER NAME', panelX + 36, panelY + 46);

      const displayName = state.name.trim() || 'Your Full Name';
      const nameFontSize = fitFont(ctx, displayName, 720, 68, 38, 800, 'Space Grotesk');
      ctx.fillStyle = '#02140b';
      ctx.font = `800 ${nameFontSize}px 'Space Grotesk', sans-serif`;
      ctx.fillText(displayName, panelX + 36, panelY + 115);

      // Divider Line 1
      ctx.strokeStyle = 'rgba(6, 35, 22, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(panelX + 36, panelY + 145);
      ctx.lineTo(panelX + panelW - 36, panelY + 145);
      ctx.stroke();

      // --- ROLE & TECH STACK (ENLARGED & PROMINENT) ---
      ctx.fillStyle = '#062316';
      ctx.font = "700 15px 'JetBrains Mono', monospace";
      ctx.fillText('ROLE & TECH STACK', panelX + 36, panelY + 185);

      const displayStack = state.stack.trim() || 'Full-Stack Developer';
      const stackFontSize = fitFont(ctx, displayStack, 720, 42, 24, 700, 'Space Grotesk');
      ctx.fillStyle = '#008e48'; // Vibrant green
      ctx.font = `700 ${stackFontSize}px 'Space Grotesk', sans-serif`;
      ctx.fillText(displayStack, panelX + 36, panelY + 242);

      // Divider Line 2
      ctx.beginPath();
      ctx.moveTo(panelX + 36, panelY + 275);
      ctx.lineTo(panelX + panelW - 36, panelY + 275);
      ctx.stroke();

      // --- SOCIAL / TEAM HANDLE ---
      if (state.social.trim()) {
        const handleText = state.social.trim().startsWith('@')
          ? state.social.trim()
          : `@${state.social.trim()}`;

        ctx.fillStyle = '#ff2a85'; // Neon pink
        ctx.font = "700 28px 'JetBrains Mono', monospace";
        ctx.fillText(handleText, panelX + 36, panelY + 332);
      }

      // --- FOOTER BADGE STRIP INSIDE PANEL ---
      ctx.fillStyle = '#02140b';
      ctx.font = "700 16px 'JetBrains Mono', monospace";
      ctx.fillText('OFFICIAL PASS  •  #FRAMEINGOA', panelX + 36, panelY + 410);

      ctx.fillStyle = '#e60067';
      ctx.textAlign = 'right';
      ctx.fillText('GOA 2026', panelX + panelW - 36, panelY + 410);
    } else {
      // Step 1 Placeholder Guidance inside panel
      ctx.fillStyle = '#062316';
      ctx.font = "700 16px 'JetBrains Mono', monospace";
      ctx.fillText('ATTENDEE DETAILS', panelX + 36, panelY + 50);

      ctx.fillStyle = 'rgba(6, 35, 22, 0.4)';
      ctx.font = "700 48px 'Space Grotesk', sans-serif";
      ctx.fillText('YOUR NAME HERE', panelX + 36, panelY + 120);

      ctx.font = "700 32px 'Space Grotesk', sans-serif";
      ctx.fillText('YOUR ROLE / TECH STACK', panelX + 36, panelY + 210);
    }

    ctx.restore();
  }

  function renderAllCanvases() {
    renderIDCard(uCtx, false);
    renderIDCard(pCtx, true);
    renderIDCard(rCtx, true);
  }

  // --- Step 1: Upload & Photo Adjustment Handlers ---
  uploadDropzone.addEventListener('click', (e) => {
    if (e.target === changePhotoBtn || e.target === resetPhotoBtn || e.target.closest('#photoControls')) {
      return;
    }
    fileInput.click();
  });

  uploadDropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });

  // Drag & Drop
  ['dragover', 'dragenter'].forEach((eventName) => {
    uploadDropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      uploadDropzone.classList.add('drag-over');
    });
  });

  ['dragleave', 'dragend', 'drop'].forEach((eventName) => {
    uploadDropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      uploadDropzone.classList.remove('drag-over');
    });
  });

  uploadDropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleImageFile(file);
  });

  function handleImageFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        state.imgEl = img;
        state.photoZoom = 1.0;
        state.photoPanX = 0;
        state.photoPanY = 0;
        zoomSlider.value = 1.0;

        photoControls.style.display = 'flex';
        toStep2Btn.disabled = false;

        renderAllCanvases();
        showToast('Photo uploaded successfully! ✓');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Preset Avatars
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const type = btn.dataset.avatar;
      generatePresetAvatar(type);
    });
  });

  function generatePresetAvatar(type) {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 600;
    tempCanvas.height = 600;
    const tCtx = tempCanvas.getContext('2d');

    // Background gradient
    const grad = tCtx.createLinearGradient(0, 0, 600, 600);
    if (type === 'builder') {
      grad.addColorStop(0, '#00e676');
      grad.addColorStop(1, '#02140b');
    } else if (type === 'ai') {
      grad.addColorStop(0, '#00f2fe');
      grad.addColorStop(1, '#4facfe');
    } else if (type === 'hacker') {
      grad.addColorStop(0, '#ff2a85');
      grad.addColorStop(1, '#7b1fa2');
    } else {
      grad.addColorStop(0, '#ffd700');
      grad.addColorStop(1, '#ff9800');
    }

    tCtx.fillStyle = grad;
    tCtx.fillRect(0, 0, 600, 600);

    // Emoji Icon in Center
    const icons = {
      builder: '🧑‍💻',
      ai: '🤖',
      hacker: '⚡',
      designer: '🎨'
    };
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.font = '240px sans-serif';
    tCtx.fillText(icons[type] || '🚀', 300, 300);

    const img = new Image();
    img.onload = () => {
      state.imgEl = img;
      state.photoZoom = 1.0;
      state.photoPanX = 0;
      state.photoPanY = 0;
      zoomSlider.value = 1.0;

      photoControls.style.display = 'flex';
      toStep2Btn.disabled = false;
      renderAllCanvases();
      showToast('Avatar selected! ✓');
    };
    img.src = tempCanvas.toDataURL();
  }

  // Zoom & Reset Handlers
  zoomSlider.addEventListener('input', (e) => {
    state.photoZoom = parseFloat(e.target.value);
    renderAllCanvases();
  });

  resetPhotoBtn.addEventListener('click', () => {
    state.photoZoom = 1.0;
    state.photoPanX = 0;
    state.photoPanY = 0;
    zoomSlider.value = 1.0;
    renderAllCanvases();
    showToast('Photo position reset');
  });

  changePhotoBtn.addEventListener('click', () => {
    fileInput.click();
  });

  // --- Step 2: Details & Live Synchronizer ---
  nameInput.addEventListener('input', (e) => {
    state.name = e.target.value;
    if (state.name.trim()) {
      nameInput.classList.remove('input-invalid');
      nameError.classList.remove('show');
    }
    renderAllCanvases();
  });

  stackInput.addEventListener('input', (e) => {
    state.stack = e.target.value;
    renderAllCanvases();
  });

  socialInput.addEventListener('input', (e) => {
    state.social = e.target.value;
    renderAllCanvases();
  });

  // Role Pill Buttons
  rolePills.querySelectorAll('.pill-btn').forEach((pill) => {
    pill.addEventListener('click', () => {
      rolePills.querySelectorAll('.pill-btn').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.roleType = pill.dataset.roleType;
      renderAllCanvases();
    });
  });

  // Navigation Buttons
  toStep2Btn.addEventListener('click', () => {
    if (!state.imgEl) {
      showToast('Please upload a photo first');
      return;
    }
    // Set initial input values
    nameInput.value = state.name;
    stackInput.value = state.stack;
    socialInput.value = state.social;
    goToStep(2);
  });

  document.getElementById('toStep1From2').addEventListener('click', () => goToStep(1));
  document.getElementById('toStep2From3').addEventListener('click', () => goToStep(2));

  document.getElementById('toStep3').addEventListener('click', () => {
    if (!state.name.trim()) {
      nameInput.classList.add('input-invalid');
      nameError.classList.add('show');
      nameInput.focus();
      showToast('Please enter your full name');
      return;
    }
    goToStep(3);
  });

  document.getElementById('startOverBtn').addEventListener('click', () => {
    state.imgEl = null;
    state.name = 'Jagmohan Palo';
    state.stack = 'Full-Stack • AI / Web3';
    state.social = 'jagmohan_palo';
    state.roleType = 'BUILDER';
    toStep2Btn.disabled = true;
    photoControls.style.display = 'none';
    fileInput.value = '';
    renderAllCanvases();
    goToStep(1);
    showToast('Form reset');
  });

  // --- Step 3: Export & Sharing Actions ---
  function getPassFilename() {
    const cleanName = state.name.trim().replace(/[^a-zA-Z0-9]/g, '_') || 'Pass';
    return `HackerHouseGoa_2026_ID_${cleanName}.png`;
  }

  function downloadPass() {
    resultCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = getPassFilename();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('ID Pass Downloaded! 📥');
    }, 'image/png', 1.0);
  }

  document.getElementById('downloadBtn').addEventListener('click', downloadPass);

  // Share to X / Twitter
  document.getElementById('shareTwitterBtn').addEventListener('click', () => {
    const text = `I'm attending Hacker House Goa 2026! 🌴⚡ Check out my official Builder Pass. Made with the HH Goa ID Generator.\n\n#FrameInGoa #HackerHouseGoa`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
  });

  // Copy Image to Clipboard
  document.getElementById('copyImageBtn').addEventListener('click', async () => {
    try {
      resultCanvas.toBlob(async (blob) => {
        if (!blob) return;
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          showToast('Image copied to clipboard! 📋');
        } else {
          downloadPass();
        }
      });
    } catch (err) {
      console.warn('Clipboard write error:', err);
      downloadPass();
    }
  });

  // Initialize Canvas Drawing on Load
  renderAllCanvases();
})();
