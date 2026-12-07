(function () {
  'use strict';

  console.log('%c[Sabis Dashboard v14.0] 🚀 Universal Courses, History & Subject Animation Engine Started', 'background: #3b82f6; color: #fff; padding: 4px 8px; border-radius: 4px; font-weight: bold;');

  let lastUrl = location.href;
  let hasInjected = false;

  function removeExistingDashboard() {
    const existingRoot = document.getElementById('sabis-smart-dashboard-root');
    if (existingRoot) existingRoot.remove();
    const existingModal = document.getElementById('sabis-subject-modal-overlay');
    if (existingModal) existingModal.remove();
    if (window.SabisSubjectAnimations) window.SabisSubjectAnimations.stop();
    if (window.SabisCinematicEngineInstance) {
      window.SabisCinematicEngineInstance.destroy();
      window.SabisCinematicEngineInstance = null;
    }
  }

  async function initDashboard() {
    if (hasInjected && document.getElementById('sabis-smart-dashboard-root')) return;

    const targetContainer = document.querySelector('section.col-md-9.col-lg-10.main-content, .report-viewer, #reportViewer, form, main') || document.body;
    if (!targetContainer) {
      setTimeout(initDashboard, 1000);
      return;
    }

    const rows = document.querySelectorAll('tr');
    if (rows.length < 5) {
      setTimeout(initDashboard, 1000);
      return;
    }

    const studentInfo = scrapeActiveStudentInfo();
    const { subjects, termAverage, streakCount } = await parseSabisWithUniversalRegistry();

    if (subjects.length === 0) {
      setTimeout(initDashboard, 1500);
      return;
    }

    hasInjected = true;
    removeExistingDashboard();

    const lowSubjects = subjects.filter(s => s.avg < 90);
    const streakPercentage = Math.round((streakCount / subjects.length) * 100);
    const isTargetMet = termAverage >= 90;

    const dashboardDiv = document.createElement('div');
    dashboardDiv.id = 'sabis-smart-dashboard-root';

    dashboardDiv.innerHTML = `
      <div style="max-width: 1280px; margin: 0 auto;">
        
        <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding-bottom: 18px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); flex-wrap: wrap; gap: 16px;">
          <div style="display: flex; align-items: center; gap: 14px;">
            <div style="background: linear-gradient(135deg, #38bdf8 0%, #6366f1 100%); width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; box-shadow: 0 10px 25px rgba(56, 189, 248, 0.35);">
              ✦
            </div>
            <div>
              <h1 style="font-size: 22px; font-weight: 900; color: #ffffff; margin: 0; letter-spacing: -0.5px; display: flex; align-items: center; gap: 10px;">
                SABIS IMMERSIVE
                <span style="font-size: 10px; background: rgba(56, 189, 248, 0.12); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); padding: 3px 9px; border-radius: 6px; font-weight: 700; letter-spacing: 1px;">UNIVERSAL v16.2</span>
              </h1>
              <p style="margin: 4px 0 0; color: #9ca3af; font-size: 12px;">Active Profile: <strong style="color: #f3f4f6;">${studentInfo.name}</strong> <span style="color: #6b7280;">(ID: ${studentInfo.id})</span></p>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 11px; color: #9ca3af; letter-spacing: 0.5px;">SCROLL TO SCRUB STAGE ↓</span>
            <div style="background: rgba(17, 24, 39, 0.85); border: 1px solid rgba(255, 255, 255, 0.1); padding: 8px 14px; border-radius: 12px; font-size: 12px; display: flex; align-items: center; gap: 8px;">
              <div style="width: 8px; height: 8px; background: #34d399; border-radius: 50%; box-shadow: 0 0 10px #34d399;"></div>
              <span style="color: #e5e7eb; font-weight: 600;">${Object.keys(window.SabisCourseRegistry).length} Disciplines Indexed</span>
            </div>
          </div>
        </header>

        <!-- Lusion Scroll-Pinned Term Stage -->
        <div id="sabis-pin-track" data-exhibition-length="4">
          <div id="sabis-sticky-viewport">
            <canvas id="sabis-webgl-canvas"></canvas>
            <div id="sabis-stage-content">
              <div id="sabis-hero-frame" style="background: linear-gradient(145deg, rgba(15, 23, 42, 0.92) 0%, rgba(3, 7, 18, 0.96) 100%); border: 2px solid rgba(56, 189, 248, 0.35); border-radius: 26px; padding: 34px; box-shadow: 0 30px 60px rgba(0,0,0,0.85); will-change: transform;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
                  <span style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 2px;">Term Telemetry Core</span>
                  <span id="sabis-scroll-badge" style="font-size: 10px; font-family: monospace; color: #9ca3af; background: rgba(255,255,255,0.06); padding: 4px 10px; border-radius: 999px;">CHAPTER 01 • SANDBOX READY</span>
                </div>
                <div style="font-size: 68px; font-weight: 900; line-height: 1; color: ${isTargetMet ? '#34d399' : '#38bdf8'}; margin-bottom: 12px; letter-spacing: -2.5px;">
                  ${termAverage}%
                </div>
                <div style="font-size: 15px; font-weight: 700; color: ${isTargetMet ? '#34d399' : '#fbbf24'}; margin-bottom: 20px;">
                  ${isTargetMet ? '🔥 90%+ Distinction Milestone Locked' : '⚡ Momentum Building Toward 90%+'}
                </div>
                <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.07); border-radius: 14px; padding: 14px 16px; margin-bottom: 18px;">
                  <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 8px;">
                    <span style="color: #9ca3af;">90%+ Excellence Streak</span>
                    <strong style="color: #c084fc;">${streakCount} / ${subjects.length} Subjects (${streakPercentage}%)</strong>
                  </div>
                  <div style="background: rgba(255, 255, 255, 0.08); height: 8px; border-radius: 999px; overflow: hidden;">
                    <div style="width: ${streakPercentage}%; height: 100%; background: linear-gradient(90deg, #38bdf8, #c084fc);"></div>
                  </div>
                </div>
                <div style="font-size: 11px; color: #6b7280; font-family: monospace;">
                  Aggregate of ${subjects.length} active courses ÷ ${subjects.length} = ${termAverage}%
                </div>
              </div>

              <div id="sabis-editorial-copy" style="will-change: transform, opacity;">
                <div style="font-size: 11px; font-weight: 800; color: #c084fc; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px;">
                  Universal Curriculum Telemetry
                </div>
                <h2 style="font-size: 32px; font-weight: 900; color: #ffffff; line-height: 1.15; margin: 0 0 16px 0; letter-spacing: -0.8px;">
                  Every subject, subcourse, history & interactive visual stage.
                </h2>
                <p style="font-size: 14px; color: #9ca3af; line-height: 1.65; margin: 0 0 22px 0;">
                  Click any subject card below to launch its dedicated interactive animation canvas, explore its historical lineage, and inspect every subcourse breakdown.
                </p>
                <div style="display: inline-flex; align-items: center; gap: 10px; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.3); color: #38bdf8; padding: 10px 18px; border-radius: 999px; font-size: 12px; font-weight: 700;">
                  <span>Move the mouse to bend the field • click to pulse the sandbox</span>
                  <span>↗</span>
                </div>
              </div>

              <div class="sabis-sandbox-hint" aria-live="polite"><span class="sabis-sandbox-dot"></span><strong>INTERACTIVE PHYSICS SANDBOX</strong><em>Pointer force + click burst enabled</em></div>

              <nav class="sabis-chapter-rail" aria-label="Exhibition chapters">
                <div class="sabis-chapter-progress"><span></span></div>
                <button class="sabis-chapter is-active" data-chapter="0" type="button"><span>01</span><strong>ORIENTATION</strong><em>Live academic signal</em></button>
                <button class="sabis-chapter" data-chapter="1" type="button"><span>02</span><strong>CONSTELLATION</strong><em>Disciplines in motion</em></button>
                <button class="sabis-chapter" data-chapter="2" type="button"><span>03</span><strong>MOMENTUM</strong><em>Weighted performance</em></button>
                <button class="sabis-chapter" data-chapter="3" type="button"><span>04</span><strong>ARCHIVE</strong><em>Subject histories</em></button>
              </nav>
            </div>
          </div>
        </div>

        ${lowSubjects.length > 0 ? `
          <div style="background: linear-gradient(135deg, rgba(120, 53, 15, 0.3) 0%, rgba(49, 46, 129, 0.4) 100%); border: 1px solid rgba(251, 191, 36, 0.3); border-radius: 20px; padding: 28px; margin-bottom: 36px;">
            <h3 style="margin: 0 0 16px 0; color: #fbbf24; font-size: 16px; font-weight: 800; display: flex; align-items: center; gap: 10px;">
              <span>⚡</span> Priority Focus Areas & Subject Diagnostics
            </h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
              ${lowSubjects.map(sub => `
                <div style="background: rgba(3, 7, 18, 0.7); border: 1px solid rgba(251, 191, 36, 0.2); border-radius: 14px; padding: 18px;">
                  <div style="font-weight: 800; color: #f3f4f6; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 14px;">${sub.name}</span>
                    <span style="color: #fbbf24; background: rgba(251, 191, 36, 0.1); border: 1px solid rgba(251, 191, 36, 0.3); font-size: 11px; padding: 3px 10px; border-radius: 8px; font-weight: 700;">${sub.avg}%</span>
                  </div>
                  <div style="font-size: 12px; color: #9ca3af;">
                    Formula: <span style="color: #e5e7eb; font-weight: 500;">${sub.calcSteps}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
          <h3 style="font-size: 20px; font-weight: 900; color: #ffffff; margin: 0; letter-spacing: -0.5px;">Click Any Subject to Launch Its Custom Animation, Subcourses & History</h3>
          <span style="font-size: 12px; color: #9ca3af; font-weight: 500;">70% Periodic / 30% AMS Engine</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 24px;">
          ${subjects.map((sub, idx) => `
            <div class="sabis-subject-card" data-index="${idx}" style="background: rgba(17, 24, 39, 0.65); padding: 28px; border-radius: 20px; border: 1px solid ${sub.meta.accent}44; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                  <h4 style="margin: 0; font-size: 18px; font-weight: 800; color: #ffffff;">${sub.name}</h4>
                  <span style="font-size: 15px; font-weight: 900; color: ${sub.avg >= 90 ? '#34d399' : sub.meta.accent}; background: rgba(3, 7, 18, 0.7); padding: 6px 14px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.08);">${sub.avg}%</span>
                </div>

                <div style="background: rgba(3, 7, 18, 0.8); height: 8px; border-radius: 4px; overflow: hidden; margin-bottom: 18px;">
                  <div style="width: ${sub.avg}%; height: 100%; background: ${sub.meta.accent}; border-radius: 4px;"></div>
                </div>

                <div style="font-size: 12px; color: #9ca3af; background: rgba(3, 7, 18, 0.6); padding: 14px; border-radius: 12px; margin-bottom: 16px;">
                  <div style="margin-bottom: 6px;"><strong style="color: #e5e7eb;">Active Subcourses (${sub.subcourses.length}):</strong></div>
                  <div style="color: #cbd5e1; line-height: 1.5;">
                    ${sub.subcourses.map(sc => `${sc.name} (${sc.avg}%)`).join(' • ')}
                  </div>
                </div>
              </div>

              <div style="border-top: 1px solid rgba(255, 255, 255, 0.06); padding-top: 14px; display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
                <span style="color: ${sub.meta.accent}; font-weight: 700;">✨ Launch ${sub.name} Stage & History →</span>
                <span style="font-weight: 700; padding: 3px 10px; border-radius: 8px; background: ${sub.status === 'Doing Good' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(251, 191, 36, 0.1)'}; color: ${sub.status === 'Doing Good' ? '#34d399' : '#fbbf24'};">${sub.status}</span>
              </div>
            </div>
          `).join('')}
        </div>

      </div>
    `;

    // The immersive dashboard is the page surface, not a card embedded in the
    // SABIS layout. Parsing and AMS retrieval completed above, so it is now safe
    // to remove the original page chrome while preserving the live student data.
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.replaceChildren(dashboardDiv);
    initLusionInteractiveStage(subjects);

    dashboardDiv.querySelectorAll('.sabis-subject-card').forEach(card => {
      card.addEventListener('click', () => {
        const index = parseInt(card.getAttribute('data-index'), 10);
        openSubjectDeepDiveModal(subjects[index]);
      });
    });
  }

  function openSubjectDeepDiveModal(subject) {
    const existing = document.getElementById('sabis-subject-modal-overlay');
    if (existing) existing.remove();

    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'sabis-subject-modal-overlay';
    modalOverlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(3, 7, 18, 0.88); backdrop-filter: blur(14px);
      z-index: 100000; display: flex; align-items: center; justify-content: center; padding: 24px;
      animation: sabisCinematicReveal 0.3s ease forwards;
    `;

    modalOverlay.innerHTML = `
      <div style="background: #0b1120; border: 1px solid ${subject.meta.accent}66; border-radius: 26px; max-width: 780px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 32px; box-shadow: 0 30px 70px rgba(0,0,0,0.9); position: relative; color: #f3f4f6;">
        
        <button id="sabis-modal-close" style="position: absolute; top: 20px; right: 20px; background: rgba(255,255,255,0.08); border: none; color: #ffffff; width: 38px; height: 38px; border-radius: 50%; font-size: 16px; cursor: pointer; z-index: 10;">✕</button>

        <!-- Subject-Specific Interactive Animation Stage -->
        <div style="position: relative; height: 200px; border-radius: 18px; background: radial-gradient(circle at center, #111827 0%, #030712 100%); border: 1px solid ${subject.meta.accent}44; margin-bottom: 24px; overflow: hidden;">
          <canvas id="sabis-subject-custom-canvas" style="width: 100%; height: 100%; display: block;"></canvas>
          <div style="position: absolute; bottom: 16px; left: 20px; right: 20px; display: flex; justify-content: space-between; align-items: flex-end; pointer-events: none;">
            <div>
              <span style="font-size: 10px; font-weight: 800; color: ${subject.meta.accent}; text-transform: uppercase; letter-spacing: 2px;">Interactive Subject Stage • ${subject.meta.animation_type.replace('_', ' ')}</span>
              <h2 style="margin: 4px 0 0; font-size: 28px; font-weight: 900; color: #ffffff;">${subject.name}</h2>
            </div>
            <span style="font-size: 24px; font-weight: 900; color: ${subject.avg >= 90 ? '#34d399' : subject.meta.accent}; background: rgba(3, 7, 18, 0.85); padding: 6px 16px; border-radius: 12px; border: 1px solid ${subject.meta.accent}55;">${subject.avg}%</span>
          </div>
        </div>

        <!-- Historical Lineage & Curriculum Pedigree -->
        <div style="margin-bottom: 24px; background: rgba(3, 7, 18, 0.65); padding: 18px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.06);">
          <div style="font-size: 11px; font-weight: 800; color: ${subject.meta.accent}; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 8px;">📜 Discipline History & Academic Lineage</div>
          <p style="margin: 0 0 10px 0; font-size: 13px; color: #e5e7eb; line-height: 1.6;">${subject.meta.origin}</p>
          <div style="font-size: 12px; color: #9ca3af;"><strong style="color: #ffffff;">Core Focus:</strong> ${subject.meta.focus}</div>
        </div>

        <!-- Active Subcourse Cards Grid -->
        <div style="margin-bottom: 24px;">
          <div style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px;">📚 Subcourses & Component Cards (${subject.subcourses.length})</div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;">
            ${subject.subcourses.map(sc => `
              <div style="background: rgba(17, 24, 39, 0.8); padding: 16px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.07);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-weight: 800; font-size: 13px; color: #ffffff;">${sc.name}</span>
                  <span style="font-weight: 900; font-size: 14px; color: ${sc.avg >= 90 ? '#34d399' : subject.meta.accent};">${sc.avg}%</span>
                </div>
                <div style="font-size: 11px; color: #9ca3af;">
                  ${sc.isAms ? `Weekly AMS Marks: [${sc.marks.join(', ')}]` : `Periodic Marks: [${sc.marks.join(', ')}]`}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Calculation Matrix -->
        <div style="background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.25); padding: 16px; border-radius: 14px;">
          <div style="font-size: 11px; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 6px;">🧮 Subject Calculation Formula</div>
          <code style="color: #38bdf8; font-family: monospace; font-size: 13px;">${subject.calcSteps} = ${subject.avg}%</code>
        </div>

      </div>
    `;

    document.body.appendChild(modalOverlay);

    const customCanvas = document.getElementById('sabis-subject-custom-canvas');
    window.SabisSubjectAnimations.start(customCanvas, subject.meta.animation_type, subject.meta.accent);

    const closeModal = () => {
      window.SabisSubjectAnimations.stop();
      modalOverlay.remove();
    };

    document.getElementById('sabis-modal-close').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  function initLusionInteractiveStage(subjects) {
    const root = document.getElementById('sabis-smart-dashboard-root');
    const pinTrack = document.getElementById('sabis-pin-track');
    const stickyViewport = document.getElementById('sabis-sticky-viewport');
    const heroFrame = document.getElementById('sabis-hero-frame');
    const editorialCopy = document.getElementById('sabis-editorial-copy');
    const scrollBadge = document.getElementById('sabis-scroll-badge');
    const canvas = document.getElementById('sabis-webgl-canvas');

    if (!root || !pinTrack || !stickyViewport || !heroFrame || !canvas || !window.SabisCinematicEngine) return;

    if (window.SabisCinematicEngineInstance) window.SabisCinematicEngineInstance.destroy();
    window.SabisCinematicEngineInstance = window.SabisCinematicEngine.create({
      root,
      pinTrack,
      viewport: stickyViewport,
      canvas,
      hero: heroFrame,
      editorial: editorialCopy,
      badge: scrollBadge,
      accent: '#38bdf8',
      subjects
    });
  }

  function fetchAmsViaIframe(url) {
    return new Promise((resolve) => {
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = url;
      const timeout = setTimeout(() => { iframe.remove(); resolve([]); }, 5000);

      iframe.onload = () => {
        try {
          setTimeout(() => {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            let weeklyMarks = [];
            iframeDoc.querySelectorAll('td, th, span, a').forEach(el => {
              const text = el.innerText.trim();
              const num = parseFloat(text);
              if (!isNaN(num) && num >= 0 && num <= 100 && !text.toUpperCase().startsWith('W ')) {
                weeklyMarks.push(num);
              }
            });
            clearTimeout(timeout);
            iframe.remove();
            resolve([...new Set(weeklyMarks)]);
          }, 1500);
        } catch (e) {
          clearTimeout(timeout);
          iframe.remove();
          resolve([]);
        }
      };
      document.body.appendChild(iframe);
    });
  }

  function isLikelyCourseHeader(row, firstCell, labelText) {
    const rowClass = `${row.className || ''} ${firstCell.className || ''}`.toLowerCase();
    const style = window.getComputedStyle(firstCell);
    const paddingLeft = parseFloat(style.paddingLeft || '0');
    const fontWeight = parseInt(style.fontWeight || '400', 10);
    const hasStrongLabel = !!firstCell.querySelector('strong, b, th');
    const hasHeaderClass = /header|parent|main|course|subject/.test(rowClass);
    const startsIndented = /^[↳\-•]/.test(labelText) || paddingLeft >= 18;
    const background = style.backgroundColor || '';
    const rgb = background.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    const isDarkCourseBand = !!rgb && ((Number(rgb[1]) + Number(rgb[2]) + Number(rgb[3])) / 3) < 190;
    const registry = window.SabisCourseRegistry || {};
    const lowerLabel = labelText.toLowerCase();
    const isKnownRegistryParent = Object.entries(registry).some(([parent, data]) =>
      lowerLabel === parent.toLowerCase() || data.keywords.some(keyword => lowerLabel.includes(keyword))
    );
    return !startsIndented && (isKnownRegistryParent || hasStrongLabel || hasHeaderClass || isDarkCourseBand || fontWeight >= 700);
  }

  async function parseSabisWithUniversalRegistry() {
    const rows = document.querySelectorAll('tr');
    const registry = window.SabisCourseRegistry || {};

    let rawComponents = [];
    let currentMainCourse = 'General';
    let amsFetchTasks = [];

    rows.forEach((row) => {
      const cells = row.querySelectorAll('td');
      if (cells.length < 2) return;

      const firstCell = cells[0];
      const labelText = firstCell.innerText.trim();
      if (!labelText || labelText.toLowerCase().includes('periodic') || labelText.toLowerCase().includes('course')) return;

      const lowerLbl = labelText.toLowerCase();
      if (lowerLbl.includes('support') || lowerLbl.includes('online') || lowerLbl.includes('days') || lowerLbl.includes('hours')) {
        if (isLikelyCourseHeader(row, firstCell, labelText)) currentMainCourse = labelText;
        return;
      }

      const isAmsRow = lowerLbl === 'a.m.s.' || lowerLbl === 'ams';
      const isCourseHeader = !isAmsRow && isLikelyCourseHeader(row, firstCell, labelText);
      if (isCourseHeader) currentMainCourse = labelText;

      let marks = [];
      cells.forEach((cell, idx) => {
        if (idx >= 1) {
          const val = parseFloat(cell.innerText.replace('*', '').trim());
          if (!isNaN(val) && val >= 50 && val <= 100) marks.push(val);
        }
      });

      const amsLink = firstCell.querySelector('a');
      if (isAmsRow && amsLink && amsLink.href) {
        const targetCourse = currentMainCourse;
        amsFetchTasks.push((async () => {
          const weeklyMarks = await fetchAmsViaIframe(amsLink.href);
          if (weeklyMarks.length > 0) {
            const amsAvg = weeklyMarks.reduce((a, b) => a + b, 0) / weeklyMarks.length;
            rawComponents.push({
              name: `${targetCourse} - A.M.S.`,
              parentHint: targetCourse,
              avg: parseFloat(amsAvg.toFixed(2)),
              marks: weeklyMarks,
              isAms: true
            });
          }
        })());
      } else if (!isAmsRow && marks.length > 0) {
        const uniqueMarks = [...new Set(marks)];
        const subAvg = uniqueMarks.reduce((a, b) => a + b, 0) / uniqueMarks.length;
        rawComponents.push({
          name: labelText,
          parentHint: currentMainCourse,
          avg: parseFloat(subAvg.toFixed(2)),
          marks: uniqueMarks,
          isAms: false
        });
      }
    });

    if (amsFetchTasks.length > 0) {
      await Promise.all(amsFetchTasks);
    }

    let groupedSubjects = {};
    Object.keys(registry).forEach(parent => { groupedSubjects[parent] = []; });

    function findRegistryParent(text) {
      const lower = String(text || '').toLowerCase();
      if (!lower) return null;

      // Handle common SABIS floating assessment headers
      if (lower.includes('short exam') || lower.includes('exam')) {
        // If it was preceded by social studies context
        if (lower.includes('social') || lower.includes('national')) return 'Social Studies';
        if (lower.includes('islamic') || lower.includes('quran')) return 'Islamic Education';
      }
      if (lower.includes('practical')) {
        if (lower.includes('islamic')) return 'Islamic Education';
        return 'Islamic Education'; // Default fallback for practicals if unmatched
      }

      for (const [parent, data] of Object.entries(registry)) {
        if (lower === parent.toLowerCase() || data.keywords.some(kw => lower.includes(kw))) return parent;
      }
      return null;
    }

    rawComponents.forEach(comp => {
      const assignedParent = findRegistryParent(comp.parentHint) || findRegistryParent(comp.name);
      if (assignedParent) {
        groupedSubjects[assignedParent].push(comp);
      } else {
        if (!groupedSubjects['General Studies']) groupedSubjects['General Studies'] = [];
        groupedSubjects['General Studies'].push(comp);
      }
    });

    let subjects = [];

    for (const [parentName, subList] of Object.entries(groupedSubjects)) {
      if (subList.length === 0) continue;

      const periodicComps = subList.filter(s => !s.isAms);
      const amsComp = subList.find(s => s.isAms);

      const pAvg = periodicComps.length > 0 ? periodicComps.reduce((acc, s) => acc + s.avg, 0) / periodicComps.length : 0;
      let finalAvg = 0;
      let calcSteps = '';

      if (amsComp) {
        finalAvg = window.SabisUtils.calculateWeighted(pAvg, amsComp.avg);
        calcSteps = `(${pAvg.toFixed(2)}% Periodic × 0.70) + (${amsComp.avg.toFixed(2)}% AMS × 0.30)`;
      } else {
        finalAvg = pAvg;
        calcSteps = `Average of ${periodicComps.length} periodic components`;
      }

      const roundedAvg = parseFloat(finalAvg.toFixed(2));
      const meta = registry[parentName] || {
        origin: 'Core interdisciplinary curriculum designed for analytical rigor and holistic skill mastery.',
        focus: 'Foundational concepts, problem-solving, and practical application.',
        animation_type: 'harmony_ripples',
        accent: '#38bdf8'
      };

      subjects.push({
        name: parentName,
        avg: roundedAvg,
        subcourses: subList,
        calcSteps: calcSteps,
        hasAms: !!amsComp,
        meta: meta,
        status: roundedAvg >= 90 ? 'Doing Good' : 'Needs Focus'
      });
    }

    const termAverage = subjects.length > 0 ? parseFloat((subjects.reduce((acc, s) => acc + s.avg, 0) / subjects.length).toFixed(2)) : 0;
    const streakCount = subjects.filter(s => s.avg >= 90).length;

    return { subjects, termAverage, streakCount };
  }

  function scrapeActiveStudentInfo() {
    let studentName = 'SABIS Student';
    let studentID = 'Synced';

    const welcomeEl = document.querySelector('[class*="welcome"], [id*="welcome"], .user-name, header .dropdown-toggle');
    if (welcomeEl) {
      const text = welcomeEl.innerText.trim();
      if (text) studentName = text.replace(/^(Welcome|Hello)\s*/i, '');
    }

    const bodyText = document.body.innerText;
    const idMatch = bodyText.match(/(?:ID|Student\s*ID)[:\s#]*(\d{4,6})/i);
    if (idMatch) studentID = idMatch[1];

    return { id: studentID, name: studentName };
  }

  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      hasInjected = false;
      removeExistingDashboard();
      setTimeout(initDashboard, 1000);
    }
  }, 1000);

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(initDashboard, 1000);
  } else {
    window.addEventListener('DOMContentLoaded', () => setTimeout(initDashboard, 1000));
  }
})();
