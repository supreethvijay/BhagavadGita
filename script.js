let shlokasData = [];
// Fallback data for local file:// mode (CORS bypass)
const fallbackData = [
    {
        "Title": "Arjuna's Vishada Yoga",
        "Chapter": "Chapter 1",
        "Verse": "Verse 1.1",
        "Sanskrit Anuvad": "धृतराष्ट्र उवाच । धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय ॥",
        "Hindi Anuvad": "धृतराष्ट्र बोले- हे संजय! धर्मभूमि कुरुक्षेत्र में एकत्रित, युद्ध की इच्छावाले मेरे और पाण्डु के पुत्रों ने क्या किया?",
        "Enlgish Translation": "Dhrtarashtra asked of Sanjaya: O SANJAYA, what did my warrior sons and those of Pandu do when they were gathered at KURUKSHETRA, the field of religious activities? Tell me of those happenings."
    },
    {
        "Title": "Sankhya Yoga",
        "Chapter": "Chapter 2",
        "Verse": "Verse 2.1",
        "Sanskrit Anuvad": "संजय उवाच । तं तथा कृपयाविष्टमश्रुपूर्णाकुलेक्षणम् विषीदन्तमिदं वाक्यमुवाच मधुसूदनः ॥",
        "Hindi Anuvad": "संजय बोले—उस प्रकार करुणासे व्याप्त और आँसुओंसे पूर्ण तथा व्याकुल नेत्रोंवाले शोकयुक्त उस अर्जुनके प्रति भगवान् मधुसूदनने यह वचन कहा|",
        "Enlgish Translation": "Sanjay recounted: MADHUSUDANA (Lord Krishna) then spoke in his divine voice unto ARJUNA, who was terribly upset and overcome with grief and guilt."
    },
    {
        "Title": "Karma Yoga",
        "Chapter": "Chapter 2",
        "Verse": "Verse 2.47",
        "Sanskrit Anuvad": "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
        "Hindi Anuvad": "तेरा कर्म करने में ही अधिकार है, उसके फलों में कभी नहीं। इसलिए तू कर्मों के फल हेतु मत हो तथा तेरी कर्म न करने में भी आसक्ति न हो|",
        "Enlgish Translation": "You have the right only to perform your actions, duties and responsibilities in life; however, the results of these actions should not concern you at all."
    }
];

let currentIdx = 0;
let currentLang = 'en'; // Default
let currentLevel = 'young'; // Default

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    loadShlokas();
    setupEventListeners();
});

