const app = {
    currentMood: null,
    currentLang: localStorage.getItem('innerStrengthLang') || 'en',

    init() {
        this.applyTranslations();
        this.checkAuth();
        
        // Set selector value
        const selector = document.getElementById('language-selector');
        if (selector) selector.value = this.currentLang;

        // Sync custom dropdown
        const label = document.getElementById('current-lang-label');
        if (label) label.textContent = this.currentLang.toUpperCase();
        document.querySelectorAll('.lang-option').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lang') === this.currentLang);
        });

        this.updateAdminUIVisibility();
    },

    setLanguage(lang) {
        this.currentLang = lang;
        localStorage.setItem('innerStrengthLang', lang);
        this.applyTranslations();
        this.updateDashboard(); // Refresh greetings
        this.hapticTick();
        // Update the language label on the toggle button
        const label = document.getElementById('current-lang-label');
        if (label) label.textContent = lang.toUpperCase();
        // Highlight active option
        document.querySelectorAll('.lang-option').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
        });
        // Close menu after selection
        const dd = document.getElementById('lang-dropdown');
        if (dd) dd.classList.remove('open');
    },

    toggleLangMenu() {
        const dd = document.getElementById('lang-dropdown');
        if (dd) dd.classList.toggle('open');
        this.hapticTick();
    },

    submitDetails(event) {
        event.preventDefault();
        const name    = (document.getElementById('detail-name')?.value || '').trim();
        const age     = (document.getElementById('detail-age')?.value || '').trim();
        const gender  = (document.getElementById('detail-gender')?.value || '').trim();
        const city    = (document.getElementById('detail-city')?.value || '').trim();
        const contact = (document.getElementById('detail-contact')?.value || '').trim();

        // Save to localStorage
        const details = { name, age, gender, city, contact, submittedAt: new Date().toISOString() };
        localStorage.setItem('innerStrengthDetails', JSON.stringify(details));
        // Also use name as the app user
        if (name) localStorage.setItem('innerStrengthUser', name);

        this.hapticTick();
        this.updateDashboard();
        // Navigate to the mood-check to start the actual survey flow
        this.navigate('mood-check-page');
    },

    applyTranslations() {
        const langData = translations[this.currentLang];
        if (!langData) return;

        // Translate text content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (langData[key]) {
                el.textContent = langData[key];
            }
        });

        // Translate placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (langData[key]) {
                el.placeholder = langData[key];
            }
        });

        // Update document lang
        document.documentElement.lang = this.currentLang;
    },

    checkAuth() {
        const user = localStorage.getItem('innerStrengthUser');
        if (!user) {
            this.navigate('landing-page');
        } else {
            this.updateDashboard();
            this.navigate('home-page');
        }
    },

    simulateGoogleLogin() {
        this.hapticTick();
        this.processDemoCode();
        this.navigate('setup-page');
    },

    guestLogin() {
        this.hapticTick();
        this.processDemoCode();
        localStorage.setItem('innerStrengthUser', 'Guest');
        this.updateDashboard();
        this.navigate('home-page');
    },

    saveNickname() {
        this.hapticTick();
        const input = document.getElementById('nickname-input');
        const name = input.value.trim() || 'Friend';
        localStorage.setItem('innerStrengthUser', name);
        this.updateDashboard();
        // ROUTE CHANGE: Redirect new users to take assessment immediately
        this.navigate('survey-landing-page');
    },

    logout() {
        this.hapticTick();
        localStorage.removeItem('innerStrengthUser');
        localStorage.removeItem('demoAdminMode');
        this.updateAdminUIVisibility();
        this.navigate('landing-page');
    },

    hapticTick() {
        if (navigator.vibrate) navigator.vibrate(15);
    },

    audioCtx: null,
    playPopSound() {
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        
        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, this.audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioCtx.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
        
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.15);
    },

    sandNoiseSource: null,
    sandGainNode: null,

    startSandSound() {
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        if (this.sandNoiseSource) return;

        const bufferSize = this.audioCtx.sampleRate * 2;
        const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        this.sandNoiseSource = this.audioCtx.createBufferSource();
        this.sandNoiseSource.buffer = buffer;
        this.sandNoiseSource.loop = true;

        const filter = this.audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 800;
        filter.Q.value = 0.5;

        this.sandGainNode = this.audioCtx.createGain();
        this.sandGainNode.gain.value = 0;
        this.sandGainNode.gain.linearRampToValueAtTime(0.4, this.audioCtx.currentTime + 0.1);

        this.sandNoiseSource.connect(filter);
        filter.connect(this.sandGainNode);
        this.sandGainNode.connect(this.audioCtx.destination);

        this.sandNoiseSource.start();
    },

    stopSandSound() {
        if (this.sandGainNode && this.sandNoiseSource) {
            this.sandGainNode.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
            const sourceToStop = this.sandNoiseSource;
            this.sandNoiseSource = null;
            setTimeout(() => {
                sourceToStop.stop();
                sourceToStop.disconnect();
            }, 100);
        }
    },

    asmrAudioCtx: null,
    asmrGainNode: null,
    asmrOscillators: [],
    
    startASMRMusic() {
        if (!this.asmrAudioCtx) {
            this.asmrAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.asmrAudioCtx.state === 'suspended') this.asmrAudioCtx.resume();
        if (this.asmrGainNode) return;

        const ctx = this.asmrAudioCtx;
        
        // Master gain
        this.asmrGainNode = ctx.createGain();
        this.asmrGainNode.gain.value = 0;
        this.asmrGainNode.connect(ctx.destination);
        
        // Fade in to baseline 0.2
        this.asmrGainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 3);

        // Huge Reverb
        const convolver = ctx.createConvolver();
        const length = ctx.sampleRate * 3; // 3 seconds reverb
        const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
        for (let i = 0; i < 2; i++) {
            const channel = impulse.getChannelData(i);
            for (let j = 0; j < length; j++) {
                channel[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / length, 3);
            }
        }
        convolver.buffer = impulse;
        convolver.connect(this.asmrGainNode);

        // Heavenly chord (C major add 9)
        const frequencies = [261.63, 329.63, 392.00, 523.25, 587.33]; // C4, E4, G4, C5, D5
        this.asmrOscillators = [];
        
        frequencies.forEach((freq, i) => {
            // Main tone
            const osc = ctx.createOscillator();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.value = freq;
            
            // Detuned tone for chorus effect
            const detuneOsc = ctx.createOscillator();
            detuneOsc.type = 'sine';
            detuneOsc.frequency.value = freq + (Math.random() * 2 - 1); // slight detune

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 800 + (i * 100);

            const oscGain = ctx.createGain();
            oscGain.gain.value = 0.1; // Soft volume per note
            
            // Slow LFO for volume swelling (breathing effect in the pad itself)
            const lfo = ctx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.value = 0.05 + (i * 0.01);
            const lfoGain = ctx.createGain();
            lfoGain.gain.value = 0.05;
            
            lfo.connect(lfoGain.gain);
            osc.connect(filter);
            detuneOsc.connect(filter);
            filter.connect(oscGain);
            
            // Connect to both direct output and reverb
            oscGain.connect(this.asmrGainNode);
            oscGain.connect(convolver);

            osc.start();
            detuneOsc.start();
            lfo.start();

            this.asmrOscillators.push({osc, detuneOsc, lfo, oscGain, lfoGain, filter});
        });
    },

    stopASMRMusic() {
        if (this.asmrGainNode) {
            const ctx = this.asmrAudioCtx;
            this.asmrGainNode.gain.cancelScheduledValues(ctx.currentTime);
            this.asmrGainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 1);
            
            const oscs = this.asmrOscillators;
            const gainNode = this.asmrGainNode;
            
            this.asmrOscillators = [];
            this.asmrGainNode = null;
            
            setTimeout(() => {
                oscs.forEach(item => {
                    item.osc.stop();
                    item.detuneOsc.stop();
                    item.lfo.stop();
                    item.osc.disconnect();
                    item.detuneOsc.disconnect();
                    item.lfo.disconnect();
                    item.oscGain.disconnect();
                    item.lfoGain.disconnect();
                    item.filter.disconnect();
                });
                gainNode.disconnect();
            }, 1000);
        }
    },

    setMusicVolume(vol, durationSecs) {
        if (this.asmrGainNode && this.asmrAudioCtx) {
            const ctx = this.asmrAudioCtx;
            this.asmrGainNode.gain.cancelScheduledValues(ctx.currentTime);
            this.asmrGainNode.gain.setValueAtTime(this.asmrGainNode.gain.value, ctx.currentTime);
            this.asmrGainNode.gain.linearRampToValueAtTime(vol, ctx.currentTime + durationSecs);
        }
    },

    // Navigation
    navigate(sectionId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        
        // Show target view
        const targetView = document.getElementById(sectionId);
        if (targetView) {
            targetView.classList.add('active');
        }

        if (sectionId === 'login-page' || sectionId === 'setup-page' ||
            sectionId === 'landing-page' || sectionId === 'survey-landing-page' ||
            sectionId === 'details-page') {
            document.body.classList.add('auth-mode');
            // Close lang menu when navigating
            const dd = document.getElementById('lang-dropdown');
            if (dd) dd.classList.remove('open');
        } else {
            document.body.classList.remove('auth-mode');
        }

        // Close any open modals
        this.closeModal();

        // Update nav active states
        this.updateNavActiveStates(sectionId);

        if (sectionId === 'dashboard-page') {
            this.updateDashboard();
        }

        if (sectionId === 'support-hub-page') {
            this.initSupportHub();
        }
        
        if (sectionId === 'profile-page') {
            const user = localStorage.getItem('innerStrengthUser') || 'Guest';
            document.getElementById('profile-name').textContent = user;
        }
        
        // Scroll to top
        window.scrollTo(0, 0);
    },

    updateNavActiveStates(sectionId) {
        const navItems = document.querySelectorAll('.nav-links li, .bottom-nav button');
        navItems.forEach(item => {
            item.classList.remove('active');
            const onClickAttr = item.getAttribute('onclick');
            if (onClickAttr && onClickAttr.includes(`'${sectionId}'`)) {
                item.classList.add('active');
            }
        });
    },

    updateDashboard() {
        const greetingText = document.getElementById('greeting-text');
        const subGreeting = document.getElementById('sub-greeting');
        const homeGreeting = document.getElementById('home-greeting');
        const homeDate = document.getElementById('home-date-string');
        
        const now = new Date();
        const hour = now.getHours();
        const lang = translations[this.currentLang];
        
        let greetingKey = "greet-evening";
        let subKey = "sub-greet-evening";

        if (hour < 12) {
            greetingKey = "greet-morning";
            subKey = "sub-greet-morning";
        } else if (hour < 18) {
            greetingKey = "greet-afternoon";
            subKey = "sub-greet-afternoon";
        }

        let greetingBase = lang[greetingKey] || "Hello";
        let sub = lang[subKey];

        const userName = localStorage.getItem('innerStrengthUser') || 'Friend';
        let formattedGreeting = userName !== 'Guest' ? `${greetingBase}, ${userName}!` : `${greetingBase}!`;

        if (greetingText) greetingText.textContent = formattedGreeting;
        if (subGreeting) subGreeting.textContent = sub;
        
        // New Home Page Binding
        if (homeGreeting) homeGreeting.textContent = formattedGreeting;
        if (homeDate) {
            homeDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        }

        // Calculate & Display Streak (Roughly based on distinct usage dates logged in localDB)
        const streakCountEl = document.getElementById('streak-count');
        if (streakCountEl) {
            const checkins = JSON.parse(localStorage.getItem('dailyMoodCheckins') || '[]');
            // Super simple unique dates streak logic for demo purposes
            const uniqueDates = new Set(checkins.map(c => new Date(c.timestamp).toDateString()));
            const streak = Math.max(1, uniqueDates.size); 
            streakCountEl.textContent = `${streak} Day Streak`;
        }

        // Sync Assessment Visibility (One-time Flow cleanup)
        const hasSurvey = localStorage.getItem('innerStrengthSurveyComplete') === 'true';
        const homeBanner = document.getElementById('home-assessment-banner');
        const sideNavBtn = document.getElementById('nav-item-assessment');
        
        if (homeBanner) homeBanner.style.display = hasSurvey ? 'none' : 'block';
        if (sideNavBtn) sideNavBtn.style.display = hasSurvey ? 'none' : 'flex';

        // Sync Daily Check-in Widget State
        const lastDate = localStorage.getItem('lastDailyCheckinDate');
        const todayStr = new Date().toDateString();
        const checkedInToday = lastDate === todayStr;

        const widgetActive = document.getElementById('checkin-widget-content');
        const widgetDone = document.getElementById('checkin-widget-complete');
        
        if (widgetActive && widgetDone) {
            widgetActive.style.display = checkedInToday ? 'none' : 'block';
            widgetDone.style.display = checkedInToday ? 'block' : 'none';
        }
    },

    selectMood(mood) {
        this.currentMood = mood;
        console.log(`Mood selected: ${mood}`);
        this.startSurvey();
    },

    // Adaptive Survey Logic
    surveyQuestions: [
        { id: 1, key: 'q-stressed', icon: 'psychology' },
        { id: 2, key: 'q-sad', icon: 'sentiment_very_dissatisfied' },
        { id: 3, key: 'q-overthink', icon: 'mindfulness' },
        { id: 4, key: 'q-tired', icon: 'battery_low' },
        { id: 5, key: 'q-avoid', icon: 'person_off' }
    ],
    
    surveyState: {
        currentIndex: 0,
        score: 0,
        results: []
    },

    startSurvey() {
        this.surveyState = {
            currentIndex: 0,
            score: 0,
            results: []
        };
        this.navigate('survey-page');
        this.renderQuestion();
    },

    renderQuestion() {
        const container = document.getElementById('survey-question-container');
        const question = this.surveyQuestions[this.surveyState.currentIndex];
        const lang = translations[this.currentLang];
        
        // Update progress bar
        const progress = ((this.surveyState.currentIndex) / this.surveyQuestions.length) * 100;
        document.getElementById('survey-progress-bar').style.width = `${progress}%`;

        container.classList.remove('animate');
        void container.offsetWidth; // Trigger reflow
        container.classList.add('animate');

        container.innerHTML = `
            <span class="material-symbols-outlined" style="font-size: 4rem; color: var(--primary-blue); margin-bottom: 1rem;">${question.icon}</span>
            <h2>${lang[question.key]}</h2>
            <div class="survey-options">
                <button class="survey-btn" onclick="app.submitAnswer(2)">
                    <span class="material-symbols-outlined">check_circle</span>
                    <span>${lang['ans-yes']}</span>
                </button>
                <button class="survey-btn" onclick="app.submitAnswer(1)">
                    <span class="material-symbols-outlined">hourglass_empty</span>
                    <span>${lang['ans-sometimes']}</span>
                </button>
                <button class="survey-btn" onclick="app.submitAnswer(0)">
                    <span class="material-symbols-outlined">cancel</span>
                    <span>${lang['ans-no']}</span>
                </button>
            </div>
            <button class="btn-back" onclick="app.prevQuestion()" style="top: -10px; left: 0;"><span class="material-symbols-outlined">arrow_back</span></button>
        `;
    },

    submitAnswer(points) {
        this.hapticTick();
        this.surveyState.score += points;
        this.surveyState.results.push(points);
        
        if (this.surveyState.currentIndex < this.surveyQuestions.length - 1) {
            this.surveyState.currentIndex++;
            this.renderQuestion();
        } else {
            // Finish survey
            document.getElementById('survey-progress-bar').style.width = `100%`;
            setTimeout(() => this.showResult(), 500);
        }
    },

    prevQuestion() {
        if (this.surveyState.currentIndex > 0) {
            this.surveyState.currentIndex--;
            // Subtract last score
            const lastScore = this.surveyState.results.pop();
            this.surveyState.score -= lastScore;
            this.renderQuestion();
        } else {
            this.navigate('mood-check-page');
        }
    },

    showResult() {
        const score = this.surveyState.score;
        let classification = "";
        let icon = "sentiment_satisfied";

        if (score <= 3) {
            classification = "low";
            icon = "sentiment_satisfied";
        } else if (score <= 7) {
            classification = "medium";
            icon = "sentiment_neutral";
        } else {
            classification = "high";
            icon = "sentiment_very_dissatisfied";
        }

        this.surveyState.classification = classification;
        localStorage.setItem('innerStrengthLastScore', score);
        localStorage.setItem('innerStrengthLastClass', classification);
        // MARK SURVEY AS COMPLETED PERMANENTLY
        localStorage.setItem('innerStrengthSurveyComplete', 'true');
        this.updateDashboard(); // Cleans UI nav instantly

        // ================= NEW: SAVE RESPONSE FOR ANALYTICS =================
        try {
            const detailsStr = localStorage.getItem('innerStrengthDetails');
            const userDetails = detailsStr ? JSON.parse(detailsStr) : {};
            
            const surveyRecord = {
                id: 'SRV-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                timestamp: new Date().toISOString(),
                userId: localStorage.getItem('innerStrengthUser') || 'Guest',
                userName: userDetails.name || 'Anonymous',
                demographics: {
                    age: userDetails.age || 'Unknown',
                    gender: userDetails.gender || 'Not Provided',
                    city: userDetails.city || 'Unknown'
                },
                moodState: this.currentMood || 'Not Selected',
                responses: [...this.surveyState.results],
                score: score,
                riskLevel: classification
            };

            const existingHistory = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
            existingHistory.unshift(surveyRecord); // most recent first
            localStorage.setItem('surveyHistory', JSON.stringify(existingHistory));
            console.log("Survey record securely cached in analytics DB.");
        } catch (e) {
            console.error("Analytics save error:", e);
        }
        // =====================================================================

        document.getElementById('result-icon').textContent = icon;
        this.navigate('survey-result-page');
    },

    followSuggestedPath() {
        const classification = this.surveyState.classification;
        this.hapticTick();

        if (classification === 'low') {
            this.navigate('dashboard-page');
        } else if (classification === 'medium') {
            this.navigate('support-medium-page');
        } else if (classification === 'high') {
            this.navigate('support-high-page');
        }
    },

    playCalmAudio() {
        this.hapticTick();
        if (this.asmrAudioCtx) {
            this.startASMRMusic();
            alert("Playing soothing background audio to help you calm down. Take deep breaths.");
        } else {
            this.startASMRMusic();
            alert("Starting calm audio. Please find a quiet place.");
        }
    },

    // Modal and Features
    openFeature(featureName) {
        const modal = document.getElementById('feature-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalBody = document.getElementById('modal-body');
        
        modalBody.innerHTML = ''; // Clear previous content

        switch(featureName) {
            case 'chatbot':
                modalTitle.textContent = translations[this.currentLang]['modal-chat-title'];
                modalBody.innerHTML = `
                    <div class="chat-container">
                        <div class="chat-history" id="chat-history">
                            <div class="chat-bubble bot">${translations[this.currentLang]['modal-chat-welcome']}</div>
                        </div>
                        <div class="chat-input-area">
                            <input type="text" id="chat-input" placeholder="${translations[this.currentLang]['modal-chat-placeholder']}" onkeypress="if(event.key === 'Enter') app.sendChatMessage()">
                            <button class="btn btn-primary" onclick="app.sendChatMessage()" style="padding: 0.8rem 1.5rem;">${translations[this.currentLang]['modal-chat-send']}</button>
                        </div>
                    </div>
                `;
                break;
            case 'journal':
                modalTitle.textContent = translations[this.currentLang]['modal-journal-title'];
                modalBody.innerHTML = `
                    <div class="journal-area">
                        <p style="color: var(--text-muted); font-size: 0.9rem;">${translations[this.currentLang]['modal-journal-desc']}</p>
                        <textarea class="journal-textarea" id="journal-text" placeholder="${translations[this.currentLang]['modal-journal-placeholder']}"></textarea>
                        <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                            <button class="btn btn-secondary" onclick="document.getElementById('journal-text').value = ''; app.hapticTick()">${translations[this.currentLang]['modal-journal-clear']}</button>
                        </div>
                    </div>
                `;
                break;
            case 'drawing':
                modalTitle.textContent = translations[this.currentLang]['modal-drawing-title'];
                modalBody.innerHTML = `
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">${translations[this.currentLang]['modal-drawing-desc']}</p>
                    <canvas id="drawing-canvas" class="drawing-canvas"></canvas>
                    <div style="display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1rem;">
                        <button class="btn btn-secondary" onclick="app.clearCanvas()">${translations[this.currentLang]['modal-drawing-clear']}</button>
                    </div>
                `;
                setTimeout(() => this.initCanvas(), 100);
                break;
            case 'games':
                app.renderGamesMenu();
                break;
            case 'coping':
                app.renderCopingMenu();
                break;
            case 'community':
                app.renderCommunity();
                break;
            case 'mentors':
                modalTitle.textContent = translations[this.currentLang]['mentor-title'];
                modalBody.innerHTML = `
                    <div class="mentor-item">
                        <div style="width: 50px; height: 50px; background: #eee; border-radius: 50%; display: flex; align-items: center; justify-content: center;"><span class="material-symbols-outlined">person</span></div>
                        <div style="flex: 1;">
                            <h4>${translations[this.currentLang]['mentor-sarah']}</h4>
                            <p style="font-size: 0.8rem; color: var(--text-muted)">${translations[this.currentLang]['mentor-sarah-desc']}</p>
                        </div>
                        <button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.9rem;" onclick="alert('Connection request sent!')">${translations[this.currentLang]['btn-connect']}</button>
                    </div>
                    <div class="mentor-item">
                        <div style="width: 50px; height: 50px; background: #eee; border-radius: 50%; display: flex; align-items: center; justify-content: center;"><span class="material-symbols-outlined">person</span></div>
                        <div style="flex: 1;">
                            <h4>${translations[this.currentLang]['mentor-mark']}</h4>
                            <p style="font-size: 0.8rem; color: var(--text-muted)">${translations[this.currentLang]['mentor-mark-desc']}</p>
                        </div>
                        <button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.9rem;" onclick="alert('Connection request sent!')">${translations[this.currentLang]['btn-connect']}</button>
                    </div>
                `;
                break;
            case 'store':
                modalTitle.textContent = translations[this.currentLang]['store-title'];
                modalBody.innerHTML = `
                    <p style="margin-bottom: 1rem; color: var(--text-muted);">${translations[this.currentLang]['store-desc']}</p>
                    <div class="store-item">
                        <span class="material-symbols-outlined" style="font-size: 2rem; color: var(--accent);">headphones</span>
                        <div style="flex: 1;">
                            <h4>${translations[this.currentLang]['store-item-1']}</h4>
                            <p style="font-size: 0.8rem;">100 pts</p>
                        </div>
                        <button class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.9rem;" onclick="alert('Item unlocked!')">${translations[this.currentLang]['btn-unlock']}</button>
                    </div>
                    <div class="store-item">
                        <span class="material-symbols-outlined" style="font-size: 2rem; color: var(--accent);">menu_book</span>
                        <div style="flex: 1;">
                            <h4>${translations[this.currentLang]['store-item-2']}</h4>
                            <p style="font-size: 0.8rem;">250 pts</p>
                        </div>
                        <button class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.9rem;" onclick="alert('Item unlocked!')">${translations[this.currentLang]['btn-unlock']}</button>
                    </div>
                `;
                break;
            case 'soundscape':
                if (window.soundscapes) {
                    window.soundscapes.render(modalTitle, modalBody);
                }
                break;
        }

        modal.classList.add('active');
    },

    closeModal() {
        document.getElementById('feature-modal').classList.remove('active');
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        if (this.stopBubbleGame) this.stopBubbleGame();
        if (this.stopSandSound) this.stopSandSound();
        if (this.stopASMRMusic) this.stopASMRMusic();
        if (this.stopBreathingLoop) this.stopBreathingLoop();
        if (this.stopThoughtRelease) this.stopThoughtRelease();
        if (window.soundscapes) window.soundscapes.stopAll();
    },

    communityPosts: [
        {
            id: 1,
            author: "Anonymous",
            content: "Taking things one day at a time. Proud of myself for getting out of bed today.",
            likes: 12,
            likedByMe: false,
            replies: []
        },
        {
            id: 2,
            author: "Anonymous",
            content: "Does anyone else feel overwhelmed by simple tasks sometimes?",
            likes: 8,
            likedByMe: false,
            replies: [
                { author: "User123", content: "Yes, all the time. You're not alone!" }
            ]
        }
    ],

    renderCommunity() {
        const modalTitle = document.getElementById('modal-title');
        const modalBody = document.getElementById('modal-body');
        const lang = translations[this.currentLang];
        modalTitle.textContent = lang['comm-title'];
        
        let html = `
            <div style="margin-bottom: 1.5rem; background: var(--card-bg); padding: 1rem; border-radius: 8px;">
                <textarea id="community-input" class="thought-input" placeholder="${lang['comm-placeholder']}" style="min-height: 80px; margin-top: 0;"></textarea>
                <div style="text-align: right;">
                    <button class="btn btn-primary" style="padding: 0.5rem 1rem;" onclick="app.createPost()">${lang['comm-post']}</button>
                </div>
            </div>
            <div id="community-feed" style="display: flex; flex-direction: column; gap: 1rem;">
        `;

        this.communityPosts.forEach(post => {
            let repliesHtml = '';
            post.replies.forEach(reply => {
                repliesHtml += `
                    <div style="margin-top: 0.5rem; padding-left: 1rem; border-left: 2px solid var(--primary-green);">
                        <span style="font-weight: bold; font-size: 0.8rem;">${reply.author === 'You' ? lang['comm-you'] : reply.author}</span>
                        <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0;">${reply.content}</p>
                    </div>
                `;
            });

            const authorName = post.author === 'You' ? lang['comm-you'] : (post.author === 'Anonymous' ? lang['comm-anonymous'] : post.author);

            html += `
                <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.02);">
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                        <span class="material-symbols-outlined" style="color: #ccc;">account_circle</span>
                        <span style="font-weight: bold;">${authorName}</span>
                    </div>
                    <p style="margin-bottom: 1rem;">${post.content}</p>
                    
                    ${repliesHtml}
 
                    <div id="reply-box-${post.id}" style="display: none; margin-top: 1rem; transition: var(--transition);">
                        <input type="text" id="reply-input-${post.id}" placeholder="${lang['comm-placeholder']}" style="width: 100%; padding: 0.8rem; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 0.5rem; font-family: inherit;">
                        <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.9rem;" onclick="app.submitReply(${post.id})">${lang['comm-send-reply']}</button>
                    </div>
 
                    <div style="margin-top: 1rem; display: flex; gap: 1.5rem; color: var(--text-muted); font-size: 0.9rem; border-top: 1px solid #eee; padding-top: 0.8rem;">
                        <span style="cursor: pointer; display: flex; align-items: center; gap: 0.4rem; color: ${post.likedByMe ? 'var(--accent)' : 'inherit'};" onclick="app.likePost(${post.id})">
                            <span class="material-symbols-outlined" style="font-size: 1.2rem; font-variation-settings: 'FILL' ${post.likedByMe ? '1' : '0'}">favorite</span> ${post.likes}
                        </span>
                        <span style="cursor: pointer; display: flex; align-items: center; gap: 0.4rem;" onclick="document.getElementById('reply-box-${post.id}').style.display = document.getElementById('reply-box-${post.id}').style.display === 'none' ? 'block' : 'none'">
                            <span class="material-symbols-outlined" style="font-size: 1.2rem;">chat_bubble</span> ${lang['comm-reply']} (${post.replies.length})
                        </span>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        modalBody.innerHTML = html;
    },

    moderateContent(text) {
        const badWords = ['hate', 'stupid', 'ugly', 'kill', 'die', 'idiot', 'dumb', 'loser'];
        const lowerText = text.toLowerCase();
        for (let word of badWords) {
            if (lowerText.includes(word)) {
                return true;
            }
        }
        return false;
    },

    createPost() {
        const input = document.getElementById('community-input');
        const text = input.value.trim();
        if (!text) return;

        if (this.moderateContent(text)) {
            alert("⚠️ Content Warning: Your message contains language that violates our safe space community guidelines. Please ensure your message is supportive and kind.");
            return;
        }

        const newPost = {
            id: Date.now(),
            author: "You",
            content: text,
            likes: 0,
            replies: [],
            likedByMe: false
        };

        this.communityPosts.unshift(newPost);
        this.renderCommunity();
    },

    likePost(id) {
        const post = this.communityPosts.find(p => p.id === id);
        if (post) {
            if (post.likedByMe) {
                post.likes--;
                post.likedByMe = false;
            } else {
                post.likes++;
                post.likedByMe = true;
            }
            this.renderCommunity();
        }
    },

    submitReply(id) {
        const input = document.getElementById(`reply-input-${id}`);
        const text = input.value.trim();
        if (!text) return;

        if (this.moderateContent(text)) {
            alert("⚠️ Content Warning: Your reply contains language that violates our safe space community guidelines.");
            return;
        }

        const post = this.communityPosts.find(p => p.id === id);
        if (post) {
            post.replies.push({ author: "You", content: text });
            this.renderCommunity();
        }
    },

    renderCopingMenu() {
        const modalTitle = document.getElementById('modal-title');
        modalTitle.textContent = 'Coping Exercises';
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        if (this.stopBreathingLoop) this.stopBreathingLoop();
        if (this.stopASMRMusic) this.stopASMRMusic();

        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr; gap: 1rem;">
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.navigate('breathing-mood-page')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">air</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Interactive Breathing Guide</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Personalized breathing patterns based on your mood.</p>
                        </div>
                    </div>
                </div>
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.openExercise('grounding')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">nature</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Grounding (5-4-3-2-1)</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Bring yourself back to the present moment.</p>
                        </div>
                    </div>
                </div>
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.openExercise('timer')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">timer</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Focus Timer</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Take a 5-minute break to meditate or rest your eyes.</p>
                        </div>
                    </div>
                </div>
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.openExercise('thought')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">edit_note</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Thought Release</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Write down a stressful thought, then let it go.</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    openExercise(type) {
        const modalBody = document.getElementById('modal-body');
        const modalTitle = document.getElementById('modal-title');
        const lang = translations[this.currentLang];
        
        this.hapticTick();
        if (this.startASMRMusic) this.startASMRMusic();

        let content = '';
        const backBtn = `<button class="btn btn-secondary" style="margin-bottom: 1.5rem; padding: 0.5rem 1rem; display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.9rem;" onclick="app.renderCopingMenu()">
            <span class="material-symbols-outlined" style="font-size: 1.2rem;">arrow_back</span> ${lang['btn-back']}
        </button>`;

        if (type === 'breathing') {
            modalTitle.textContent = 'Breathing Exercise';
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <div class="breathing-circle-container">
                        <div class="breathing-circle" id="breathing-circle">Ready</div>
                    </div>
                    <div style="text-align: center; margin-top: 2rem;">
                        <button class="btn btn-primary" id="breathing-btn" onclick="app.startBreathing()">Start Breathing</button>
                    </div>
                </div>
            `;
        } else if (type === 'grounding') {
            modalTitle.textContent = 'Grounding (5-4-3-2-1)';
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <ul class="grounding-list" style="font-size: 1.1rem;">
                        <li><span class="material-symbols-outlined">visibility</span> <span>5</span> things you can see around you</li>
                        <li><span class="material-symbols-outlined">touch_app</span> <span>4</span> things you can physically feel</li>
                        <li><span class="material-symbols-outlined">hearing</span> <span>3</span> things you can hear</li>
                        <li><span class="material-symbols-outlined">local_florist</span> <span>2</span> things you can smell</li>
                        <li><span class="material-symbols-outlined">restaurant</span> <span>1</span> thing you can taste</li>
                    </ul>
                </div>
            `;
        } else if (type === 'timer') {
            modalTitle.textContent = 'Focus Timer';
            this.timerSeconds = 300;
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <div class="timer-display" id="focus-timer">05:00</div>
                    <div style="text-align: center; margin-top: 2rem;">
                        <button class="btn btn-primary" id="timer-btn" onclick="app.toggleTimer()">Start Timer</button>
                    </div>
                </div>
            `;
        } else if (type === 'thought') {
            modalTitle.textContent = 'Thought Release';
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <textarea id="thought-input" class="thought-input" placeholder="What's bothering you right now?"></textarea>
                    <div style="text-align: right; margin-top: 1rem;">
                        <button class="btn btn-secondary" onclick="app.releaseThought()">Let Go</button>
                    </div>
                </div>
            `;
        }

        modalBody.innerHTML = backBtn + content;
    },

    // Feature specifics
    sendChatMessage() {
        const input = document.getElementById('chat-input');
        const text = input.value.trim();
        if (!text) return;

        const history = document.getElementById('chat-history');
        
        // Add user message
        const userMsg = document.createElement('div');
        userMsg.className = 'chat-bubble user';
        userMsg.textContent = text;
        history.appendChild(userMsg);
        
        input.value = '';
        history.scrollTop = history.scrollHeight;

        // Show typing indicator
        const typingMsg = document.createElement('div');
        typingMsg.className = 'chat-bubble bot';
        typingMsg.innerHTML = '<span style="opacity: 0.7;">Typing...</span>';
        history.appendChild(typingMsg);
        history.scrollTop = history.scrollHeight;

        // Analyze input and generate response
        setTimeout(() => {
            history.removeChild(typingMsg);
            
            const botMsg = document.createElement('div');
            botMsg.className = 'chat-bubble bot';
            
            const lowerText = text.toLowerCase();
            let response = "";

            if (lowerText.includes('anxious') || lowerText.includes('anxiety') || lowerText.includes('panic') || lowerText.includes('stress') || lowerText.includes('overwhelmed')) {
                response = "I can hear that you're feeling really overwhelmed right now. It's completely okay to feel this way. I highly recommend trying the 'Breathing Exercise' or 'Grounding' in the Exercises section to help bring your nervous system back to baseline. You're safe here.";
            } else if (lowerText.includes('sad') || lowerText.includes('depressed') || lowerText.includes('down') || lowerText.includes('lonely') || lowerText.includes('alone') || lowerText.includes('cry')) {
                response = "I'm so sorry you're feeling this way. Sadness and loneliness can be incredibly heavy. Please know that you aren't alone. Maybe try writing down your feelings in the 'Private Journal', or visit the 'Community' section to see that others understand what you're going through.";
            } else if (lowerText.includes('angry') || lowerText.includes('frustrated') || lowerText.includes('mad') || lowerText.includes('upset') || lowerText.includes('annoyed')) {
                response = "It makes total sense that you're frustrated. Anger is a valid emotion that tells us when a boundary has been crossed. It might help to release this energy—try the 'Thought Release' exercise to write it out and let it go.";
            } else if (lowerText.includes('tired') || lowerText.includes('sleep') || lowerText.includes('exhausted') || lowerText.includes('burnout')) {
                response = "You sound exhausted. Your body and mind need rest. Please give yourself permission to pause. The 'Focus Timer' can be used as a simple 5-minute meditation timer to just close your eyes and rest. Be gentle with yourself today.";
            } else if (lowerText.includes('hi') || lowerText.includes('hello') || lowerText.includes('hey')) {
                response = "Hello! I'm here to listen. How are you feeling today?";
            } else if (lowerText.includes('thank')) {
                response = "You're very welcome. I'm always here whenever you need a safe space.";
            } else {
                const defaults = [
                    "I hear you. That sounds like a lot to carry. How does that make you feel in your body?",
                    "Thank you for trusting me with this. Do you want to explore this feeling a bit more?",
                    "It takes courage to talk about these things. I'm here for you, take all the time you need.",
                    "That sounds really difficult. Remember that it's okay not to be okay.",
                    "I'm listening. Sometimes just putting thoughts into words can be a good first step."
                ];
                response = defaults[Math.floor(Math.random() * defaults.length)];
            }

            botMsg.textContent = response;
            history.appendChild(botMsg);
            history.scrollTop = history.scrollHeight;
        }, 1500);
    },

    renderGamesMenu() {
        const modalTitle = document.getElementById('modal-title');
        modalTitle.textContent = 'Relaxing Games';
        
        this.stopBubbleGame();
        
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr; gap: 1rem;">
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.openGame('bubble')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">bubble_chart</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Bubble Pop</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Pop floating bubbles to relieve stress.</p>
                        </div>
                    </div>
                </div>
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.openGame('zen')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">spa</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Zen Garden</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Rake the sand to find your center.</p>
                        </div>
                    </div>
                </div>
                <div class="dash-card glass" style="cursor: pointer; padding: 1.5rem;" onclick="app.openGame('thought_release')">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="material-symbols-outlined card-icon" style="font-size: 2.5rem; color: var(--primary-blue);">air</span>
                        <div>
                            <h4 style="margin-bottom: 0.2rem; margin-top: 0;">Thought Release</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">Let go of negative thoughts.</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    openGame(gameId) {
        const modalBody = document.getElementById('modal-body');
        const modalTitle = document.getElementById('modal-title');
        
        let content = '';
        const backBtn = `<button class="btn btn-secondary" style="margin-bottom: 1.5rem; padding: 0.5rem 1rem; display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.9rem;" onclick="app.renderGamesMenu()">
            <span class="material-symbols-outlined" style="font-size: 1.2rem;">arrow_back</span> ${translations[this.currentLang]['btn-back']}
        </button>`;

        if (gameId === 'bubble') {
            modalTitle.textContent = 'Bubble Pop';
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: bold; font-size: 1.2rem;">Score: <span id="bubble-score">0</span></span>
                    </div>
                    <div id="bubble-container" class="bubble-game-container"></div>
                </div>
            `;
            modalBody.innerHTML = backBtn + content;
            this.startBubbleGame();
        } else if (gameId === 'zen') {
            modalTitle.textContent = 'Zen Garden';
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <div style="display: flex; justify-content: flex-end;">
                        <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.9rem;" onclick="app.clearZenCanvas()">Smooth Sand</button>
                    </div>
                    <canvas id="zen-canvas" class="zen-canvas"></canvas>
                </div>
            `;
            modalBody.innerHTML = backBtn + content;
            setTimeout(() => this.initZenCanvas(), 50);
        } else if (gameId === 'thought_release') {
            modalTitle.textContent = 'Thought Release';
            content = `
                <div class="coping-card" style="box-shadow: none; padding: 0; background: transparent;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <span style="font-weight: 500; color: var(--text-muted); font-size: 0.9rem;">Tap negative thoughts to let them go.</span>
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--primary-blue);">Released: <span id="thought-score">0</span></span>
                    </div>
                    <div id="thought-container" class="thought-game-container"></div>
                </div>
            `;
            modalBody.innerHTML = backBtn + content;
            this.startThoughtRelease();
        }
    },

    thoughtInterval: null,
    thoughtScore: 0,
    negativeThoughts: ["stress", "fear", "anxiety", "pressure", "doubt", "worry", "overthinking", "anger", "sadness", "guilt"],
    positiveThoughts: ["peace", "calm", "hope", "love", "joy", "strength", "courage", "clarity", "balance", "light"],

    startThoughtRelease() {
        this.thoughtScore = 0;
        this.stopThoughtRelease(); // ensure clean state
        const container = document.getElementById('thought-container');
        if (!container) return;

        this.thoughtInterval = setInterval(() => {
            this.spawnThought();
        }, 2500);
    },

    spawnThought() {
        const container = document.getElementById('thought-container');
        if (!container) return;

        const isNegative = Math.random() > 0.3; // 70% chance of negative thought
        const wordList = isNegative ? this.negativeThoughts : this.positiveThoughts;
        const word = wordList[Math.floor(Math.random() * wordList.length)];

        const paper = document.createElement('div');
        paper.className = `thought-paper ${isNegative ? 'negative' : 'positive'}`;
        paper.textContent = word;
        
        // Random horizontal position (padding 20px on sides)
        const left = 20 + Math.random() * (container.clientWidth - 100);
        paper.style.left = `${left}px`;

        // Handle click
        paper.onclick = (e) => {
            this.hapticTick();
            if (isNegative) {
                paper.classList.add('burn');
                this.thoughtScore++;
                const scoreEl = document.getElementById('thought-score');
                if (scoreEl) scoreEl.textContent = this.thoughtScore;
                
                // Show floating message
                this.showCalmMessage(e.clientX, e.clientY, container);
                
                setTimeout(() => {
                    if (container.contains(paper)) container.removeChild(paper);
                }, 1500);
            } else {
                paper.classList.add('float');
                setTimeout(() => {
                    if (container.contains(paper)) container.removeChild(paper);
                }, 2000);
            }
        };

        container.appendChild(paper);

        // Remove paper after it falls off screen (10s)
        setTimeout(() => {
            if (container.contains(paper)) container.removeChild(paper);
        }, 10000);
    },

    showCalmMessage(x, y, container) {
        const msgs = ["It's okay to let this go.", "You are safe.", "Breathe out.", "Release it.", "You're doing well."];
        const msg = msgs[Math.floor(Math.random() * msgs.length)];
        
        const popup = document.createElement('div');
        popup.className = 'calm-message-popup';
        popup.textContent = msg;
        
        const rect = container.getBoundingClientRect();
        popup.style.left = `${x - rect.left - 40}px`;
        popup.style.top = `${y - rect.top - 20}px`;
        
        container.appendChild(popup);
        
        setTimeout(() => {
            if (container.contains(popup)) container.removeChild(popup);
        }, 1500);
    },

    stopThoughtRelease() {
        if (this.thoughtInterval) {
            clearInterval(this.thoughtInterval);
            this.thoughtInterval = null;
        }
        const container = document.getElementById('thought-container');
        if (container) container.innerHTML = '';
    },

    bubbleInterval: null,
    bubbleScore: 0,
    
    startBubbleGame() {
        this.bubbleScore = 0;
        const container = document.getElementById('bubble-container');
        if (!container) return;

        this.bubbleInterval = setInterval(() => {
            this.spawnBubble();
        }, 800);
    },

    spawnBubble() {
        const container = document.getElementById('bubble-container');
        if (!container) return;

        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        
        const size = Math.random() * 40 + 30;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        
        const left = Math.random() * (container.clientWidth - size);
        bubble.style.left = `${left}px`;
        
        const duration = Math.random() * 3 + 4;
        bubble.style.animationDuration = `${duration}s`;
        
        bubble.onclick = (e) => {
            e.stopPropagation();
            if (bubble.classList.contains('bubble-pop')) return;
            
            this.playPopSound();
            
            this.bubbleScore++;
            document.getElementById('bubble-score').textContent = this.bubbleScore;
            
            bubble.classList.add('bubble-pop');
            setTimeout(() => {
                if (container.contains(bubble)) {
                    container.removeChild(bubble);
                }
            }, 200);
        };

        container.appendChild(bubble);

        setTimeout(() => {
            if (container.contains(bubble)) {
                container.removeChild(bubble);
            }
        }, duration * 1000);
    },

    stopBubbleGame() {
        if (this.bubbleInterval) {
            clearInterval(this.bubbleInterval);
            this.bubbleInterval = null;
        }
    },

    zenCtx: null,
    isRaking: false,
    zenFadeInterval: null,

    initZenCanvas() {
        const canvas = document.getElementById('zen-canvas');
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        this.zenCtx = canvas.getContext('2d');
        
        if (this.zenFadeInterval) clearInterval(this.zenFadeInterval);
        this.zenFadeInterval = setInterval(() => {
            if (this.zenCtx) {
                this.zenCtx.globalCompositeOperation = 'destination-out';
                this.zenCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
                this.zenCtx.fillRect(0, 0, canvas.width, canvas.height);
                this.zenCtx.globalCompositeOperation = 'lighter';
            }
        }, 50);

        canvas.addEventListener('mousedown', this.startRaking.bind(this));
        canvas.addEventListener('mousemove', this.rake.bind(this));
        canvas.addEventListener('mouseup', this.stopRaking.bind(this));
        canvas.addEventListener('mouseout', this.stopRaking.bind(this));

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent("mousedown", {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent("mousemove", {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            const mouseEvent = new MouseEvent("mouseup", {});
            canvas.dispatchEvent(mouseEvent);
        });
    },

    startRaking(e) {
        this.isRaking = true;
        this.startSandSound();
        this.rake(e);
    },

    rake(e) {
        if (!this.isRaking) return;
        const canvas = document.getElementById('zen-canvas');
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.zenHue = (this.zenHue || 0) + 1.5;
        if (this.zenHue >= 360) this.zenHue = 0;

        this.zenCtx.globalCompositeOperation = 'lighter';
        this.zenCtx.lineWidth = 40;
        this.zenCtx.lineCap = 'round';
        this.zenCtx.lineJoin = 'round';
        this.zenCtx.strokeStyle = `hsla(${this.zenHue}, 100%, 65%, 0.15)`; 
        this.zenCtx.shadowBlur = 30;
        this.zenCtx.shadowColor = `hsl(${this.zenHue}, 100%, 65%)`;
        
        this.zenCtx.lineTo(x, y);
        this.zenCtx.stroke();
        this.zenCtx.beginPath();
        this.zenCtx.moveTo(x, y);

        // Add tiny stars scattered around the cloud
        if (Math.random() > 0.6) {
            this.zenCtx.fillStyle = '#fff';
            this.zenCtx.shadowBlur = 5;
            this.zenCtx.shadowColor = '#fff';
            this.zenCtx.beginPath();
            this.zenCtx.arc(x + (Math.random()-0.5)*80, y + (Math.random()-0.5)*80, Math.random()*1.5, 0, Math.PI*2);
            this.zenCtx.fill();
            this.zenCtx.beginPath();
            this.zenCtx.moveTo(x, y);
        }
    },

    stopRaking() {
        this.isRaking = false;
        this.stopSandSound();
        if (this.zenCtx) {
            this.zenCtx.beginPath();
        }
    },

    clearZenCanvas() {
        const canvas = document.getElementById('zen-canvas');
        if (this.zenCtx && canvas) {
            this.zenCtx.clearRect(0, 0, canvas.width, canvas.height);
        }
    },

    breathingActive: false,
    breathingTimeout1: null,
    breathingTimeout2: null,
    breathingTimeout3: null,

    startBreathing() {
        const btn = document.getElementById('breathing-btn');
        const circle = document.getElementById('breathing-circle');
        if (!btn || !circle) return;

        if (this.breathingActive) {
            this.stopBreathingLoop();
            return;
        }

        this.breathingActive = true;
        btn.textContent = "Stop Breathing";
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
        
        const breatheCycle = () => {
            if (!this.breathingActive) return;

            this.hapticTick();
            circle.textContent = "Breathe In";
            circle.style.transform = "scale(1.5)";
            circle.style.backgroundColor = "var(--primary-blue)";
            
            // Raise volume gradually over 4 seconds
            this.setMusicVolume(0.6, 4);
            
            this.breathingTimeout1 = setTimeout(() => {
                if (!this.breathingActive) return;
                this.hapticTick();
                circle.textContent = "Hold";
                
                this.breathingTimeout2 = setTimeout(() => {
                    if (!this.breathingActive) return;
                    this.hapticTick();
                    circle.textContent = "Breathe Out";
                    circle.style.transform = "scale(1)";
                    circle.style.backgroundColor = "var(--primary-green)";
                    
                    // Fade volume gradually over 8 seconds back to lower level
                    this.setMusicVolume(0.1, 8);

                    this.breathingTimeout3 = setTimeout(() => {
                        if (!this.breathingActive) return;
                        breatheCycle(); // loop continuously
                    }, 8000);
                }, 7000);
            }, 4000);
        };
        
        breatheCycle();
    },

    stopBreathingLoop() {
        this.breathingActive = false;
        clearTimeout(this.breathingTimeout1);
        clearTimeout(this.breathingTimeout2);
        clearTimeout(this.breathingTimeout3);

        const btn = document.getElementById('breathing-btn');
        const circle = document.getElementById('breathing-circle');
        
        if (btn) {
            btn.textContent = "Start Breathing";
            btn.classList.remove('btn-secondary');
            btn.classList.add('btn-primary');
        }
        
        if (circle) {
            circle.textContent = "Ready";
            circle.style.transform = "scale(1)";
            circle.style.backgroundColor = "var(--primary-gradient)";
        }

        // Return to baseline volume gently
        this.setMusicVolume(0.2, 2);
    },

    timerInterval: null,
    timerSeconds: 300,
    
    toggleTimer() {
        const btn = document.getElementById('timer-btn');
        const display = document.getElementById('focus-timer');
        if (!btn || !display) return;

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
            btn.textContent = "Start Timer";
            return;
        }

        btn.textContent = "Pause Timer";
        if (this.timerSeconds <= 0) this.timerSeconds = 300;

        this.timerInterval = setInterval(() => {
            this.timerSeconds--;
            
            const m = Math.floor(this.timerSeconds / 60).toString().padStart(2, '0');
            const s = (this.timerSeconds % 60).toString().padStart(2, '0');
            display.textContent = `${m}:${s}`;

            if (this.timerSeconds <= 0) {
                clearInterval(this.timerInterval);
                this.timerInterval = null;
                btn.textContent = "Start Timer";
                display.textContent = "05:00";
                this.timerSeconds = 300;
                alert("Focus time complete. Great job!");
            }
        }, 1000);
    },

    releaseThought() {
        const input = document.getElementById('thought-input');
        if (!input || !input.value.trim()) return;

        // Add fade out animation
        input.classList.add('fade-out');
        
        setTimeout(() => {
            input.value = '';
            input.classList.remove('fade-out');
            input.placeholder = "Your thought has been released...";
            setTimeout(() => {
                input.placeholder = "What's bothering you right now?";
            }, 3000);
        }, 1500);
    },

    // Canvas logic
    canvasCtx: null,
    isDrawing: false,
    
    initCanvas() {
        const canvas = document.getElementById('drawing-canvas');
        if (!canvas) return;
        
        // Setup resolution
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        
        this.canvasCtx = canvas.getContext('2d');
        this.canvasCtx.lineWidth = 3;
        this.canvasCtx.lineCap = 'round';
        this.canvasCtx.strokeStyle = 'var(--primary-blue)';

        canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        canvas.addEventListener('mousemove', this.draw.bind(this));
        canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        canvas.addEventListener('mouseout', this.stopDrawing.bind(this));
        
        // Touch support
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent("mousedown", {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });
        
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent("mousemove", {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });
        
        canvas.addEventListener('touchend', (e) => {
            const mouseEvent = new MouseEvent("mouseup", {});
            canvas.dispatchEvent(mouseEvent);
        });
    },

    startDrawing(e) {
        this.isDrawing = true;
        this.draw(e);
    },

    draw(e) {
        if (!this.isDrawing) return;
        const canvas = document.getElementById('drawing-canvas');
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.canvasCtx.lineTo(x, y);
        this.canvasCtx.stroke();
        this.canvasCtx.beginPath();
        this.canvasCtx.moveTo(x, y);
    },

    stopDrawing() {
        this.isDrawing = false;
        if(this.canvasCtx) {
            this.canvasCtx.beginPath();
        }
    },

    clearCanvas() {
        const canvas = document.getElementById('drawing-canvas');
        if(this.canvasCtx && canvas) {
            this.canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
            this.hapticTick();
        }
    },

    // Advanced Breathing Feature
    breathingSession: {
        active: false,
        mood: null,
        cycles: 0,
        pattern: null,
        timer: null
    },

    breathingPatterns: {
        stressed: { name: 'Box Breathing', inhale: 4000, hold1: 4000, exhale: 4000, hold2: 4000 },
        overthinking: { name: 'Box Breathing', inhale: 4000, hold1: 4000, exhale: 4000, hold2: 4000 },
        sad: { name: 'Balanced Breathing', inhale: 4000, exhale: 4000 },
        angry: { name: 'Long Exhale Breathing', inhale: 4000, exhale: 8000 },
        calm: { name: 'Gentle Breathing', inhale: 4000, exhale: 4000 }
    },

    selectBreathingMood(mood) {
        this.hapticTick();
        this.breathingSession.mood = mood;
        this.breathingSession.pattern = this.breathingPatterns[mood];
        this.breathingSession.cycles = 0;
        
        document.getElementById('breathing-technique-name').textContent = this.breathingSession.pattern.name;
        document.getElementById('breathing-cycle-counter').textContent = `Cycles: 0`;
        document.getElementById('breathing-phase-text').textContent = 'Ready';
        document.getElementById('breathing-encouragement').textContent = '';
        
        const circle = document.getElementById('main-breathing-circle');
        if (circle) {
            circle.style.transform = 'scale(1)';
            circle.style.transition = 'transform 1s ease-in-out';
        }
        
        this.navigate('breathing-session-page');
    },

    toggleBreathingSession() {
        const btn = document.getElementById('breathing-session-btn');
        if (this.breathingSession.active) {
            this.stopBreathingSession();
            btn.textContent = 'Start';
        } else {
            this.startBreathingSession();
            btn.textContent = 'Stop';
        }
    },

    startBreathingSession() {
        if (this.breathingSession.active) return;
        this.breathingSession.active = true;
        this.runBreathingCycle();
    },

    runBreathingCycle() {
        if (!this.breathingSession.active) return;
        
        const pattern = this.breathingSession.pattern;
        const circle = document.getElementById('main-breathing-circle');
        const phaseText = document.getElementById('breathing-phase-text');
        const cycleCounter = document.getElementById('breathing-cycle-counter');
        const encouragement = document.getElementById('breathing-encouragement');

        const stepInhale = () => {
            if (!this.breathingSession.active) return;
            this.hapticTick();
            if (phaseText) phaseText.textContent = 'Inhale...';
            if (circle) {
                circle.style.transition = `transform ${pattern.inhale}ms ease-in-out`;
                circle.style.transform = 'scale(1.6)';
            }
            
            this.breathingSession.timer = setTimeout(() => {
                if (pattern.hold1) stepHold1();
                else stepExhale();
            }, pattern.inhale);
        };

        const stepHold1 = () => {
            if (!this.breathingSession.active) return;
            if (phaseText) phaseText.textContent = 'Hold...';
            this.breathingSession.timer = setTimeout(stepExhale, pattern.hold1);
        };

        const stepExhale = () => {
            if (!this.breathingSession.active) return;
            this.hapticTick();
            if (phaseText) phaseText.textContent = 'Exhale...';
            if (circle) {
                circle.style.transition = `transform ${pattern.exhale}ms ease-in-out`;
                circle.style.transform = 'scale(1)';
            }
            
            this.breathingSession.timer = setTimeout(() => {
                if (pattern.hold2) stepHold2();
                else finishCycle();
            }, pattern.exhale);
        };

        const stepHold2 = () => {
            if (!this.breathingSession.active) return;
            if (phaseText) phaseText.textContent = 'Hold...';
            this.breathingSession.timer = setTimeout(finishCycle, pattern.hold2);
        };

        const finishCycle = () => {
            if (!this.breathingSession.active) return;
            this.breathingSession.cycles++;
            if (cycleCounter) cycleCounter.textContent = `Cycles: ${this.breathingSession.cycles}`;
            
            if (this.breathingSession.cycles === 3) {
                if (encouragement) encouragement.textContent = "You’re doing well";
            }
            
            stepInhale();
        };

        stepInhale();
    },

    stopBreathingSession() {
        this.breathingSession.active = false;
        if (this.breathingSession.timer) clearTimeout(this.breathingSession.timer);
        
        const circle = document.getElementById('main-breathing-circle');
        const phaseText = document.getElementById('breathing-phase-text');
        const btn = document.getElementById('breathing-session-btn');
        
        if (circle) {
            circle.style.transition = 'transform 1s ease-in-out';
            circle.style.transform = 'scale(1)';
        }
        if (phaseText) phaseText.textContent = 'Ready';
        if (btn) btn.textContent = 'Start';

        this.navigate('breathing-mood-page');
    },

    // Support Access Hub Data
    supportProviders: [
        {
            id: 1,
            name: "Mind Care Foundation NGO",
            category: "ngo",
            state: "Karnataka",
            city: "Bangalore",
            area: "Jayanagar",
            cost: "free",
            contact: "+91 80 2656 4444",
            description: "Free psychiatric counseling and sliding-scale psychotherapy. Provides regular group check-ins and free stress assessment camps.",
            verified: true
        },
        {
            id: 2,
            name: "AASRA Support Group",
            category: "ngo",
            state: "Maharashtra",
            city: "Mumbai",
            area: "Bandra",
            cost: "free",
            contact: "+91 98204 66726",
            description: "24/7 crisis support and face-to-face volunteer counseling for emotional distress and trauma recovery.",
            verified: true
        },
        {
            id: 3,
            name: "Sneha India Counseling Service",
            category: "counselor",
            state: "Tamil Nadu",
            city: "Chennai",
            area: "Adyar",
            cost: "free",
            contact: "+91 44 2464 0050",
            description: "Confidential volunteer emotional support, distress counseling, and follow-up guidance.",
            verified: true
        },
        {
            id: 4,
            name: "Tele MANAS National Service",
            category: "tele",
            state: "All States",
            city: "Teletherapy",
            area: "Online",
            cost: "free",
            contact: "14416",
            description: "24/7 Free teletherapy support from clinical psychologists, managed by NIMHANS.",
            verified: true
        },
        {
            id: 5,
            name: "Prerna Low-Cost Wellness Center",
            category: "therapy",
            state: "Karnataka",
            city: "Bangalore",
            area: "Indiranagar",
            cost: "low",
            contact: "+91 98765 43210",
            description: "Private therapy starting at ₹300 per session with certified psychologists.",
            verified: true
        },
        {
            id: 6,
            name: "Maitri Mental Health Center",
            category: "therapy",
            state: "Maharashtra",
            city: "Pune",
            area: "Shivajinagar",
            cost: "free",
            contact: "+91 20 2565 1234",
            description: "Charity-run clinical counseling, physical wellness checkups, and stress assessment.",
            verified: true
        },
        {
            id: 7,
            name: "Hope Tele-Coping Network",
            category: "tele",
            state: "Delhi",
            city: "Delhi NCR",
            area: "Online",
            cost: "low",
            contact: "contact@hopemh.org",
            description: "Online video consultations with verified therapists starting at ₹250 per session.",
            verified: true
        }
    ],

    events: [
        {
            id: 101,
            title: "Offline Stress Release & Diagnostics Camp",
            organizer: "Inner Strength NGO & Hope Charity",
            state: "Karnataka",
            city: "Bangalore",
            area: "Jayanagar Community Hall",
            date: "May 15, 2026",
            time: "10:00 AM - 4:00 PM",
            desc: "Free medical counseling, ASMR guided breathing workshops, stress assessment, and free booklets.",
            registered: false
        },
        {
            id: 102,
            title: "Mental Health Awareness Pop-up Camp",
            organizer: "Sneha Chennai Charity",
            state: "Tamil Nadu",
            city: "Chennai",
            area: "Adyar Public Library",
            date: "May 22, 2026",
            time: "11:00 AM - 5:00 PM",
            desc: "One-on-one volunteer mental wellness counseling, anxiety assessments, and group therapy sessions.",
            registered: false
        },
        {
            id: 103,
            title: "Peer-to-Peer Support Group Gathering",
            organizer: "Mumbai Mind Club",
            state: "Maharashtra",
            city: "Mumbai",
            area: "Bandra Beach Park",
            date: "May 28, 2026",
            time: "4:00 PM - 6:00 PM",
            desc: "Relaxing group circle in nature. Bring your worries, let them go with guided thought-release.",
            registered: false
        }
    ],

    initSupportHub() {
        this.updateCityOptions();
        this.renderEvents();
        this.renderFollowups();
        this.initCalculator();
    },

    switchHubTab(tabName) {
        this.hapticTick();
        document.querySelectorAll('.hub-tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.hub-tab-content').forEach(content => content.classList.remove('active'));

        const targetBtn = document.getElementById(`btn-tab-${tabName}`);
        const targetContent = document.getElementById(`hub-tab-${tabName}`);
        if (targetBtn) targetBtn.classList.add('active');
        if (targetContent) targetContent.classList.add('active');
    },

    updateCityOptions() {
        const stateSelect = document.getElementById('match-state');
        const citySelect = document.getElementById('match-city');
        if (!stateSelect || !citySelect) return;

        const state = stateSelect.value;
        citySelect.innerHTML = '';

        let cities = [];
        if (state === 'Karnataka') cities = ['Bangalore', 'Mysore', 'Mangalore'];
        else if (state === 'Maharashtra') cities = ['Mumbai', 'Pune', 'Nagpur'];
        else if (state === 'Delhi') cities = ['Delhi NCR', 'Noida', 'Gurugram'];
        else if (state === 'Tamil Nadu') cities = ['Chennai', 'Coimbatore', 'Madurai'];
        else if (state === 'Telangana') cities = ['Hyderabad', 'Warangal'];

        cities.forEach(city => {
            const opt = document.createElement('option');
            opt.value = city;
            opt.textContent = city;
            citySelect.appendChild(opt);
        });
    },

    findSupportMatches() {
        this.hapticTick();
        const need = document.getElementById('match-need').value;
        const state = document.getElementById('match-state').value;
        const city = document.getElementById('match-city').value;
        const cost = document.getElementById('match-cost').value;

        const resultsContainer = document.getElementById('match-results');
        const cardsGrid = document.getElementById('match-cards-grid');

        if (!resultsContainer || !cardsGrid) return;

        // Perform smart matching logic
        const matches = this.supportProviders.filter(provider => {
            const matchesNeed = provider.category === need || provider.category === 'all';
            const matchesState = provider.state === state || provider.state === 'All States';
            const matchesCity = provider.city === city || provider.city === 'Teletherapy';
            const matchesCost = cost === 'all' || provider.cost === cost;
            return matchesNeed && matchesState && (matchesCity || provider.category === 'tele');
        });

        // If no strict match, fallback to any of the same category and state
        let finalMatches = matches;
        if (finalMatches.length === 0) {
            finalMatches = this.supportProviders.filter(provider => {
                return provider.category === need && (provider.state === state || provider.state === 'All States');
            });
        }

        cardsGrid.innerHTML = '';
        if (finalMatches.length === 0) {
            cardsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: rgba(255,255,255,0.5); border-radius: 12px;">
                    <span class="material-symbols-outlined" style="font-size: 3.5rem; color: var(--text-muted);">sentiment_dissatisfied</span>
                    <h4 style="margin-top: 1rem;">No direct local matches found</h4>
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.5rem;">We couldn't find a provider in ${city} for this specific category. Try selecting "Teletherapy Support" or check "Any Preference".</p>
                </div>
            `;
        } else {
            finalMatches.forEach(provider => {
                const card = document.createElement('div');
                card.className = 'matched-card';
                card.innerHTML = `
                    <div>
                        <div class="card-tag ${provider.cost === 'free' ? 'free' : 'low'}">${provider.cost === 'free' ? 'Free / Charitable' : 'Low Cost'}</div>
                        ${provider.verified ? `<div class="card-verified-badge"><span class="material-symbols-outlined">verified</span> Verified Program</div>` : ''}
                        <h4 style="font-size: 1.2rem; margin-bottom: 0.5rem; color: var(--text-main); padding-right: 4rem;">${provider.name}</h4>
                        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.8rem; display: flex; align-items: center; gap: 0.3rem;">
                            <span class="material-symbols-outlined" style="font-size: 1rem;">location_on</span> ${provider.area}, ${provider.city}, ${provider.state}
                        </p>
                        <p style="font-size: 0.9rem; line-height: 1.4; color: var(--text-muted);">${provider.description}</p>
                    </div>
                    <div style="margin-top: 1.5rem; display: flex; gap: 0.8rem;">
                        <a href="tel:${provider.contact}" class="btn btn-secondary" style="flex: 1; padding: 0.6rem; font-size: 0.85rem; border-radius: 20px; display: flex; align-items: center; justify-content: center; gap: 0.3rem; text-decoration: none;">
                            <span class="material-symbols-outlined" style="font-size: 1.1rem;">call</span> Call
                        </a>
                        <button class="btn btn-primary" onclick="alert('Appointment consultation request submitted successfully! They will contact you shortly.')" style="flex: 1.5; padding: 0.6rem; font-size: 0.85rem; border-radius: 20px;">
                            Book Consultation
                        </button>
                    </div>
                `;
                cardsGrid.appendChild(card);
            });
        }

        resultsContainer.style.display = 'block';
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    },

    renderEvents() {
        const grid = document.getElementById('events-grid');
        if (!grid) return;

        grid.innerHTML = '';
        this.events.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            
            const isRegistered = this.isRegisteredForEvent(event.id);

            card.innerHTML = `
                <div>
                    <div class="card-tag camp">CAMP / EVENT</div>
                    <h4 style="font-size: 1.2rem; margin-bottom: 0.5rem; color: var(--text-main); padding-right: 4rem;">${event.title}</h4>
                    <p style="font-size: 0.85rem; color: var(--primary-blue); font-weight: 600; margin-bottom: 0.8rem; display: flex; align-items: center; gap: 0.3rem;">
                        <span class="material-symbols-outlined" style="font-size: 1.1rem;">calendar_month</span> ${event.date} | ${event.time}
                    </p>
                    <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.8rem; display: flex; align-items: center; gap: 0.3rem;">
                        <span class="material-symbols-outlined" style="font-size: 1rem;">location_on</span> ${event.area}, ${event.city}
                    </p>
                    <p style="font-size: 0.9rem; line-height: 1.4; color: var(--text-muted);">${event.desc}</p>
                </div>
                <div style="margin-top: 1.5rem;">
                    <button class="btn w-100 ${isRegistered ? 'btn-secondary' : 'btn-primary'}" onclick="app.registerForEvent(${event.id})" style="padding: 0.7rem; font-size: 0.9rem; border-radius: 25px;">
                        ${isRegistered ? '✓ Registered' : 'Register Now'}
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    isRegisteredForEvent(id) {
        const list = JSON.parse(localStorage.getItem('innerStrengthRegistrations') || '[]');
        return list.includes(id);
    },

    registerForEvent(id) {
        this.hapticTick();
        let list = JSON.parse(localStorage.getItem('innerStrengthRegistrations') || '[]');
        
        if (list.includes(id)) {
            list = list.filter(item => item !== id);
            localStorage.setItem('innerStrengthRegistrations', JSON.stringify(list));
            alert("Registration cancelled successfully.");
        } else {
            list.push(id);
            localStorage.setItem('innerStrengthRegistrations', JSON.stringify(list));
            
            const event = this.events.find(e => e.id === id) || this.supportProviders.find(p => p.id === id);
            const title = event ? event.title || event.name : "Camp Support Session";
            
            alert(`🎉 Success! You have successfully registered for: \n"${title}"\n\nConfirmation Barcode Code: IS-${Math.floor(Math.random()*900000 + 100000)}. \nWe've scheduled automatic follow-up check-ins.`);
        }

        this.renderEvents();
        this.renderFollowups();
    },

    renderFollowups() {
        const container = document.getElementById('followups-list');
        if (!container) return;

        const regIds = JSON.parse(localStorage.getItem('innerStrengthRegistrations') || '[]');
        
        if (regIds.length === 0) {
            container.innerHTML = `<p style="color: var(--text-muted); font-style: italic; font-size: 0.9rem;">You have not registered for any upcoming camps or events yet.</p>`;
            return;
        }

        container.innerHTML = '';
        regIds.forEach(id => {
            const event = this.events.find(e => e.id === id);
            if (event) {
                const item = document.createElement('div');
                item.className = 'followup-item';
                item.innerHTML = `
                    <div>
                        <h4>${event.title}</h4>
                        <p style="color: var(--primary-blue); font-weight: 500;">Date: ${event.date} | ${event.time}</p>
                        <p style="font-size: 0.8rem; color: var(--text-muted);">Scheduled Follow-up check-in: 1 day after event</p>
                    </div>
                    <button class="btn-close" onclick="app.registerForEvent(${event.id})" title="Cancel Registration" style="color: var(--accent);"><span class="material-symbols-outlined">delete</span></button>
                `;
                container.appendChild(item);
            }
        });
    },

    submitAdminListing(e) {
        e.preventDefault();
        this.hapticTick();

        const orgName = document.getElementById('admin-org-name').value;
        const category = document.getElementById('admin-category').value;
        const state = document.getElementById('admin-state').value;
        const city = document.getElementById('admin-city').value;
        const cost = document.getElementById('admin-cost').value;
        const contact = document.getElementById('admin-contact').value;
        const desc = document.getElementById('admin-desc').value;

        const engine = document.getElementById('compliance-engine');
        if (!engine) return;

        engine.style.display = 'block';
        engine.scrollIntoView({ behavior: 'smooth' });

        const stepDoc = document.getElementById('step-doc');
        const stepLicense = document.getElementById('step-license');
        const stepApprove = document.getElementById('step-approve');

        // Reset step states
        [stepDoc, stepLicense, stepApprove].forEach(el => {
            const icon = el.querySelector('.material-symbols-outlined');
            icon.textContent = 'pending';
            icon.className = 'material-symbols-outlined pending';
        });

        // Run automated verification mock process
        setTimeout(() => {
            stepDoc.querySelector('.material-symbols-outlined').textContent = 'check_circle';
            stepDoc.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined done';
            this.hapticTick();
            
            setTimeout(() => {
                stepLicense.querySelector('.material-symbols-outlined').textContent = 'check_circle';
                stepLicense.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined done';
                this.hapticTick();

                setTimeout(() => {
                    stepApprove.querySelector('.material-symbols-outlined').textContent = 'check_circle';
                    stepApprove.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined done';
                    this.hapticTick();

                    // Push verified org into DB
                    const newProvider = {
                        id: Date.now(),
                        name: orgName,
                        category: category,
                        state: state,
                        city: city,
                        area: city,
                        cost: cost,
                        contact: contact,
                        description: desc,
                        verified: true
                    };
                    this.supportProviders.push(newProvider);
                    
                    alert(`🎉 Automated compliance check succeeded! \n\n"${orgName}" has been officially listed, badged, and published in the support directory matcher.`);
                    
                    document.getElementById('admin-listing-form').reset();
                    engine.style.display = 'none';
                    this.switchHubTab('matcher');
                }, 1500);
            }, 1500);
        }, 1500);
    },

    toggleStealthMode() {
        this.hapticTick();
        const calc = document.getElementById('safety-calculator');
        if (calc) {
            calc.classList.add('active');
            // Mute everything immediately for maximum privacy
            this.stopASMRMusic();
            this.stopBreathingLoop();
            this.stopSandSound();
            this.stopBubbleGame();
            this.closeModal();
        }
    },

    // Fully Functional Math Calculator for Stealth Mode Disguise
    calcState: {
        displayValue: '0',
        firstOperand: null,
        waitingForSecondOperand: false,
        operator: null
    },

    initCalculator() {
        const keys = document.querySelector('.calc-keys');
        if (!keys) return;

        // Clear existing listeners by replacing the element
        const newKeys = keys.cloneNode(true);
        keys.parentNode.replaceChild(newKeys, keys);

        newKeys.addEventListener('click', (event) => {
            const { target } = event;
            if (!target.matches('button')) return;

            this.hapticTick();
            const value = target.textContent;

            if (value === 'C') {
                this.calcClear();
            } else if (value === '+/-') {
                this.calcToggleSign();
            } else if (value === '%') {
                this.calcPercentage();
            } else if (['+', '-', '×', '÷'].includes(value)) {
                this.calcHandleOperator(value);
            } else if (value === '=') {
                this.calcEvaluate();
            } else {
                this.calcInputDigit(value);
            }

            this.calcUpdateDisplay();
        });
    },

    calcInputDigit(digit) {
        const { displayValue, waitingForSecondOperand } = this.calcState;

        if (waitingForSecondOperand) {
            this.calcState.displayValue = digit;
            this.calcState.waitingForSecondOperand = false;
        } else {
            this.calcState.displayValue = displayValue === '0' ? digit : displayValue + digit;
        }

        // Secret code to exit the calculator disguise!
        if (this.calcState.displayValue === '0000' || this.calcState.displayValue === '911') {
            document.getElementById('safety-calculator').classList.remove('active');
            this.calcClear();
        }
    },

    calcClear() {
        this.calcState.displayValue = '0';
        this.calcState.firstOperand = null;
        this.calcState.waitingForSecondOperand = false;
        this.calcState.operator = null;
    },

    calcToggleSign() {
        this.calcState.displayValue = (parseFloat(this.calcState.displayValue) * -1).toString();
    },

    calcPercentage() {
        this.calcState.displayValue = (parseFloat(this.calcState.displayValue) / 100).toString();
    },

    calcHandleOperator(nextOperator) {
        const { firstOperand, displayValue, operator } = this.calcState;
        const inputValue = parseFloat(displayValue);

        if (operator && this.calcState.waitingForSecondOperand) {
            this.calcState.operator = nextOperator;
            return;
        }

        if (firstOperand === null && !isNaN(inputValue)) {
            this.calcState.firstOperand = inputValue;
        } else if (operator) {
            const result = this.calcCalculate(firstOperand, inputValue, operator);
            this.calcState.displayValue = `${parseFloat(result.toFixed(7))}`;
            this.calcState.firstOperand = result;
        }

        this.calcState.waitingForSecondOperand = true;
        this.calcState.operator = nextOperator;
    },

    calcCalculate(firstOperand, secondOperand, operator) {
        if (operator === '+') return firstOperand + secondOperand;
        if (operator === '-') return firstOperand - secondOperand;
        if (operator === '×') return firstOperand * secondOperand;
        if (operator === '÷') return firstOperand / secondOperand;
        return secondOperand;
    },

    calcEvaluate() {
        const { firstOperand, displayValue, operator } = this.calcState;
        const inputValue = parseFloat(displayValue);

        if (operator && firstOperand !== null) {
            const result = this.calcCalculate(firstOperand, inputValue, operator);
            this.calcState.displayValue = `${parseFloat(result.toFixed(7))}`;
            this.calcState.firstOperand = null;
            this.calcState.operator = null;
            this.calcState.waitingForSecondOperand = false;
        } else if (displayValue === '0' || displayValue === '') {
            // Secret gesture: clicking '=' with blank or '0' hides the calculator
            document.getElementById('safety-calculator').classList.remove('active');
        }
    },

    calcUpdateDisplay() {
        const display = document.getElementById('calc-display');
        if (display) display.textContent = this.calcState.displayValue;
    },

    // ================= ANALYTICS & ADMIN PORTAL LOGIC =================
    chartInstances: {},
    
    checkAdminAuth() {
        const isAdmin = localStorage.getItem('demoAdminMode') === 'true';
        if (isAdmin) {
            this.navigate('admin-analytics-page');
            this.initAnalytics();
        } else {
            alert("Access Denied. Please log in using valid Demo Access Code credentials.");
        }
    },

    generateMockAnalyticsData() {
        const existing = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
        if (existing.length > 2) return; // Only generate if empty
        
        console.log("Seeding sample data for demonstration...");
        const risks = ['low', 'medium', 'high'];
        const moods = ['Happy', 'Sad', 'Stressed', 'Neutral', 'Angry'];
        const cities = ['Bangalore', 'Delhi', 'Mumbai', 'Chennai', 'Pune'];
        const names = ['Alice', 'Rahul', 'Priya', 'Sam', 'Vikram', 'Neha', 'Deepa', 'Raj'];
        const genders = ['male', 'female', 'other'];
        
        const mockData = [];
        for (let i = 0; i < 15; i++) {
            const d = new Date();
            d.setDate(d.getDate() - Math.floor(Math.random() * 10));
            const mockScore = Math.floor(Math.random() * 10);
            const rLevel = mockScore <= 3 ? 'low' : (mockScore <= 7 ? 'medium' : 'high');
            
            mockData.push({
                id: 'SRV-MOCK' + i,
                timestamp: d.toISOString(),
                userId: names[i % names.length],
                userName: names[i % names.length],
                demographics: {
                    age: 18 + Math.floor(Math.random() * 30),
                    gender: genders[i % 3],
                    city: cities[i % 5]
                },
                moodState: moods[Math.floor(Math.random() * moods.length)],
                responses: [2,1,0,1,Math.floor(Math.random() * 2)],
                score: mockScore,
                riskLevel: rLevel
            });
        }
        localStorage.setItem('surveyHistory', JSON.stringify(mockData));
    },

    initAnalytics() {
        this.generateMockAnalyticsData();
        this.refreshAnalytics();
    },

    refreshAnalytics() {
        const allData = JSON.parse(localStorage.getItem('surveyHistory') || '[]').map(item => {
            item.demographics = item.demographics || { gender: 'unknown', age: 'N/A', city: 'Unknown' };
            item.userName = item.userName || item.userId || 'Guest';
            item.moodState = item.moodState || 'N/A';
            return item;
        });
        
        // Apply Filters
        const riskFilter = document.getElementById('filter-risk').value;
        const genderFilter = document.getElementById('filter-gender').value;
        const cityFilter = document.getElementById('filter-city').value.toLowerCase();
        const queryFilter = document.getElementById('filter-query').value.toLowerCase();

        const filteredData = allData.filter(item => {
            const matchesRisk = riskFilter === 'all' || item.riskLevel === riskFilter;
            const matchesGender = genderFilter === 'all' || item.demographics.gender === genderFilter;
            const matchesCity = !cityFilter || item.demographics.city.toLowerCase().includes(cityFilter);
            const matchesQuery = !queryFilter || 
                                item.userId.toLowerCase().includes(queryFilter) || 
                                item.id.toLowerCase().includes(queryFilter);
            return matchesRisk && matchesGender && matchesCity && matchesQuery;
        });

        this.currentFilteredData = filteredData; // store for export
        this.updateKPIs(filteredData);
        this.renderAnalyticsTable(filteredData);
        this.renderCharts(filteredData);
    },

    updateKPIs(data) {
        const total = data.length;
        const highRisks = data.filter(d => d.riskLevel === 'high').length;
        const totalScore = data.reduce((acc, curr) => acc + curr.score, 0);
        const avg = total > 0 ? (totalScore / total).toFixed(1) : "0.0";
        
        document.getElementById('stat-total-surveys').textContent = total;
        document.getElementById('stat-high-risk').textContent = highRisks;
        document.getElementById('stat-avg-score').textContent = avg;
        
        document.getElementById('table-count').textContent = `Found ${total} entries`;
    },

    renderAnalyticsTable(data) {
        const tbody = document.getElementById('analytics-table-body');
        const emptyMsg = document.getElementById('no-data-msg');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            emptyMsg.style.display = 'block';
            return;
        }
        emptyMsg.style.display = 'none';

        data.forEach(entry => {
            const date = new Date(entry.timestamp).toLocaleDateString('en-GB', {hour:'2-digit', minute:'2-digit'});
            const riskBadgeClass = entry.riskLevel === 'high' ? '#FFF1F2; color: #e11d48;' : (entry.riskLevel === 'medium' ? '#FEF3C7; color: #d97706;' : '#F0FDF4; color: #16a34a;');
            const riskLabel = entry.riskLevel.toUpperCase();
            
            const row = document.createElement('tr');
            row.style.borderBottom = '1px solid #EDF2F7';
            row.innerHTML = `
                <td style="padding: 1rem; font-size: 0.9rem; color: #64748B;">${date}</td>
                <td style="padding: 1rem; font-weight: 600;">${entry.userName} <br/><span style="font-weight: normal; font-size: 0.75rem; color: #94A3B8;">${entry.id}</span></td>
                <td style="padding: 1rem; font-size: 0.9rem;">${entry.demographics.gender}, Age ${entry.demographics.age}<br/><span style="color: #64748B;">${entry.demographics.city}</span></td>
                <td style="padding: 1rem;"><span style="font-size: 0.85rem; background: #f1f5f9; padding: 4px 8px; border-radius: 4px;">${entry.moodState}</span></td>
                <td style="padding: 1rem; font-weight: bold;">${entry.score} / 10</td>
                <td style="padding: 1rem;">
                    <span style="padding: 0.4rem 0.8rem; border-radius: 6px; font-size: 0.75rem; font-weight: 700; background: ${riskBadgeClass}">
                        ${riskLabel}
                    </span>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    renderCharts(data) {
        // Destroy previous instances to avoid redraw collisions
        if (this.chartInstances.risk) this.chartInstances.risk.destroy();
        if (this.chartInstances.trends) this.chartInstances.trends.destroy();

        const ctxRisk = document.getElementById('chart-risk-distribution')?.getContext('2d');
        const ctxTrends = document.getElementById('chart-trends')?.getContext('2d');
        if (!ctxRisk || !ctxTrends) return;

        // Aggregate Data for Doughnut Chart (Risk Levels)
        const riskCounts = { low: 0, medium: 0, high: 0 };
        data.forEach(d => { riskCounts[d.riskLevel]++; });

        this.chartInstances.risk = new Chart(ctxRisk, {
            type: 'doughnut',
            data: {
                labels: ['Low Risk', 'Moderate', 'High Risk'],
                datasets: [{
                    data: [riskCounts.low, riskCounts.medium, riskCounts.high],
                    backgroundColor: ['#86efac', '#fcd34d', '#fca5a5'],
                    hoverOffset: 4,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });

        // Aggregate Data for Time Series Chart
        const dateCounts = {};
        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dateCounts[dStr] = 0;
        }

        data.forEach(d => {
            const dStr = new Date(d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (dateCounts[dStr] !== undefined) {
                dateCounts[dStr]++;
            }
        });

        const trendLabels = Object.keys(dateCounts);
        const trendValues = Object.values(dateCounts);

        this.chartInstances.trends = new Chart(ctxTrends, {
            type: 'line',
            data: {
                labels: trendLabels,
                datasets: [{
                    label: 'Assessments Taken',
                    data: trendValues,
                    borderColor: '#7096BB',
                    backgroundColor: 'rgba(112, 150, 187, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointBackgroundColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    },

    // Export Functionalities
    exportToCSV() {
        const data = this.currentFilteredData || [];
        if (data.length === 0) return alert("No data to export.");

        let csvRows = [];
        // Header
        const headers = ["ID", "Timestamp", "UserName", "Age", "Gender", "City", "Mood", "Score", "RiskLevel"];
        csvRows.push(headers.join(","));

        data.forEach(item => {
            const row = [
                item.id,
                `"${new Date(item.timestamp).toLocaleString()}"`,
                `"${item.userName}"`,
                item.demographics.age,
                item.demographics.gender,
                `"${item.demographics.city}"`,
                item.moodState,
                item.score,
                item.riskLevel
            ];
            csvRows.push(row.join(","));
        });

        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "InnerStrength_Report_" + new Date().getTime() + ".csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    },

    exportToExcel() {
        const data = this.currentFilteredData || [];
        if (data.length === 0) return alert("No data to export.");
        if (typeof XLSX === 'undefined') return alert("Excel library loading... try again shortly.");

        const flatData = data.map(item => ({
            "Report ID": item.id,
            "Date Recorded": new Date(item.timestamp).toLocaleString(),
            "Participant Name": item.userName,
            "Age": item.demographics.age,
            "Gender": item.demographics.gender,
            "Location": item.demographics.city,
            "Baseline Mood": item.moodState,
            "Assessment Score": item.score,
            "Risk Classification": item.riskLevel.toUpperCase()
        }));

        const worksheet = XLSX.utils.json_to_sheet(flatData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Analytics Report");
        XLSX.writeFile(workbook, "InnerStrength_Mental_Health_Export.xlsx");
    },

    exportToPDF() {
        const data = this.currentFilteredData || [];
        if (data.length === 0) return alert("No data available to generate PDF.");
        
        if (!window.jspdf) return alert("PDF engine is loading, please wait a moment.");
        const { jsPDF } = window.jspdf;
        if (!jsPDF) return alert("PDF engine is loading, please wait a moment.");

        const doc = new jsPDF();
        
        // Header
        doc.setFontSize(18);
        doc.text("Inner Strength Analytics Report", 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text("Confidential Mental Health Assessment Analytics Summary", 14, 30);
        doc.text("Generated On: " + new Date().toLocaleString(), 14, 36);
        
        // Summary stats text
        const stats = `Total Records: ${data.length}  |  Avg Score: ${document.getElementById('stat-avg-score').innerText}  |  High Risk Count: ${document.getElementById('stat-high-risk').innerText}`;
        doc.text(stats, 14, 45);

        // Table construction via autoTable
        const tableBody = data.map(item => [
            new Date(item.timestamp).toLocaleDateString(),
            item.userName,
            item.demographics.city,
            item.moodState,
            item.score,
            item.riskLevel.toUpperCase()
        ]);

        doc.autoTable({
            head: [['Date', 'User', 'Location', 'Mood', 'Score', 'Risk Level']],
            body: tableBody,
            startY: 55,
            theme: 'striped',
            headStyles: { fillColor: [112, 150, 187] }
        });

        doc.save("InnerStrength_Clinical_Report.pdf");
    },

    // Helper: Evaluation of Demo Access Code during login attempts
    processDemoCode() {
        const input = document.getElementById('demo-access-code');
        const code = input ? input.value.trim().toUpperCase() : '';
        
        if (code === 'ADMIN123') {
            localStorage.setItem('demoAdminMode', 'true');
            console.log("Demo Admin Privilege Granted.");
        } else {
            localStorage.removeItem('demoAdminMode');
        }
        this.updateAdminUIVisibility();
        // reset field
        if (input) input.value = '';
    },

    updateAdminUIVisibility() {
        const isAdmin = localStorage.getItem('demoAdminMode') === 'true';
        const sidebarItem = document.getElementById('nav-item-analytics');
        
        if (sidebarItem) {
            sidebarItem.style.display = isAdmin ? 'flex' : 'none';
        }
    },

    // DAILY QUICK CHECK-IN SYSTEM
    submitDailyCheckin(mood, emoji) {
        this.hapticTick();
        this.playPopSound();

        const checkin = {
            mood: mood,
            emoji: emoji,
            timestamp: new Date().toISOString()
        };

        try {
            const history = JSON.parse(localStorage.getItem('dailyMoodCheckins') || '[]');
            history.unshift(checkin);
            localStorage.setItem('dailyMoodCheckins', JSON.stringify(history));
            localStorage.setItem('lastDailyCheckinDate', new Date().toDateString());
            
            console.log("Daily emotion logged to independent store:", mood);
            
            // Immediate Visual Feedback & update
            const activeArea = document.getElementById('checkin-widget-content');
            const doneArea = document.getElementById('checkin-widget-complete');
            
            if (activeArea && doneArea) {
                activeArea.style.opacity = '0';
                setTimeout(() => {
                    activeArea.style.display = 'none';
                    doneArea.style.display = 'block';
                    doneArea.style.opacity = '1';
                }, 200);
            }

            // Dynamically push to generalized recent moods to feed recommendations instantly if wanted
            this.currentMood = mood; 
            // Refresh greeting streak calc
            this.updateDashboard();

        } catch (e) {
            console.error("Error saving daily check-in:", e);
        }
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Make app globally accessible
    window.app = app;
    
    app.init();

    // Safety Feature: Triple Tap Calculator
    let tapCount = 0;
    let lastTapTime = 0;
    let isCalculatorVisible = false;

    document.addEventListener('pointerdown', (e) => {
        const currentTime = new Date().getTime();
        if (currentTime - lastTapTime < 400) {
            tapCount++;
        } else {
            tapCount = 1;
        }
        lastTapTime = currentTime;

        if (tapCount === 3) {
            const calc = document.getElementById('safety-calculator');
            if (calc) {
                isCalculatorVisible = !isCalculatorVisible;
                if (isCalculatorVisible) {
                    calc.classList.add('active');
                    // Stop any playing audio/timers immediately for privacy
                    if (app.stopASMRMusic) app.stopASMRMusic();
                    if (app.stopBreathingLoop) app.stopBreathingLoop();
                    if (app.stopSandSound) app.stopSandSound();
                    if (app.stopBubbleGame) app.stopBubbleGame();
                    if (app.closeModal) app.closeModal();
                } else {
                    calc.classList.remove('active');
                }
            }
            tapCount = 0; // reset
        }
    });
});
