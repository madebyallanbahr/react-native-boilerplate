"""
Generates the placeholder sound effects from the synthesis specs in the design (section 12, `SFX`):
short, round, bright attack, none longer than 400 ms. WAV 44.1 kHz / 16-bit / mono (section 12 "Formato").
Replace the files in assets/sfx with the final audio; keep the names (tokens `audio.sfx`).

  python3 scripts/make-sfx.py
"""
import math
import os
import random
import struct
import wave

RATE = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sfx')


def env(i, n, attack=0.004, decay=6.0):
    t = i / RATE
    a = min(1.0, t / attack) if attack > 0 else 1.0
    return a * math.exp(-decay * i / n)


def sweep(f0, f1, ms, wave_fn, gain=0.6, decay=5.0):
    n = int(RATE * ms / 1000)
    out, phase = [], 0.0
    for i in range(n):
        f = f0 + (f1 - f0) * (i / n)
        phase += 2 * math.pi * f / RATE
        out.append(gain * wave_fn(phase) * env(i, n, decay=decay))
    return out


def sine(p):
    return math.sin(p)


def square(p):
    return 1.0 if math.sin(p) >= 0 else -1.0


def triangle(p):
    return 2 / math.pi * math.asin(math.sin(p))


def mix(*tracks):
    n = max(len(t) for t in tracks)
    return [sum(t[i] for t in tracks if i < len(t)) / len(tracks) for i in range(n)]


def concat(*tracks):
    return [s for t in tracks for s in t]


def noise(ms, gain=0.5):
    n = int(RATE * ms / 1000)
    random.seed(7)
    out, y = [], 0.0
    for i in range(n):
        # one-pole low-pass that opens then closes: a soft "whoosh"
        cut = 0.05 + 0.25 * math.sin(math.pi * i / n)
        y += cut * (random.uniform(-1, 1) - y)
        out.append(gain * y * math.sin(math.pi * i / n))
    return out


SOUNDS = {
    'tap': sweep(520, 380, 50, sine, gain=0.55, decay=4),
    'confirm': concat(sweep(523, 523, 70, triangle, 0.5, 2), sweep(784, 784, 70, triangle, 0.5, 4)),
    'gem': mix(sweep(1046, 1046, 120, sine, 0.6, 5), sweep(1568, 1568, 120, sine, 0.6, 6)),
    'correct': sweep(660, 990, 180, sine, 0.6, 3.5),
    'error': sweep(170, 110, 160, square, 0.25, 3),
    'levelup': concat(*[sweep(f, f, 120, triangle, 0.5, 3) for f in (523, 659, 784, 1046)]),
    'whoosh': noise(220, 0.9),
    'lock': sweep(120, 100, 90, sine, 0.9, 7),
}


def write(name, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = min(1.0, 0.9 / peak)
    with wave.open(os.path.join(OUT, f'{name}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(s * scale * 32767)) for s in samples))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, samples in SOUNDS.items():
        assert len(samples) / RATE <= 0.48, name
        write(name, samples)
        print(f'{name}.wav  {len(samples) / RATE * 1000:.0f} ms')