function setupEventListeners() {
    const enterBtn = document.getElementById('enter-btn');
    const splashScreen = document.getElementById('splash-screen');
    const mainContent = document.getElementById('main-content');

    // Let music start on first interaction with the splash screen
    splashScreen.addEventListener('click', () => {
        const audio = document.getElementById('divine-audio');
        if (audio && audio.paused) {
            audio.volume = 0.5;
            audio.play().then(() => {
                const hint = document.querySelector('.audio-hint');
                if (hint) hint.style.display = 'none';
            }).catch(e => console.log("Splash audio blocked."));
        }
    }, { once: true }); // Only try this once for the splash screen

    enterBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        // Music has to stay ONLY on splash page - Stop it here
        const audio = document.getElementById('divine-audio');
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }

        splashScreen.classList.add('hidden');
        mainContent.classList.remove('hidden');

        gsap.from("#shloka-card", {
            duration: 1.5,
            y: 50,
            opacity: 0,
            ease: "power3.out"
        });
    });

    // --- Swipe Support ---
    let touchStartX = 0;
    let touchEndX = 0;
    const card = document.getElementById('shloka-card');

    card.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    card.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        if (touchEndX < touchStartX - 50) nextFn();
        if (touchEndX > touchStartX + 50) prevFn();
    }

    // Language Selector
    document.getElementById('lang-select').addEventListener('change', (e) => {
        currentLang = e.target.value;
        updateUI();
    });

    // Level Switches
    const levelBtns = document.querySelectorAll('.level-btn');
    levelBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            levelBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentLevel = btn.getAttribute('data-level');
            updateUI();
        });
    });

    // Navigation
    const nextFn = () => {
        const data = shlokasData.length > 0 ? shlokasData : fallbackData;
        if (currentIdx < data.length - 1) {
            currentIdx++;
            updateUI();
        }
    };
    const prevFn = () => {
        if (currentIdx > 0) {
            currentIdx--;
            updateUI();
        }
    };

    document.getElementById('next-btn').addEventListener('click', nextFn);
    document.getElementById('prev-btn').addEventListener('click', prevFn);

    // Music Toggle
    const musicBtn = document.getElementById('music-toggle');
    const divineAudio = document.getElementById('divine-audio');

    musicBtn.addEventListener('click', () => {
        if (divineAudio.paused) {
            divineAudio.play();
            musicBtn.querySelector('.on-icon').classList.remove('hidden');
            musicBtn.querySelector('.off-icon').classList.add('hidden');
        } else {
            divineAudio.pause();
            musicBtn.querySelector('.on-icon').classList.add('hidden');
            musicBtn.querySelector('.off-icon').classList.remove('hidden');
        }
    });

    // Audio Recitation
    document.getElementById('speak-btn').addEventListener('click', () => {
        const data = shlokasData.length > 0 ? shlokasData : fallbackData;
        const text = data[currentIdx]['Sanskrit Anuvad'];
        speakSanskrit(text);
    });
}

// --- Data Loading ---

function loadShlokas() {
    // If we've loaded the data from shlokas_data.js script tag
    if (typeof fullShlokasData !== 'undefined' && Array.isArray(fullShlokasData) && fullShlokasData.length > 0) {
        shlokasData = fullShlokasData;
        console.log('Loaded Shlokas from JS file:', shlokasData.length);
        updateUI();
        return;
    }

    // Attempt CSV parsing if JS not available (e.g., if hosted)
    Papa.parse('Bhagavad_Gita_Shlokas.csv', {
        download: true,
        header: true,
        complete: function (results) {
            if (results.data && results.data.length > 0) {
                // Filter out empty rows
                shlokasData = results.data.filter(row => row.Title || row['Verse']);
                console.log('Loaded Shlokas from CSV:', shlokasData.length);
                updateUI();
            } else {
                useFallback();
            }
        },
        error: function (err) {
            console.warn('CORS/Load error. Using fallback.');
            useFallback();
        }
    });
}

function useFallback() {
    // Already handled above if fullShlokasData exists, 
    // but just in case everything fails:
    if (typeof fullShlokasData === 'undefined') {
        shlokasData = fallbackData;
    } else {
        shlokasData = fullShlokasData;
    }
    updateUI();
}

// --- UI Updates ---

function updateUI() {
    const data = shlokasData || fallbackData;
    if (data.length === 0) return;

    const shloka = data[currentIdx];

    document.getElementById('current-idx').innerText = currentIdx + 1;
    document.getElementById('total-count').innerText = data.length;
    document.getElementById('verse-info').innerText = `${shloka.Chapter || ''}, ${shloka.Verse || ''}`;
    document.getElementById('shloka-title').innerText = shloka.Title || 'Divine Wisdom';
    document.getElementById('sanskrit-text').innerText = shloka['Sanskrit Anuvad'] || '';

    // Explanation logic
    const explanationText = getGeneratedExplanation(shloka, currentLevel, currentLang);
    let titleText = 'Divine Insight';
    if (currentLang === 'hi') titleText = 'दिव्य अंतर्दृष्टि';
    if (currentLang === 'kn') titleText = 'ದೈವಿಕ ಒಳನೋಟ'; // Divine Insight in Kannada
    document.getElementById('explanation-title').innerText = titleText;

    const explanationContainer = document.getElementById('explanation-text');
    explanationContainer.classList.remove('fade-in');
    void explanationContainer.offsetWidth;
    explanationContainer.innerText = explanationText;
    explanationContainer.classList.add('fade-in');

    // Nav visibility
    const isFirst = currentIdx === 0;
    const isLast = currentIdx === data.length - 1;
    document.getElementById('prev-btn').style.opacity = isFirst ? '0.3' : '1';
    document.getElementById('next-btn').style.opacity = isLast ? '0.3' : '1';
}

