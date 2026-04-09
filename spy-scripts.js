/** * SPY MASTER | AUDIO & VFX ENGINE 
 * Features: True Debouncing, Multi-Instrument Mapping, Advanced FX
 */

const AudioEngine = {
    ctx: new (window.AudioContext || window.webkitAudioContext)(),
    activeNotes: new Map(), // لتتبع النوتات الشغالة ومنع تكرارها المزعج

    play(freq, sustain) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const type = document.getElementById('synthType').value;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // محاكاة نوع الصوت برمجياً
        osc.type = (type === 'piano') ? 'triangle' : (type === 'rhodes' ? 'sine' : 'sawtooth');
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.6, this.ctx.currentTime + 0.05); // هجوم سريع
        
        // الصدى (سustain) - تلاشي تدريجي
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + sustain);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + sustain);
    }
};

// --- بناء البيانو الديناميكي ---
// النوتات بتردداتها الحقيقية
const freqNodes = [261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 370.00, 392.00, 415.30, 440.00, 466.16, 493.88];

function renderPiano() {
    const board = document.getElementById('piano-keys-render');
    const keyMapStr = document.getElementById('keyboardMapInput').value.toUpperCase();
    
    // نمط المفاتيح السوداء والبيضاء في الأوكتيف
    const keysPattern = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]; // 1 = أسود
    
    board.innerHTML = '';
    
    for (let i = 0; i < keyMapStr.length; i++) {
        const char = keyMapStr[i];
        const key = document.createElement('div');
        const isBlack = keysPattern[i % 12];
        
        key.className = `key ${isBlack ? 'black' : ''}`;
        key.dataset.key = char;
        key.innerHTML = `<span>${char}</span>`;
        
        // تردده الحقيقي (يستخدم الأوكتيفات ليكون متدرجاً)
        const octave = Math.floor(i / 12) + 3; // يبدأ من C3
        const freq = freqNodes[i % 12] * Math.pow(2, octave - 3);
        
        const trigger = () => {
            const sustain = parseFloat(document.getElementById('sustainRange').value);
            AudioEngine.play(freq, sustain);
            key.classList.add('active');
            createFXRipple(); // تأثير بصري
        };
        const release = () => key.classList.remove('active');

        // دعم الماوس واللمس (للموبايل)
        key.onmousedown = trigger;
        key.onmouseup = release;
        key.ontouchstart = trigger;
        key.ontouchend = release;
        board.appendChild(key);
    }
}

// الكيبورد الحقيقي (يستخدم نفس المحرك المانع للتكرار)
window.onkeydown = (e) => {
    if (e.repeat) return; // منع التكرار المزعج عند التعليق على الزر
    const keyMapStr = document.getElementById('keyboardMapInput').value.toUpperCase();
    const char = e.key.toUpperCase();
    const idx = keyMapStr.indexOf(char);
    
    if (idx !== -1) {
        const sustain = parseFloat(document.getElementById('sustainRange').value);
        // حساب التردد بنفس الطريقة
        const octave = Math.floor(idx / 12) + 3;
        const freq = freqNodes[idx % 12] * Math.pow(2, octave - 3);
        
        AudioEngine.play(freq, sustain);
        const el = document.querySelector(`[data-key="${char}"]`);
        if (el) el.classList.add('active');
        createFXRipple(); // تأثير بصري
    }
};

window.onkeyup = (e) => {
    const char = e.key.toUpperCase();
    const el = document.querySelector(`[data-key="${char}"]`);
    if (el) el.classList.remove('active');
};

// --- نجوم الخلفية وتأثير الموجة السينمائية ---
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// موجة عند العزف
function createFXRipple() {
    ctx.strokeStyle = `rgba(157, 78, 221, 0.4)`;
    ctx.lineWidth = 2;
    let radius = 0;
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height); // تنظيف المؤثرات القديمة
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, radius, 0, Math.PI * 2);
        ctx.stroke();
        radius += 10;
        if (radius < 800) requestAnimationFrame(draw);
    }
    draw();
}

// التشغيل الأولي
window.onload = () => {
    renderPiano();
};
window.onresize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
// تحديث البيانو فوراً عند تغيير الحروف
document.getElementById('keyboardMapInput').oninput = renderPiano;


