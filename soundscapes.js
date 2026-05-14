/**
 * Soundscapes Engine for Inner Strength
 * Uses real audio assets with smooth transitions, looping, and volume control.
 */

(function() {
    const TRANSLATIONS = {
        en: {
            title: "Calm Soundscapes",
            desc: "Mix nature sounds to build your perfect peaceful retreat.",
            rain: "Calm Rain",
            ocean: "Ocean Waves",
            forest: "Forest Sounds",
            fireplace: "Cozy Fireplace",
            vol: "Volume"
        },
        hi: {
            title: "शांत ध्वनि परिदृश्य",
            desc: "एक शांत वातावरण बनाने के लिए प्राकृतिक ध्वनियों को मिश्रित करें।",
            rain: "शांत वर्षा",
            ocean: "सागर की लहरें",
            forest: "जंगल की आवाज़ें",
            fireplace: "आरामदायक चिमनी",
            vol: "मात्रा"
        },
        kn: {
            title: "ಶಾಂತ ಧ್ವನಿಗಳು",
            desc: "ಪ್ರಕೃತಿ ಧ್ವನಿಗಳನ್ನು ಮಿಶ್ರಣ ಮಾಡಿ ನಿಮ್ಮ ಶಾಂತ ವಾತಾವರಣವನ್ನು ರೂಪಿಸಿ.",
            rain: "ಶಾಂತ ಮಳೆ",
            ocean: "ಸಾಗರದ ಅಲೆಗಳು",
            forest: "ಕಾಡಿನ ಧ್ವನಿಗಳು",
            fireplace: "ಬೆಚ್ಚಗಿನ ಬೆಂಕಿ",
            vol: "ಧ್ವನಿ ಮಟ್ಟ"
        }
    };

    class SoundscapeEngine {
        constructor() {
            this.volumes = { rain: 0.4, ocean: 0.4, forest: 0.3, fireplace: 0.5 };
            this.active = { rain: false, ocean: false, forest: false, fireplace: false };
            this.audios = {};
            this.fadeIntervals = {};
            this.paths = {
                rain: 'assets/audio/rain.mp3',
                ocean: 'assets/audio/ocean_waves.mp3',
                forest: 'assets/audio/forest.mp3',
                fireplace: 'assets/audio/fireplace.mp3'
            };
        }

        get currentLang() {
            return (window.app && window.app.currentLang && TRANSLATIONS[window.app.currentLang]) ? window.app.currentLang : 'en';
        }

        initAudio(type) {
            if (!this.audios[type]) {
                const audio = new Audio(this.paths[type]);
                audio.loop = true;
                audio.volume = 0; // Start muted for fade-in
                this.audios[type] = audio;
            }
            return this.audios[type];
        }

        fadeVolume(type, targetVolume, duration, onComplete) {
            const audio = this.audios[type];
            if (!audio) return;

            const steps = 20;
            const stepTime = duration / steps;
            const startVolume = audio.volume;
            const volumeStep = (targetVolume - startVolume) / steps;
            
            let currentStep = 0;
            
            if (this.fadeIntervals[type]) {
                clearInterval(this.fadeIntervals[type]);
            }
            
            this.fadeIntervals[type] = setInterval(() => {
                currentStep++;
                let newVol = startVolume + (volumeStep * currentStep);
                if (newVol > 1) newVol = 1;
                if (newVol < 0) newVol = 0;
                audio.volume = newVol;
                
                if (currentStep >= steps) {
                    clearInterval(this.fadeIntervals[type]);
                    audio.volume = targetVolume;
                    if (onComplete) onComplete();
                }
            }, stepTime);
        }

        toggle(type) {
            const isTurningOn = !this.active[type];
            this.active[type] = isTurningOn;

            // Update UI toggle button class instantly
            const btn = document.getElementById(`sound-btn-${type}`);
            if (btn) {
                btn.classList.toggle('playing', isTurningOn);
                const icon = btn.querySelector('.sound-status-icon');
                if (icon) {
                    icon.textContent = isTurningOn ? 'pause_circle' : 'play_circle';
                }
            }

            const audio = this.initAudio(type);

            if (isTurningOn) {
                audio.play().catch(e => console.error("Playback failed", e));
                this.fadeVolume(type, this.volumes[type], 1000); // 1s fade-in
            } else {
                this.fadeVolume(type, 0, 1000, () => {
                    audio.pause();
                });
            }
        }

        setVolume(type, value) {
            const val = parseFloat(value);
            this.volumes[type] = val;
            if (this.active[type] && this.audios[type]) {
                // If it's playing, just adjust the volume quickly
                this.fadeVolume(type, val, 200);
            }
        }

        stopAll() {
            Object.keys(this.active).forEach(type => {
                if (this.active[type]) {
                    this.active[type] = false;
                    
                    const btn = document.getElementById(`sound-btn-${type}`);
                    if (btn) {
                        btn.classList.remove('playing');
                        const icon = btn.querySelector('.sound-status-icon');
                        if (icon) icon.textContent = 'play_circle';
                    }

                    this.fadeVolume(type, 0, 1000, () => {
                        if (this.audios[type]) this.audios[type].pause();
                    });
                }
            });
        }

        render(titleContainer, bodyContainer) {
            const strings = TRANSLATIONS[this.currentLang];
            titleContainer.textContent = strings.title;

            let innerHTML = `
                <style>
                    .soundscape-mixer {
                        display: flex;
                        flex-direction: column;
                        gap: 1.2rem;
                        padding: 0.5rem 0;
                    }
                    .soundscape-card {
                        background: white;
                        border-radius: 16px;
                        padding: 1.2rem;
                        display: flex;
                        align-items: center;
                        gap: 1rem;
                        box-shadow: 0 4px 15px rgba(0,0,0,0.02);
                        border: 1px solid #f1f5f9;
                        transition: all 0.3s ease;
                    }
                    .soundscape-card:hover {
                        border-color: var(--primary-blue);
                        box-shadow: 0 8px 20px rgba(0,0,0,0.05);
                    }
                    .sound-icon-area {
                        background: rgba(112, 150, 187, 0.1);
                        color: var(--primary-blue);
                        width: 50px;
                        height: 50px;
                        border-radius: 12px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 1.8rem;
                        flex-shrink: 0;
                    }
                    .sound-control-block {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                    }
                    .sound-name {
                        font-weight: 600;
                        font-size: 1rem;
                        color: var(--text-main);
                    }
                    .slider-row {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        color: var(--text-muted);
                        font-size: 0.8rem;
                    }
                    .sound-range {
                        flex: 1;
                        -webkit-appearance: none;
                        height: 6px;
                        border-radius: 3px;
                        background: #e2e8f0;
                        outline: none;
                    }
                    .sound-range::-webkit-slider-thumb {
                        -webkit-appearance: none;
                        width: 16px;
                        height: 16px;
                        border-radius: 50%;
                        background: var(--primary-blue);
                        cursor: pointer;
                        border: 2px solid white;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.15);
                    }
                    .btn-sound-toggle {
                        background: none;
                        border: none;
                        color: var(--text-muted);
                        cursor: pointer;
                        transition: all 0.2s;
                        flex-shrink: 0;
                    }
                    .btn-sound-toggle.playing {
                        color: var(--primary-green);
                        transform: scale(1.1);
                    }
                    .btn-sound-toggle .sound-status-icon {
                        font-size: 2.5rem;
                        font-variation-settings: 'FILL' 1;
                    }
                    .visualizer-circle {
                        width: 12px;
                        height: 12px;
                        background: var(--primary-green);
                        border-radius: 50%;
                        display: none;
                        animation: pulseCircle 1.5s infinite;
                    }
                    .btn-sound-toggle.playing + .visualizer-circle {
                        display: block;
                    }
                    @keyframes pulseCircle {
                        0% { transform: scale(1); opacity: 0.8; box-shadow: 0 0 0 0 rgba(144, 183, 183, 0.7); }
                        70% { transform: scale(1.2); opacity: 0; box-shadow: 0 0 0 10px rgba(144, 183, 183, 0); }
                        100% { transform: scale(1); opacity: 0; }
                    }
                </style>
                <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom: 1.5rem;">${strings.desc}</p>
                <div class="soundscape-mixer">
            `;

            const list = [
                { type: 'rain', icon: 'umbrella', label: strings.rain },
                { type: 'forest', icon: 'park', label: strings.forest },
                { type: 'ocean', icon: 'water', label: strings.ocean },
                { type: 'fireplace', icon: 'local_fire_department', label: strings.fireplace }
            ];

            list.forEach(item => {
                const isPlaying = this.active[item.type];
                innerHTML += `
                    <div class="soundscape-card">
                        <div class="sound-icon-area">
                            <span class="material-symbols-outlined">${item.icon}</span>
                        </div>
                        
                        <div class="sound-control-block">
                            <span class="sound-name">${item.label}</span>
                            <div class="slider-row">
                                <span class="material-symbols-outlined" style="font-size:0.9rem">volume_down</span>
                                <input type="range" class="sound-range" min="0" max="1" step="0.05" value="${this.volumes[item.type]}" oninput="window.soundscapes.setVolume('${item.type}', this.value)">
                                <span class="material-symbols-outlined" style="font-size:0.9rem">volume_up</span>
                            </div>
                        </div>

                        <div style="position:relative; display:flex; align-items:center; justify-content:center;">
                            <button class="btn-sound-toggle ${isPlaying ? 'playing' : ''}" id="sound-btn-${item.type}" onclick="window.soundscapes.toggle('${item.type}')">
                                <span class="material-symbols-outlined sound-status-icon">${isPlaying ? 'pause_circle' : 'play_circle'}</span>
                            </button>
                        </div>
                    </div>
                `;
            });

            innerHTML += `</div>`;
            bodyContainer.innerHTML = innerHTML;
        }
    }

    window.soundscapes = new SoundscapeEngine();
})();