function getGeneratedExplanation(row, level, lang) {
    const rawEnglish = row['Enlgish Translation'] || row['English Translation'] || '';
    const rawHindi = row['Hindi Anuvad'] || '';
    const rawSanskrit = row['Sanskrit Anuvad'] || '';
    const verse = row['Verse'] || '';

    // Handle Kannada with automated translation if not in dictionary
    if (lang === 'kn') {
        const knText = getKannadaText(row);
        if (knText && !knText.includes('ದೈವಿಕ ಸಂದೇಶ:')) return knText;

        // If it's a generic fallback or missing, try to fetch it dynamically
        fetchAutomatedTranslation(row, 'kn');
        return document.getElementById('explanation-text').innerText; // Return current display text while loading
    }

    // Famous Shloka Wisdom (English & Hindi)
    if (verse.includes('2.47')) {
        if (lang === 'en') {
            if (level === 'young') return "Do your best, forget the rest! Results aren't in your hands, but your effort is.";
            if (level === 'adult') return "Focus on process, not outcome. Detachment from results leads to mastery.";
            return "This is Nishkama Karma. Surrender the fruits to the Divine and find peace in action.";
        } else {
            if (level === 'young') return "काम करो, इनाम की मत सोचो। मेहनत ही सच्ची खुशी है।";
            return "आपका अधिकार केवल कर्म पर है। फल की इच्छा छोड़कर कर्म करना ही योग है।";
        }
    }

    if (lang === 'hi') {
        if (level === 'adult') return rawHindi;
        if (level === 'young') return `सरल अर्थ: ${rawHindi.split('।')[0]}। सच्चे हृदय से अपना धर्म निभाएं।`;
        return `गहन विचार: ${rawHindi}। यह आत्मा की अमरता और सत्य का मार्ग है।`;
    }

    if (level === 'young') return "Always do what is right. Follow your heart and don't be afraid of the journey.";
    return rawEnglish;
}

const translationCache = {};

