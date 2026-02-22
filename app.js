document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    const state = {
        lights: true,
        security: true,
        tv: false,
        temp: 22
    };

    // --- Selectors ---
    const voiceBtn = document.getElementById('btn-voice');
    const voiceInputDisplay = document.getElementById('voice-input-display');
    const feedbackToast = document.getElementById('command-feedback');
    const feedbackText = document.getElementById('feedback-text');

    // --- Interaction Mode: Mouse & Graphical ---
    const updateUI = () => {
        // Lights
        const lightStatus = document.getElementById('status-lights');
        lightStatus.textContent = state.lights ? 'ON' : 'OFF';
        lightStatus.className = `status-indicator ${state.lights ? 'on' : 'off'}`;

        // Security
        const securityStatus = document.getElementById('status-security');
        securityStatus.textContent = state.security ? 'ARMED' : 'DISARMED';
        securityStatus.className = `status-indicator ${state.security ? 'on' : 'off'}`;

        // TV
        const tvStatus = document.getElementById('status-tv');
        tvStatus.textContent = state.tv ? 'ON' : 'OFF';
        tvStatus.className = `status-indicator ${state.tv ? 'on' : 'off'}`;

        // Temp
        document.querySelector('#card-temp .status-indicator').textContent = `${state.temp}°C`;
    };

    const showFeedback = (msg) => {
        feedbackText.textContent = msg;
        feedbackToast.classList.add('show');
        setTimeout(() => feedbackToast.classList.remove('show'), 3000);
    };

    // --- Interaction Mode: Voice (Web Speech API) ---
    const recognition = 'webkitSpeechRecognition' in window ? new webkitSpeechRecognition() : null;

    if (recognition) {
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            voiceBtn.classList.add('active');
            voiceInputDisplay.placeholder = "Listening...";
        };

        recognition.onresult = (event) => {
            const command = event.results[0][0].transcript.toLowerCase();
            voiceInputDisplay.value = command;
            processCommand(command);
        };

        recognition.onend = () => {
            voiceBtn.classList.remove('active');
            setTimeout(() => {
                voiceInputDisplay.value = "";
                voiceInputDisplay.placeholder = "Say 'Turn on lights'...";
            }, 2000);
        };

        voiceBtn.addEventListener('click', () => recognition.start());
    } else {
        voiceBtn.style.display = 'none';
        console.warn("Speech recognition not supported");
    }

    const processCommand = (cmd) => {
        if (cmd.includes('lights on')) {
            state.lights = true;
            showFeedback("Lights Turned ON");
        } else if (cmd.includes('lights off')) {
            state.lights = false;
            showFeedback("Lights Turned OFF");
        } else if (cmd.includes('security arm')) {
            state.security = true;
            showFeedback("Security ARMED");
        } else if (cmd.includes('security disarm')) {
            state.security = false;
            showFeedback("Security DISARMED");
        } else if (cmd.includes('open home')) {
            document.getElementById('btn-home').click();
            showFeedback("Navigating Home");
        } else if (cmd.includes('tv on')) {
            state.tv = true;
            showFeedback("TV Turned ON");
        } else if (cmd.includes('tv off')) {
            state.tv = false;
            showFeedback("TV Turned OFF");
        } else if (cmd.includes('temperature up') || cmd.includes('increase heat')) {
            state.temp++;
            showFeedback("Temperature Increased");
        } else if (cmd.includes('temperature down') || cmd.includes('decrease heat')) {
            state.temp--;
            showFeedback("Temperature Decreased");
        }
        updateUI();
    };

    // --- Interaction Mode: Keyboard Shortcuts ---
    window.addEventListener('keydown', (e) => {
        // Ctrl + H for Home
        if (e.ctrlKey && e.key === 'h') {
            e.preventDefault();
            document.getElementById('btn-home').click();
            showFeedback("Shortcut: Home");
        }
        // Ctrl + S for Settings
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            document.getElementById('btn-settings').click();
            showFeedback("Shortcut: Settings");
        }
        // Ctrl + T for Stats
        if (e.ctrlKey && e.key === 't') {
            e.preventDefault();
            document.getElementById('btn-stats').click();
            showFeedback("Shortcut: Stats");
        }
        // Enter key for toggles when focused
        if (e.key === 'Enter' && document.activeElement.classList.contains('device-card')) {
            const btn = document.activeElement.querySelector('button');
            if (btn) btn.click();
        }
    });

    // --- Event Listeners for Buttons ---
    document.getElementById('toggle-lights').addEventListener('click', () => {
        state.lights = !state.lights;
        showFeedback(`Lights ${state.lights ? 'ON' : 'OFF'}`);
        updateUI();
    });

    document.getElementById('toggle-security').addEventListener('click', () => {
        state.security = !state.security;
        showFeedback(`Security ${state.security ? 'ARMED' : 'DISARMED'}`);
        updateUI();
    });

    document.getElementById('toggle-tv').addEventListener('click', () => {
        state.tv = !state.tv;
        showFeedback(`TV ${state.tv ? 'ON' : 'OFF'}`);
        updateUI();
    });

    document.getElementById('temp-up').addEventListener('click', () => {
        state.temp++;
        updateUI();
    });

    document.getElementById('temp-down').addEventListener('click', () => {
        state.temp--;
        updateUI();
    });

    // Navigation switching
    const sections = {
        'btn-home': 'home-section',
        'btn-stats': 'stats-section',
        'btn-settings': 'settings-section'
    };

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            // Update button active state
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Toggle sections
            const activeSectionId = sections[btn.id];
            document.querySelectorAll('.content-section').forEach(section => {
                if (section.id === activeSectionId) {
                    section.classList.remove('hide');
                } else {
                    section.classList.add('hide');
                }
            });
        });
    });

    // Initialize UI
    updateUI();
});
