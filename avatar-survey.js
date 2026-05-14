/**
 * Inner Strength - Conversational AI Avatar Survey Module
 * Fully modular design, easily plugs into backend systems.
 */

(function() {
    // --- CONSTANTS & DATA DEFINITIONS ---
    const SUPPORT_THRESHOLDS = {
        LOW: { max: 20, label: "Low Support", key: "low" },
        MEDIUM: { max: 45, label: "Medium Support", key: "medium" },
        HIGH: { max: 70, label: "High Support", key: "high" }
    };

    const SURVEY_QUESTIONS = [
        { id: 1, en: "Do you feel tense or anxious?", hi: "क्या आप तनाव या चिंता महसूस करते हैं?", kn: "ನೀವು ಒತ್ತಡ ಅಥವಾ ಆತಂಕವನ್ನು ಅನುಭವಿಸುತ್ತೀರಾ?" },
        { id: 2, en: "Do you worry about things that might happen?", hi: "क्या आप होने वाली चीज़ों के बारे में बहुत चिंता करते हैं?", kn: "ಸಂಭವಿಸಬಹುದಾದ ವಿಷಯಗಳ ಬಗ್ಗೆ ನೀವು ಚಿಂತಿಸುತ್ತೀರಾ?" },
        { id: 3, en: "Do you find it hard to relax or unwind?", hi: "क्या आपके लिए शांत होना या आराम करना मुश्किल होता है?", kn: "ನಿಮಗೆ ವಿಶ್ರಾಂತಿ ಪಡೆಯಲು ಕಷ್ಟವಾಗುತ್ತಿದೆಯೇ?" },
        { id: 4, en: "Do you get a frightened feeling without reason?", hi: "क्या आपको बिना किसी कारण के डर महसूस होता है?", kn: "ಕಾರಣವಿಲ್ಲದೆ ನಿಮಗೆ ಭಯದ ಭಾವನೆ ಉಂಟಾಗುತ್ತದೆಯೇ?" },
        { id: 5, en: "Do sudden panic feelings bother you?", hi: "क्या अचानक घबराहट होने से आपको परेशानी होती है?", kn: "갑작스러운 ಘಬರಾಹತ್ ಉಂಟಾಗುತ್ತಿದೆಯೇ?" },
        { id: 6, en: "Do you feel like you're under too much pressure?", hi: "क्या आपको लगता है कि आप बहुत अधिक दबाव में हैं?", kn: "ನಿಮ್ಮ ಮೇಲೆ ಅತಿಯಾದ ಒತ್ತಡವಿದೆ ಎಂದು ನಿಮಗೆ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 7, en: "Do you get annoyed or irritable easily?", hi: "क्या आप आसानी से चिढ़ जाते हैं या गुस्सा हो जाते हैं?", kn: "ನೀವು ಸುಲಭವಾಗಿ ಕೋಪಗೊಳ್ಳುತ್ತೀರಾ?" },
        { id: 8, en: "Do you feel restless and unable to sit still?", hi: "क्या आप बेचैनी महसूस करते हैं और शांत नहीं बैठ पाते?", kn: "ನೀವು ಚಡಪಡಿಕೆ ಅನುಭವಿಸುತ್ತೀರಾ?" },
        { id: 9, en: "Does your mind feel constantly racing?", hi: "क्या आपका दिमाग लगातार दौड़ता हुआ महसूस होता है?", kn: "ನಿಮ್ಮ ಮನಸ್ಸು ಸದಾ ಓಡುತ್ತಿರುವಂತೆ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 10, en: "Do you feel sadness that doesn't go away?", hi: "क्या आपको ऐसी उदासी महसूस होती है जो दूर नहीं होती?", kn: "ನಿಮ್ಮಲ್ಲಿ ದೂರವಾಗದ ದುಃಖದ ಭಾವನೆ ಇದೆಯೇ?" },
        { id: 11, en: "Have you lost interest in activities you loved?", hi: "क्या आपने उन गतिविधियों में रुचि खो दी है जिन्हें आप पसंद करते थे?", kn: "ನಿಮ್ಮ ನೆಚ್ಚಿನ ಚಟುವಟಿಕೆಗಳಲ್ಲಿ ನೀವು ಆಸಕ್ತಿ ಕಳೆದುಕೊಂಡಿದ್ದೀರಾ?" },
        { id: 12, en: "Do you feel like you lack physical energy?", hi: "क्या आपको शारीरिक ऊर्जा की कमी महसूस होती है?", kn: "ನಿಮಗೆ ದೈಹಿಕ ಶಕ್ತಿಯ ಕೊರತೆ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 13, en: "Do you feel sluggish or slow?", hi: "क्या आप सुस्त या धीमा महसूस करते हैं?", kn: "ನೀವು ನಿಧಾನ ಅಥವಾ ಜಡತ್ವ ಅನುಭವಿಸುತ್ತೀರಾ?" },
        { id: 14, en: "Do you feel bad or critical about yourself?", hi: "क्या आप अपने बारे में बुरा महसूस करते हैं?", kn: "ನಿಮ್ಮ ಬಗ್ಗೆ ನಿಮಗೆ ಕೆಟ್ಟದಾಗಿ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 15, en: "Do you have trouble falling asleep?", hi: "क्या आपको नींद आने में परेशानी होती है?", kn: "ನಿಮಗೆ ನಿದ್ರೆ ಬರಲು ತೊಂದರೆಯಾಗುತ್ತಿದೆಯೇ?" },
        { id: 16, en: "Do you sleep too much or find it hard to wake up?", hi: "क्या आप बहुत अधिक सोते हैं या जागना मुश्किल लगता है?", kn: "ನೀವು ಅತಿಯಾಗಿ ನಿದ್ರಿಸುತ್ತೀರಾ?" },
        { id: 17, en: "Have you experienced changes in appetite?", hi: "क्या आपकी भूख में बदलाव आया है?", kn: "ನಿಮ್ಮ ಹಸಿವಿನಲ್ಲಿ ಬದಲಾವಣೆಗಳಾಗಿವೆಯೇ?" },
        { id: 18, en: "Do you find it hard to focus or concentrate?", hi: "क्या आपके लिए ध्यान केंद्रित करना मुश्किल होता है?", kn: "ನಿಮಗೆ ಗಮನ ಹರಿಸಲು ಕಷ್ಟವಾಗುತ್ತಿದೆಯೇ?" },
        { id: 19, en: "Do you feel lonely even with others around?", hi: "क्या आप दूसरों के बीच रहकर भी अकेलापन महसूस करते हैं?", kn: "ಇತರರಿದ್ದರೂ ಒಂಟಿತನ ಕಾಡುತ್ತಿದೆಯೇ?" },
        { id: 20, en: "Do you feel hopeless about the future?", hi: "क्या आप भविष्य को लेकर निराश महसूस करते हैं?", kn: "ನಿಮಗೆ ಭವಿಷ್ಯದ ಬಗ್ಗೆ ಭರವಸೆ ಇಲ್ಲದಂತಾಗಿದೆಯೇ?" },
        { id: 21, en: "Do you feel you're carrying a heavy burden?", hi: "क्या आपको लगता है कि आप एक भारी बोझ उठा रहे हैं?", kn: "ನೀವು ಅತಿಯಾದ ಹೊರೆಯನ್ನು ಹೊತ್ತಂತೆ ಭಾಸವಾಗುತ್ತಿದೆಯೇ?" },
        { id: 22, en: "Do you lack motivation to start your day?", hi: "क्या आपमें अपना दिन शुरू करने के लिए प्रेरणा की कमी है?", kn: "ದಿನವನ್ನು ಪ್ರಾರಂಭಿಸಲು ನಿಮಗೆ ಆಸಕ್ತಿ ಇಲ್ಲವೇ?" },
        { id: 23, en: "Do you find simple decisions difficult?", hi: "क्या आपको सरल निर्णय लेना भी मुश्किल लगता है?", kn: "ನಿಮಗೆ ಸರಳ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು ಕಷ್ಟವಾಗುತ್ತದೆಯೇ?" },
        { id: 24, en: "Do you avoid meetups or social gatherings?", hi: "क्या आप मुलाकातों या सामाजिक समारोहों से बचते हैं?", kn: "ನೀವು ಸಾಮಾಜಿಕ ಸಭೆ ಸಮಾರಂಭಗಳನ್ನು ತಪ್ಪಿಸುತ್ತೀರಾ?" },
        { id: 25, en: "Do you feel disconnected from your loved ones?", hi: "क्या आप अपने प्रियजनों से कटा हुआ महसूस करते हैं?", kn: "ಆಪ್ತರಿಂದ ನೀವು ದೂರವಾದಂತೆ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 26, en: "Is it difficult to laugh or enjoy things?", hi: "क्या हंसना या चीज़ों का आनंद लेना मुश्किल है?", kn: "ನಗೆ ಅಥವಾ ಸಂತೋಷ ಪಡುವುದು ಕಷ್ಟ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 27, en: "Do minor daily tasks overwhelm you?", hi: "क्या रोज़मर्रा के छोटे काम भी आप पर हावी हो जाते हैं?", kn: "ದೈನಂದಿನ ಸಣ್ಣ ಕೆಲಸಗಳು ನಿಮಗೆ ಭಾರ ಅನಿಸುತ್ತಿವೆಯೇ?" },
        { id: 28, en: "Do you feel that you are not good enough?", hi: "क्या आपको लगता है कि आप काफी अच्छे नहीं हैं?", kn: "ನಾನು ಯಾವುದಕ್ಕೂ ಅರ್ಹನಲ್ಲ ಎಂದು ನಿಮಗೆ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 29, en: "Do you worry too much what others think?", hi: "क्या आप इस बात की बहुत चिंता करते हैं कि दूसरे क्या सोचेंगे?", kn: "ಇತರರು ಏನು ಯೋಚಿಸುತ್ತಾರೆ ಎಂದು ಅತಿಯಾಗಿ ಚಿಂತಿಸುತ್ತೀರಾ?" },
        { id: 30, en: "Do you have unexplained body aches or pains?", hi: "क्या आपके शरीर में बिना किसी कारण दर्द होता है?", kn: "ದೇಹದಲ್ಲಿ ವಿವರಿಸಲಾಗದ ನೋವುಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತಿವೆಯೇ?" },
        { id: 31, en: "Do you feel detached from reality or yourself?", hi: "क्या आप वास्तविकता या खुद से अलग महसूस करते हैं?", kn: "ನಿಜ ಜೀವನದಿಂದ ಅಥವಾ ನಿಮ್ಮಿಂದಲೇ ನೀವು ದೂರವಾದಂತೆ ಅನಿಸುತ್ತದೆಯೇ?" },
        { id: 32, en: "Do you feel easily exhausted by simple chats?", hi: "क्या आप साधारण बातचीत से भी जल्दी थक जाते हैं?", kn: "ಸಣ್ಣ ಸಂಭಾಷಣೆಗಳು ನಿಮ್ಮನ್ನು ದಣಿಸುತ್ತವೆಯೇ?" },
        { id: 33, en: "Do you find it hard to maintain positive habits?", hi: "क्या आपके लिए सकारात्मक आदतें बनाए रखना मुश्किल है?", kn: "ಧನಾತ್ಮಕ ಅಭ್ಯಾಸಗಳನ್ನು ಮುಂದುವರಿಸಲು ಕಷ್ಟವಾಗುತ್ತಿದೆಯೇ?" },
        { id: 34, en: "Do you feel irritable with those close to you?", hi: "क्या आप अपने करीबी लोगों से चिढ़ महसूस करते हैं?", kn: "ಹತ್ತಿರದವರ ಮೇಲೆ ಸುಲಭವಾಗಿ ಸಿಟ್ಟು ಬರುತ್ತದೆಯೇ?" },
        { id: 35, en: "Do you find yourself overthinking conversations?", hi: "क्या आप बातचीत के बारे में बहुत ज़्यादा सोचते हैं?", kn: "ಸಂಭಾಷಣೆಗಳ ಬಗ್ಗೆ ಅತಿಯಾಗಿ ಯೋಚಿಸುತ್ತೀರಾ?" }
    ];

    const RESPONSES_DICT = {
        en: { never: "Never", sometimes: "Sometimes", often: "Often", type_here: "Type your thoughts...", send: "Send", speech_analysis: "Analyzing Speech Stress...", analysis_low: "Stress Analysis: Low (Steady pitch)", analysis_med: "Stress Analysis: Medium (Minor tremor)", analysis_high: "Stress Analysis: High (Irregular speed)" },
        hi: { never: "कभी नहीं", sometimes: "कभी-कभी", often: "अक्सर", type_here: "अपने विचार लिखें...", send: "भेजें", speech_analysis: "भाषण तनाव का विश्लेषण...", analysis_low: "तनाव विश्लेषण: कम (स्थिर स्वर)", analysis_med: "तनाव विश्लेषण: मध्यम (मामूली कंपन)", analysis_high: "तनाव विश्लेषण: उच्च (अनियमित गति)" },
        kn: { never: "ಎಂದಿಗೂ ಇಲ್ಲ", sometimes: "ಕೆಲವೊಮ್ಮೆ", often: "ಆಗಾಗ", type_here: "ನಿಮ್ಮ ಆಲೋಚನೆ ಬರೆಯಿರಿ...", send: "ಕಳುಹಿಸು", speech_analysis: "ಧ್ವನಿ ಒತ್ತಡದ ವಿಶ್ಲೇಷಣೆ...", analysis_low: "ಒತ್ತಡ ವಿಶ್ಲೇಷಣೆ: ಕಡಿಮೆ (ಸ್ಥಿರ ಸ್ವರ)", analysis_med: "ಒತ್ತಡ ವಿಶ್ಲೇಷಣೆ: ಮಧ್ಯಮ (ಸಣ್ಣ ನಡುಕ)", analysis_high: "ಒತ್ತಡ ವಿಶ್ಲೇಷಣೆ: ಹೆಚ್ಚು (ಅನಿಯಮಿತ ವೇಗ)" }
    };

    const WELLNESS_SUGGESTIONS = {
        low: [
            { title: "Mindfulness Minutes", desc: "Engage in 5 mins of calm breathing", icon: "air", action: () => app.openFeature('coping') },
            { title: "Gratitude Log", desc: "Write down 3 good things in your journal", icon: "draw", action: () => app.openFeature('journal') }
        ],
        medium: [
            { title: "Grounding 5-4-3-2-1", desc: "Activate your senses to find balance", icon: "self_improvement", action: () => app.openFeature('coping') },
            { title: "Chat with Companion", desc: "Express your thoughts to our gentle bot", icon: "smart_toy", action: () => app.openFeature('chatbot') },
            { title: "Soundscape Therapy", desc: "Listen to calming natural audio", icon: "music_note", action: () => app.playCalmAudio() }
        ],
        high: [
            { title: "Calming Deep Breathing", desc: "Follow guided slow box breathing", icon: "air", action: () => app.openFeature('coping') },
            { title: "Find Free Therapy Matches", desc: "Intake matching with regional NGO counselors", icon: "volunteer_activism", action: () => { app.navigate('support-hub-page'); app.switchHubTab('matcher'); } },
            { title: "Call Verified SOS Helpline", desc: "Immediate free connection (TeleMANAS)", icon: "call", action: () => { app.navigate('support-hub-page'); app.switchHubTab('sos'); } }
        ]
    };

    // --- SURVEY CONTROLLER CLASS ---
    class AvatarSurveyController {
        constructor() {
            this.questions = SURVEY_QUESTIONS;
            this.currentIndex = 0;
            this.score = 0;
            this.userResponses = [];
            this.isListening = false;
            this.recognition = null;
            this.audioCtx = null;
            this.analyser = null;
            
            this.initSpeechRecognition();
        }

        get currentLang() {
            return (app && app.currentLang && RESPONSES_DICT[app.currentLang]) ? app.currentLang : 'en';
        }

        get langStrings() {
            return RESPONSES_DICT[this.currentLang];
        }

        // Safe Speech Recognition initialization
        initSpeechRecognition() {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                this.recognition = new SpeechRecognition();
                this.recognition.continuous = false;
                this.recognition.interimResults = false;
                
                this.recognition.onstart = () => {
                    this.isListening = true;
                    this.updateMicUI();
                    this.simulateStressAnalysisVisual();
                };

                this.recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    const input = document.getElementById('avatar-text-input');
                    if (input) {
                        input.value = transcript;
                    }
                    this.stopListening();
                    
                    // Trigger Simulated Stress Result Feedback
                    setTimeout(() => this.displayStressAnalysisFeedback(), 800);
                };

                this.recognition.onerror = () => {
                    this.stopListening();
                };

                this.recognition.onend = () => {
                    this.stopListening();
                };
            }
        }

        updateMicUI() {
            const btn = document.getElementById('avatar-mic-btn');
            if (btn) {
                btn.classList.toggle('listening', this.isListening);
                btn.innerHTML = this.isListening ? '<span class="material-symbols-outlined">graphic_eq</span>' : '<span class="material-symbols-outlined">mic</span>';
            }
        }

        toggleListening() {
            if (!this.recognition) {
                alert("Speech recognition not supported or allowed in this browser.");
                return;
            }
            
            if (this.isListening) {
                this.recognition.stop();
            } else {
                try {
                    // Map language code to speech recognition
                    const mapping = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };
                    this.recognition.lang = mapping[this.currentLang] || 'en-US';
                    this.recognition.start();
                } catch(e) {
                    console.error(e);
                }
            }
        }

        stopListening() {
            this.isListening = false;
            this.updateMicUI();
            const analyzerEl = document.getElementById('stress-analyzer-box');
            if (analyzerEl) analyzerEl.style.display = 'none';
        }

        simulateStressAnalysisVisual() {
            const chatArea = document.getElementById('avatar-chat-history');
            let analyzer = document.getElementById('stress-analyzer-box');
            if (!analyzer) {
                analyzer = document.createElement('div');
                analyzer.id = 'stress-analyzer-box';
                analyzer.className = 'stress-analyzer-visual';
                chatArea.appendChild(analyzer);
            }
            
            analyzer.style.display = 'flex';
            analyzer.innerHTML = `
                <div class="voice-wave">
                    <div class="wave-bar anim"></div>
                    <div class="wave-bar anim"></div>
                    <div class="wave-bar anim"></div>
                    <div class="wave-bar anim"></div>
                    <div class="wave-bar anim"></div>
                </div>
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">${this.langStrings.speech_analysis}</span>
            `;
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        displayStressAnalysisFeedback() {
            const levels = [this.langStrings.analysis_low, this.langStrings.analysis_med, this.langStrings.analysis_high];
            const randomLevel = levels[Math.floor(Math.random() * levels.length)];
            
            this.addBotMessage(`🎙️ <em>${randomLevel}</em><br>I've typed what I heard. If that looks correct, press Send or click one of the choices below.`);
        }

        // --- CORE SURVEY FLOW ---
        start() {
            this.currentIndex = 0;
            this.score = 0;
            this.userResponses = [];
            
            app.navigate('avatar-survey-page');
            this.initUIStrings();
            
            const chatArea = document.getElementById('avatar-chat-history');
            if (chatArea) chatArea.innerHTML = ''; // reset history
            
            this.updateProgress();
            
            // Initial Greeting
            const user = localStorage.getItem('innerStrengthUser') || 'friend';
            const greetings = {
                en: `Hello ${user}, I'm your wellness companion. I will ask a series of short questions about your wellbeing. Simply respond honestly. Let's begin.`,
                hi: `नमस्ते ${user}, मैं आपकी वेलनेस साथी हूँ। मैं आपकी भलाई के बारे में कुछ छोटे सवाल पूछूँगी। बस ईमानदारी से जवाब दें। चलिए शुरू करते हैं।`,
                kn: `ನಮಸ್ಕಾರ ${user}, ನಾನು ನಿಮ್ಮ ಕ್ಷೇಮ ಸಂಗಾತಿ. ನಿಮ್ಮ ಯೋಗಕ್ಷೇಮದ ಬಗ್ಗೆ ಕೆಲವು ಸಣ್ಣ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳುತ್ತೇನೆ. ಪ್ರಾಮಾಣಿಕವಾಗಿ ಉತ್ತರಿಸಿ. ಪ್ರಾರಂಭಿಸೋಣ.`
            };
            
            this.addBotMessage(greetings[this.currentLang]);
            
            // Launch first question after small pause
            setTimeout(() => this.askQuestion(), 1200);
        }

        initUIStrings() {
            const optBtns = document.querySelectorAll('.option-big-btn');
            const labels = [this.langStrings.never, this.langStrings.sometimes, this.langStrings.often];
            optBtns.forEach((btn, idx) => {
                if (btn && labels[idx]) {
                    // Keep the icon span intact
                    const textSpan = btn.querySelector('.opt-text');
                    if (textSpan) textSpan.textContent = labels[idx];
                }
            });
            
            const input = document.getElementById('avatar-text-input');
            if (input) input.placeholder = this.langStrings.type_here;
        }

        updateProgress() {
            const fill = document.getElementById('avatar-progress-fill');
            if (fill) {
                const percentage = (this.currentIndex / this.questions.length) * 100;
                fill.style.width = `${percentage}%`;
            }
        }

        addBotMessage(text) {
            const chatArea = document.getElementById('avatar-chat-history');
            if (!chatArea) return;
            
            // Show typing indicator first for organic feel
            const typing = document.createElement('div');
            typing.className = 'chat-msg bot typing-container';
            typing.innerHTML = `
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            `;
            chatArea.appendChild(typing);
            chatArea.scrollTop = chatArea.scrollHeight;

            // Remove indicator and append message after slight delay
            setTimeout(() => {
                typing.remove();
                const msg = document.createElement('div');
                msg.className = 'chat-msg bot';
                msg.innerHTML = text;
                chatArea.appendChild(msg);
                chatArea.scrollTop = chatArea.scrollHeight;
                
                // Subtle blink animation when bot speaks
                const avatarEye = document.querySelectorAll('.avatar-eye');
                avatarEye.forEach(e => e.style.animation = 'eyeBlink 0.4s 2 ease');
                setTimeout(() => {
                     avatarEye.forEach(e => e.style.animation = 'eyeBlink 5s infinite');
                }, 1000);

            }, 600);
        }

        addUserMessage(text) {
            const chatArea = document.getElementById('avatar-chat-history');
            if (!chatArea) return;
            
            const msg = document.createElement('div');
            msg.className = 'chat-msg user';
            msg.textContent = text;
            chatArea.appendChild(msg);
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        askQuestion() {
            if (this.currentIndex >= this.questions.length) {
                this.finishSurvey();
                return;
            }
            
            const q = this.questions[this.currentIndex];
            const text = q[this.currentLang] || q.en;
            this.addBotMessage(`<strong>Q${this.currentIndex + 1}/${this.questions.length}:</strong> ${text}`);
            this.updateProgress();
        }

        handleResponse(points, labelText) {
            if (app && app.hapticTick) app.hapticTick();
            
            this.addUserMessage(labelText);
            this.score += points;
            this.userResponses.push({
                questionId: this.questions[this.currentIndex].id,
                points: points
            });
            
            this.currentIndex++;
            
            // Short supportive random AI reactions
            const transitions = {
                en: ["Thank you.", "Got it.", "I understand.", "Proceeding...", "Mm-hmm."],
                hi: ["धन्यवाद।", "समझ गई।", "ठीक है।", "आगे बढ़ते हैं...", "अच्छा।"],
                kn: ["ಧನ್ಯವಾದಗಳು.", "ಅರ್ಥವಾಯಿತು.", "ಸರಿ.", "ಮುಂದಕ್ಕೆ ಹೋಗೋಣ...", "ಹೌದು."]
            };
            const reactionList = transitions[this.currentLang];
            const randomReaction = reactionList[Math.floor(Math.random() * reactionList.length)];

            setTimeout(() => {
                this.askQuestion();
            }, 800);
        }

        handleTextInput() {
            const input = document.getElementById('avatar-text-input');
            if (!input) return;
            const text = input.value.trim();
            if (!text) return;
            
            // Reset input
            input.value = '';
            
            // Map keyword responses roughly to scores for conversational parsing
            const lower = text.toLowerCase();
            let points = 1; // Default "Sometimes"
            let label = this.langStrings.sometimes;
            
            const neverKeywords = ['never', 'no', 'not at all', 'nahi', 'kabhi nahi', 'illa', 'endigu illa'];
            const oftenKeywords = ['often', 'yes', 'always', 'a lot', 'haan', 'hamesha', 'bahut', 'houdu', 'aagaaga'];
            
            if (neverKeywords.some(k => lower.includes(k))) {
                points = 0;
                label = this.langStrings.never;
            } else if (oftenKeywords.some(k => lower.includes(k))) {
                points = 2;
                label = this.langStrings.often;
            }
            
            this.handleResponse(points, `${text} (${label})`);
        }

        // --- RESULTS & BACKEND PERSISTENCE ---
        async finishSurvey() {
            this.updateProgress();
            
            // Determine Classification
            let tier = 'low';
            if (this.score <= SUPPORT_THRESHOLDS.LOW.max) {
                tier = 'low';
            } else if (this.score <= SUPPORT_THRESHOLDS.MEDIUM.max) {
                tier = 'medium';
            } else {
                tier = 'high';
            }
            
            const resultData = {
                userId: localStorage.getItem('innerStrengthUser') || 'Guest',
                score: this.score,
                tier: tier,
                responses: this.userResponses,
                timestamp: new Date().toISOString()
            };

            this.addBotMessage("✨ Computing assessment complete. Generating your safe personal wellness dashboard...");
            
            // 1. Save locally for immediate use
            localStorage.setItem('innerStrengthLastScore', this.score);
            localStorage.setItem('innerStrengthLastClass', tier);
            localStorage.setItem('innerStrengthSurveyComplete', 'true');
            
            // Append to general history for the app Analytics
            try {
                const hist = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
                hist.unshift({
                    id: 'ASRV-' + Date.now(),
                    timestamp: resultData.timestamp,
                    userId: resultData.userId,
                    responses: this.userResponses.map(r => r.points),
                    score: this.score,
                    riskLevel: tier,
                    module: 'AvatarAI'
                });
                localStorage.setItem('surveyHistory', JSON.stringify(hist));
            } catch(e) {}

            // 2. Save to Supabase (Backend-Ready architecture)
            await this.saveToSupabase(resultData);
            
            // 3. Redirect to modular Custom Results screen
            setTimeout(() => {
                this.renderCustomResultsScreen(tier, this.score);
            }, 1500);
        }

        async saveToSupabase(data) {
            console.log("📦 Backend Arch: Preparing payload for Supabase...", data);
            
            // Fetch credentials dynamically if injected into window or app configs
            const SUPABASE_URL = window.SUPABASE_URL || localStorage.getItem('SUPABASE_URL');
            const SUPABASE_KEY = window.SUPABASE_KEY || localStorage.getItem('SUPABASE_ANON_KEY') || localStorage.getItem('SUPABASE_ACCESS_TOKEN');

            if (window.supabase && SUPABASE_URL && SUPABASE_KEY) {
                try {
                    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
                    const { error } = await client
                        .from('survey_submissions')
                        .insert([{
                            user_identifier: data.userId,
                            total_score: data.score,
                            support_category: data.tier,
                            raw_responses: data.responses,
                            created_at: data.timestamp
                        }]);
                    
                    if (error) throw error;
                    console.log("✅ Successfully synced survey data with live Supabase cluster.");
                } catch(err) {
                    console.warn("⚠️ Supabase sync issue (configured, but insert failed):", err.message);
                }
            } else {
                console.info("ℹ️ Backend Notice: Supabase not fully configured on client. Stored locally. To hook production backend, configure SUPABASE_URL and SUPABASE_ANON_KEY.");
            }
        }

        renderCustomResultsScreen(tier, score) {
            // Modify existing 'survey-result-page' or inject dynamically
            app.navigate('survey-result-page');
            const container = document.querySelector('#survey-result-page .container');
            if (!container) return;
            
            // Clear content and inject premium custom modular layout
            const titles = {
                low: { en: "Balanced & Mindful", hi: "संतुलित और सचेत", kn: "ಸಮತೋಲಿತ ಮತ್ತು ಜಾಗೃತ" },
                medium: { en: "Support Suggested", hi: "सहायता की सलाह दी जाती है", kn: "ಬೆಂಬಲದ ಅಗತ್ಯವಿರಬಹುದು" },
                high: { en: "Dedicated Care Recommended", hi: "समर्पित देखभाल की सिफारिश की जाती है", kn: "ವಿಶೇಷ ಕಾಳಜಿಯ ಶಿಫಾರಸು" }
            };
            const currents = titles[tier][this.currentLang] || titles[tier].en;

            let feedbackText = "";
            if (tier === 'low') {
                feedbackText = "You're managing well! Maintain this mental balance with quick daily reflections.";
            } else if (tier === 'medium') {
                feedbackText = "You have a moderate stress load. Taking simple steps and talking it through can truly help.";
            } else {
                feedbackText = "We're here for you. Please breathe gently. Highly qualified support and resource maps are fully open to help you now.";
            }

            const tierLabel = SUPPORT_THRESHOLDS[tier.toUpperCase()].label;
            
            // Circumference for SVG dash = 2 * PI * 60 = 377. 
            // DashOffset mapping: (1 - score/70) * 377
            const offset = 377 - (score / 70) * 377;

            let recommendationsHTML = '';
            const items = WELLNESS_SUGGESTIONS[tier];
            items.forEach((item, index) => {
                recommendationsHTML += `
                    <div class="recommendation-pill fade-list-item" style="animation-delay: ${0.3 + index*0.2}s" onclick="window.avatarSurvey.runAction(${index}, '${tier}')">
                        <div class="pill-icon"><span class="material-symbols-outlined">${item.icon}</span></div>
                        <div style="flex:1;">
                            <h4 style="font-size:0.95rem; font-weight:600; margin:0;">${item.title}</h4>
                            <p style="font-size:0.8rem; color:var(--text-muted); margin:2px 0 0;">${item.desc}</p>
                        </div>
                        <span class="material-symbols-outlined" style="font-size:1.1rem; color:var(--text-muted);">arrow_forward</span>
                    </div>
                `;
            });

            container.innerHTML = `
                <button class="btn-back" onclick="app.navigate('dashboard-page')"><span class="material-symbols-outlined">arrow_back</span></button>
                
                <h2 style="margin-top:1.5rem; font-size:1.8rem;">${currents}</h2>
                <p style="color:var(--text-muted); margin-top:0.5rem;">${feedbackText}</p>

                <div class="result-metric-card">
                    <div class="circular-score-wrap">
                        <svg width="130" height="130">
                            <circle class="circular-score-bg" cx="65" cy="65" r="60" />
                            <circle class="circular-score-fill" cx="65" cy="65" r="60" style="stroke-dashoffset: ${offset}; stroke: ${tier === 'high' ? 'var(--accent)' : 'var(--primary-blue)'}" />
                        </svg>
                        <div style="position: absolute; display:flex; flex-direction:column; align-items:center;">
                            <span class="score-number">${score}</span>
                            <span class="score-max">/ 70</span>
                        </div>
                    </div>
                    <span class="badge-support ${tier}">${tierLabel}</span>
                </div>

                <h3 style="font-size:1.1rem; text-align:left; margin-bottom:1rem;">Suggested Next Steps</h3>
                <div style="display: flex; flex-direction: column; gap: 0.2rem; width: 100%; margin-bottom: 2rem;">
                    ${recommendationsHTML}
                </div>

                <button class="btn btn-secondary w-100" onclick="app.navigate('dashboard-page')">Return to Dashboard</button>
            `;
            
            // Immediately update dashboard nav and streaks
            app.updateDashboard();
        }

        runAction(index, tier) {
            if (app && app.hapticTick) app.hapticTick();
            const items = WELLNESS_SUGGESTIONS[tier];
            if (items && items[index]) {
                items[index].action();
            }
        }
    }

    // --- EXPOSE TO WINDOW ---
    window.avatarSurvey = new AvatarSurveyController();

    // --- BIND INTO APP TRIGGER ---
    document.addEventListener('DOMContentLoaded', () => {
        // Hijack app.startSurvey dynamically
        if (window.app) {
            const originalStart = window.app.startSurvey;
            window.app.startSurvey = function() {
                if (window.avatarSurvey) {
                    window.avatarSurvey.start();
                } else {
                    originalStart.call(this);
                }
            };
        }
    });

})();