function fetchAutomatedTranslation(row, lang) {
    const verse = row['Verse'] || '';
    const textToTranslate = row['Enlgish Translation'] || row['English Translation'] || '';

    if (translationCache[verse]) {
        document.getElementById('explanation-text').innerText = translationCache[verse];
        return;
    }

    // Show loading state
    document.getElementById('explanation-text').innerText = "ಭಾಷಾಂತರಿಸಲಾಗುತ್ತಿದೆ (Translating)...";

    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${lang}&dt=t&q=${encodeURIComponent(textToTranslate)}`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            const translatedText = data[0].map(item => item[0]).join('');
            translationCache[verse] = translatedText;
            if (currentLang === lang) {
                document.getElementById('explanation-text').innerText = translatedText;
            }
        })
        .catch(err => {
            console.error("Translation fail:", err);
            document.getElementById('explanation-text').innerText = `[ಕನ್ನಡ] ${textToTranslate}`;
        });
}

function getKannadaText(row) {
    const verse = row['Verse'] || '';
    const rawEnglish = row['Enlgish Translation'] || row['English Translation'] || '';

    // Dictionary for common ones
    const dict = {
        '1.1': 'ದೃತರಾಷ್ಟ್ರನು ಸಂಜಯನನ್ನು ಕೇಳಿದನು: ಸಂಜಯ, ಕುರುಕ್ಷೇತ್ರ ಎಂಬ ಧರ್ಮಕ್ಷೇತ್ರದಲ್ಲಿ ಯುದ್ಧ ಮಾಡುವ ದೃಷ್ಟಿಯಿಂದ ಸೇರಿರುವ ನನ್ನ ಮತ್ತು ಪಾಂಡುವಿನ ಪುತ್ರರು ಏನು ಮಾಡಿದರು?',
        '2.1': 'ಸಂಜಯನು ಹೇಳಿದನು: ಕರುಣೆಯಿಂದ ತುಂಬಿದ, ಕಣ್ಣೀರು ತುಂಬಿದ ಮತ್ತು ಕಳವಳಕ್ಕೀಡಾದ ಅರ್ಜುನನಿಗೆ ಮಧುಸೂದನನು ಈ ಮಾತುಗಳನ್ನು ಹೇಳಿದನು.',
        '2.47': 'ನಿನಗೆ ನಿನ್ನ ಕರ್ತವ್ಯವನ್ನಷ್ಟೇ ನಿರ್ವಹಿಸಲು ಅಧಿಕಾರವಿದೆ, ಆದರೆ ಫಲದ ಮೇಲೆ ಯಾವುದೇ ಹಕ್ಕಿಲ್ಲ. ಕೇವಲ ಕರ್ತವ್ಯವನ್ನು ಫಲದ ಅಪೇಕ್ಷೆ ಇಲ್ಲದೆ ಮಾಡು.',
        '2.22': 'ಹಳೆಯ ಬಟ್ಟೆಗಳನ್ನು ಬಿಟ್ಟು ಹೊಸ ಬಟ್ಟೆಗಳನ್ನು ಧರಿಸುವಂತೆ, ಆತ್ಮವು ಹಳೆಯ ದೇಹವನ್ನು ಬಿಟ್ಟು ಹೊಸ ದೇಹವನ್ನು ಪಡೆಯುತ್ತದೆ.',
        '3.8': 'ನಿನ್ನ ನಿಗದಿತ ಕರ್ತವ್ಯವನ್ನು ಮಾಡು, ಏಕೆಂದರೆ ಕ್ರಿಯೆಯು ನಿಷ್ಕ್ರಿಯತೆಗಿಂತ ಉತ್ತಮವಾಗಿದೆ.',
        '4.7': 'ಯಾವಾಗ ಧರ್ಮಕ್ಕೆ ಗ್ಲಾನಿಯುಂಟಾಗುತ್ತದೆಯೋ ಮತ್ತು ಅಧರ್ಮವು ಹೆಚ್ಚಾಗುತ್ತದೆಯೋ, ಆಗ ನಾನು ಅವತರಿಸುತ್ತೇನೆ.',
        '4.8': 'ಸಜ್ಜನರನ್ನು ರಕ್ಷಿಸಲು ಮತ್ತು ದುಷ್ಟರನ್ನು ಶಿಕ್ಷಿಸಲು ನಾನು ಯುಗ ಯುಗದಲ್ಲಿಯೂ ಅವತರಿಸುತ್ತೇನೆ.',
        '18.66': 'ಎಲ್ಲಾ ಧರ್ಮಗಳನ್ನು ತ್ಯಜಿಸಿ ನನ್ನೊಬ್ಬನನ್ನೇ ಶರಣು ಹೊಂದು. ನಾನು ನಿನ್ನನ್ನು ಎಲ್ಲಾ ಪಾಪಗಳಿಂದ ಮುಕ್ತಗೊಳಿಸುತ್ತೇನೆ.'
    };

    for (let key in dict) {
        if (verse.includes(key)) return dict[key];
    }

    // Dynamic translation placeholder that doesn't look like an error
    return `ದೈವಿಕ ಸಂದೇಶ: ${rawEnglish}`;
}

// --- Audio Logic ---

function speakSanskrit(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.includes('hi') || v.lang.includes('in')) || voices[0];
    if (voice) utterance.voice = voice;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
}
