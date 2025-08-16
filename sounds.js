class SoundManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.musicPlaying = false;
        this.soundEnabled = true;
        this.currentNotes = [];
        this.stopFlag = false;
        
        // Music constants from the reference code
        this.TEMPO_BPM = 120;
        this.BEAT_SEC = 60 / this.TEMPO_BPM;
        this.GAIN_MAIN = 0.08; // Lower for background music
        this.NOTE_GATE = 0.92; // % of note length that sounds
        this.ATTACK = 0.005;
        this.RELEASE = 0.03;
        
        // Note frequencies
        this.NOTES = {
            "C4":261.63, "D4":293.66, "E4":329.63, "F4":349.23, 
            "G4":392.00, "A4":440.00, "B4":493.88, "C5":523.25, "REST":0
        };
        
        this.initAudioContext();
        this.createSounds();
    }
    
    initAudioContext() {
        try {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (e) {
            console.log('Web Audio API not supported');
            this.soundEnabled = false;
        }
    }
    
    createSounds() {
        if (!this.soundEnabled) return;
        
        // Create 8-bit style sound effects using Web Audio API
        this.sounds = {
            swing: this.createSwingSound.bind(this),
            hit: this.createHitSound.bind(this),
            jump: this.createJumpSound.bind(this),
            chicken: this.createChickenSound.bind(this),
            gameOver: this.createGameOverSound.bind(this),
            point: this.createPointSound.bind(this),
            levelComplete: this.createLevelCompleteSound.bind(this),
            hurt: this.createHurtSound.bind(this)
        };
    }
    
    playSound(soundName) {
        if (!this.soundEnabled || !this.audioContext) return;
        
        // Resume audio context if suspended (required for some browsers)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }
    
    createSwingSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }
    
    createHitSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.15);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.15);
    }
    
    createJumpSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }
    
    createChickenSound() {
        // Create a "bawk bawk" chicken sound
        const times = [0, 0.15, 0.3];
        
        times.forEach((time, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(400 + index * 50, this.audioContext.currentTime + time);
            oscillator.frequency.exponentialRampToValueAtTime(300 + index * 30, this.audioContext.currentTime + time + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime + time);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + time + 0.1);
            
            oscillator.start(this.audioContext.currentTime + time);
            oscillator.stop(this.audioContext.currentTime + time + 0.1);
        });
    }
    
    createGameOverSound() {
        const frequencies = [523, 494, 466, 440, 415, 392, 370, 349];
        
        frequencies.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime + index * 0.1);
            
            gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime + index * 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + index * 0.1 + 0.3);
            
            oscillator.start(this.audioContext.currentTime + index * 0.1);
            oscillator.stop(this.audioContext.currentTime + index * 0.1 + 0.3);
        });
    }
    
    createPointSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }
    
    createLevelCompleteSound() {
        // Victory fanfare sound
        const notes = [
            {freq: 523, time: 0, duration: 0.2},    // C
            {freq: 659, time: 0.2, duration: 0.2},  // E
            {freq: 784, time: 0.4, duration: 0.2},  // G
            {freq: 1047, time: 0.6, duration: 0.4}, // C (high)
            {freq: 784, time: 1.0, duration: 0.2},  // G
            {freq: 1047, time: 1.2, duration: 0.6}  // C (high, held)
        ];
        
        notes.forEach(note => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(note.freq, this.audioContext.currentTime + note.time);
            
            gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime + note.time);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + note.time + note.duration);
            
            oscillator.start(this.audioContext.currentTime + note.time);
            oscillator.stop(this.audioContext.currentTime + note.time + note.duration);
        });
    }
    
    createHurtSound() {
        // "Ouch!" sound - descending tone to indicate getting hurt
        const oscillator1 = this.audioContext.createOscillator();
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator1.connect(gainNode);
        oscillator2.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Two oscillators for a richer "hurt" sound
        oscillator1.type = 'sawtooth';
        oscillator2.type = 'square';
        
        // Descending frequency to sound like "ouch"
        oscillator1.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator1.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 0.3);
        
        oscillator2.frequency.setValueAtTime(300, this.audioContext.currentTime);
        oscillator2.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
        
        // Volume envelope - sharp attack, quick decay
        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.1, this.audioContext.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator1.start();
        oscillator1.stop(this.audioContext.currentTime + 0.3);
        oscillator2.start();
        oscillator2.stop(this.audioContext.currentTime + 0.3);
    }
    
    playBackgroundMusic(level = 1) {
        if (!this.soundEnabled || this.musicPlaying) return;
        
        this.musicPlaying = true;
        this.stopFlag = false;
        
        if (level >= 3) {
            this.playWesternShowdown();
        } else {
            this.playBigRockCandyMountain();
        }
    }
    
    scheduleNote(startTime, noteName, beats) {
        const dur = beats * this.BEAT_SEC;
        const gateDur = dur * this.NOTE_GATE;
        if (noteName === "REST" || this.NOTES[noteName] === 0) return startTime + dur;

        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = "square"; // 8-bit square wave
        osc.frequency.value = this.NOTES[noteName];
        gain.gain.setValueAtTime(0, startTime);
        
        // Proper envelope with attack and release
        gain.gain.linearRampToValueAtTime(this.GAIN_MAIN, startTime + this.ATTACK);
        gain.gain.setValueAtTime(this.GAIN_MAIN, startTime + gateDur - this.RELEASE);
        gain.gain.linearRampToValueAtTime(0, startTime + gateDur);

        osc.connect(gain).connect(this.audioContext.destination);
        osc.start(startTime);
        osc.stop(startTime + gateDur + 0.02);

        this.currentNotes.push(osc, gain);
        return startTime + dur;
    }
    
    async playBigRockCandyMountain() {
        if (!this.musicPlaying) return;
        
        await this.audioContext.resume();
        
        // Your exact melody sequence converted to proper note format
        const MELODY = [
            // Line 1: C C D E   G G A G   F E D C
            {n:"C4",b:1},{n:"C4",b:1},{n:"D4",b:1},{n:"E4",b:2},
            {n:"G4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:1},{n:"D4",b:1},{n:"C4",b:2},
            
            // Line 2: C D E F   G A G F   E D C
            {n:"C4",b:1},{n:"D4",b:1},{n:"E4",b:1},{n:"F4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:1},{n:"D4",b:1},{n:"C4",b:2},
            
            // Line 3: C E G G   A G F E
            {n:"C4",b:1},{n:"E4",b:1},{n:"G4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:2},
            
            // Line 4: E G A A   G F E D C
            {n:"E4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:1},{n:"D4",b:1},{n:"C4",b:2},
            
            // Repeat lines 3-4 multiple times as specified
            {n:"C4",b:1},{n:"E4",b:1},{n:"G4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:2},
            {n:"E4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:1},{n:"D4",b:1},{n:"C4",b:2},
            
            {n:"C4",b:1},{n:"E4",b:1},{n:"G4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:2},
            {n:"E4",b:1},{n:"G4",b:1},{n:"A4",b:1},{n:"A4",b:1},{n:"G4",b:1},{n:"F4",b:1},{n:"E4",b:1},{n:"D4",b:1},{n:"C4",b:3}
        ];

        const startBase = this.audioContext.currentTime + 0.05;
        let t = startBase;

        // Schedule all notes
        for (const {n, b} of MELODY) {
            if (this.stopFlag || !this.musicPlaying) break;
            t = this.scheduleNote(t, n, b);
        }

        // Calculate total duration and set up loop
        const totalDur = t - startBase;
        setTimeout(() => {
            if (this.musicPlaying && !this.stopFlag) {
                this.playBigRockCandyMountain(); // Loop
            }
        }, totalDur * 1000 + 1000); // 1 second pause between loops
    }
    
    async playWesternShowdown() {
        if (!this.musicPlaying) return;
        
        await this.audioContext.resume();
        
        // Western-style melody inspired by Sergio Leone films
        const WESTERN_MELODY = [
            // Opening phrase - tense and sparse
            {n:"E4",b:4},{n:"REST",b:2},{n:"E4",b:2},{n:"REST",b:2},
            {n:"G4",b:4},{n:"REST",b:2},{n:"G4",b:2},{n:"REST",b:2},
            
            // Main theme - iconic whistle-like melody
            {n:"E4",b:2},{n:"F4",b:2},{n:"G4",b:4},{n:"C5",b:4},
            {n:"B4",b:2},{n:"A4",b:2},{n:"G4",b:4},{n:"REST",b:4},
            
            // Variation - building tension
            {n:"D4",b:2},{n:"E4",b:2},{n:"F4",b:4},{n:"A4",b:4},
            {n:"G4",b:2},{n:"F4",b:2},{n:"E4",b:4},{n:"REST",b:4},
            
            // Climax phrase - dramatic high notes
            {n:"C5",b:2},{n:"B4",b:2},{n:"A4",b:2},{n:"G4",b:2},
            {n:"A4",b:4},{n:"REST",b:2},{n:"G4",b:6},
            
            // Resolution - descending to minor mood
            {n:"F4",b:2},{n:"E4",b:2},{n:"D4",b:4},{n:"C4",b:4},
            {n:"E4",b:8},{n:"REST",b:4}
        ];

        const startBase = this.audioContext.currentTime + 0.05;
        let t = startBase;

        // Schedule all notes with Western-style harmonica sound
        for (const {n, b} of WESTERN_MELODY) {
            if (this.stopFlag || !this.musicPlaying) break;
            t = this.scheduleWesternNote(t, n, b);
        }

        // Calculate total duration and set up loop
        const totalDur = t - startBase;
        setTimeout(() => {
            if (this.musicPlaying && !this.stopFlag) {
                this.playWesternShowdown(); // Loop
            }
        }, totalDur * 1000 + 2000); // 2 second pause between loops
    }
    
    scheduleWesternNote(startTime, noteName, beats) {
        const dur = beats * this.BEAT_SEC;
        const gateDur = dur * this.NOTE_GATE;
        if (noteName === "REST" || this.NOTES[noteName] === 0) return startTime + dur;

        // Create harmonica-style sound with multiple oscillators
        const osc1 = this.audioContext.createOscillator();
        const osc2 = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        // Mix of triangle and square for harmonica-like sound
        osc1.type = "triangle";
        osc2.type = "square";
        
        osc1.frequency.value = this.NOTES[noteName];
        osc2.frequency.value = this.NOTES[noteName] * 0.5; // Sub-octave for richness
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.audioContext.destination);
        
        gain.gain.setValueAtTime(0, startTime);
        
        // Slower attack for dramatic Western feel
        gain.gain.linearRampToValueAtTime(this.GAIN_MAIN * 0.7, startTime + 0.1);
        gain.gain.setValueAtTime(this.GAIN_MAIN * 0.7, startTime + gateDur - 0.2);
        gain.gain.linearRampToValueAtTime(0, startTime + gateDur);

        osc1.start(startTime);
        osc1.stop(startTime + gateDur + 0.02);
        osc2.start(startTime);
        osc2.stop(startTime + gateDur + 0.02);

        this.currentNotes.push(osc1, osc2, gain);
        return startTime + dur;
    }
    
    playBaseLine() {
        if (!this.musicPlaying) return;
        
        // Bass line to accompany Big Rock Candy Mountain
        const bassLine = [
            // Matching the chord progression of the melody
            {freq: 262, duration: 1.6}, // C (low)
            {freq: 294, duration: 1.6}, // D
            {freq: 392, duration: 1.6}, // G
            {freq: 262, duration: 1.6}, // C
            
            {freq: 262, duration: 1.6}, // C
            {freq: 349, duration: 1.6}, // F
            {freq: 392, duration: 1.6}, // G
            {freq: 262, duration: 1.6}, // C
            
            {freq: 262, duration: 1.6}, // C
            {freq: 392, duration: 1.6}, // G
            {freq: 262, duration: 1.6}, // C
            {freq: 392, duration: 1.6}, // G
            
            {freq: 262, duration: 1.6}, // C
            {freq: 392, duration: 1.6}, // G
            {freq: 262, duration: 3.2}  // C (final, longer)
        ];
        
        let totalTime = 0;
        bassLine.forEach((note, index) => {
            setTimeout(() => {
                if (!this.musicPlaying) return;
                
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                // Use sawtooth wave for bass
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(note.freq, this.audioContext.currentTime);
                
                // Lower volume for bass
                gainNode.gain.setValueAtTime(0.04, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + note.duration);
                
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + note.duration);
                
                // Loop the bass line
                if (index === bassLine.length - 1) {
                    setTimeout(() => this.playBaseLine(), note.duration * 1000 + 2000);
                }
            }, totalTime * 1000);
            
            totalTime += note.duration;
        });
    }
    
    stopMusic() {
        this.musicPlaying = false;
        this.stopFlag = true;
        
        // Stop and disconnect any active nodes
        for (const node of this.currentNotes) {
            try { node.disconnect(); } catch(e){}
            try { if (node.stop) node.stop(); } catch(e){}
        }
        this.currentNotes = [];
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        if (!this.soundEnabled) {
            this.stopMusic();
        }
        return this.soundEnabled;
    }
}