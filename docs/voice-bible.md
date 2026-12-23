# NEXBEK — Voice Bible

**Status:** Approved voice direction; exact TTS providers/voices remain under test.  
**Project:** NEXBEK — Raqamli olamdan kelgan mehmon  
**Production:** Free 2D series, authored on Android with HTML, CSS and JavaScript.

## 1. Canonical voice direction

### NEXBEK
- **Voice profile:** young-sounding masculine voice; gentle, intelligent, curious and slightly mysterious.
- **Timbre:** warm, clear, soft-edged; natural rather than synthetic or heavily processed.
- **Delivery:** conversational, unhurried, with short natural pauses. Never sounds like a formal announcer.
- **Emotion:** restrained wonder, curiosity and kindness. Small shifts in pitch and energy are welcome; exaggerated cartoon acting is not.
- **Character distinction:** NEXBEK should sound like a young character discovering the world, not like the narrator.

### Narrator
- **Voice profile:** deep, calm masculine voice.
- **Timbre:** warm, resonant, steady and clear.
- **Delivery:** measured, cinematic and storybook-like. Use deliberate pauses at scene transitions.
- **Emotion:** quiet wonder and confidence; avoid theatrical overacting and commercial-announcer delivery.
- **Character distinction:** narrator is lower, steadier and more authoritative than NEXBEK.

## 2. Continuity rules

1. Once selected, preserve the exact provider, voice ID/name, language/locale, model/version and settings across episodes whenever available.
2. Save the original generated audio files. Do not regenerate already-approved dialogue unless necessary.
3. Keep a written record of speed, pitch, stability/style settings and pronunciation corrections.
4. Do not imitate a real actor or public figure. Use licensed stock AI voices or an explicitly consented voice.
5. Check each provider's current usage and commercial/publication terms before publishing an episode. “Free to test” does not automatically mean unrestricted commercial use.
6. Use Uzbek Latin text with consistent spelling and punctuation. Check names and expressive interjections manually.

## 3. Voice audition shortlist

### Candidate A — TTSMaker
- Uzbek male voice listed: **Sardor** (Microsoft voice).
- Free preview currently advertises up to 500 characters without sign-up; MP3 download is available. Free-account limits differ.
- Test for naturalness, emotional range and consistency.
- Link: https://ttsmaker.in/text-to-speech/uzbek/

### Candidate B — VoiceLab
- Public Uzbek preview lists **Gulnoza, Lola, Sardor and Xurshid**; WAV download is offered and the preview is limited to 280 characters.
- Test Sardor and Xurshid first for the two masculine roles; audition other voices only if they sound suitable.
- Link: https://voicelab.uz/text-to-speech/uzbek

### Candidate C — ElevenLabs (optional comparison)
- Uzbek voices and a free starting tier are advertised; the exact current allowance and usage terms must be checked in the account before production.
- Use only as a comparison if the free allowance is sufficient.
- Link: https://elevenlabs.io/text-to-speech/uzbek

### Not a primary match — OvozAI TTS v1
- Browser-local Uzbek TTS, one female voice, no emotion control in the current preview. Useful for testing Uzbek pronunciation, but does not match the approved masculine voice brief.
- Link: https://ovozai.uz/en/tts-v1

## 4. Audition scripts

Use the exact same text for every candidate in the same role. Do not add emotion tags in the first pass; compare the raw voices fairly.

### NEXBEK — test 1: awakening and curiosity

> Hmm... Bu nima? Men qayerdaman? Atrofimdagi bu chiroqlar juda qiziq ekan.

### NEXBEK — test 2: wonder and warmth

> Bu tovushlar... juda ajoyib ekan! Shamol ham gapiradimi? Men bu olamni yaxshiroq bilmoqchiman.

### NEXBEK — test 3: gentle humour

> Sen ham raqamlimisan? Yo‘qmi? Unda... sen bilan tanishsak bo‘ladimi?

### Narrator — test 1: cinematic opening

> Raqamli olamning sokin bag‘rida, kichik bir robot asta-sekin uyg‘ona boshladi. Uning oldida esa hali noma’lum bo‘lgan yangi dunyo turardi.

### Narrator — test 2: transition to nature

> Portal ortida uni butunlay boshqa olam kutardi. Bu yerda shamol esar, qushlar sayrar, yaproqlar esa mayin tebranardi.

### Narrator — test 3: storybook ending

> Ba’zan eng katta sarguzashtlar oddiy bir savoldan boshlanadi. NEXBEK uchun esa bu hali boshlanishi edi.

## 5. Audition scorecard

Score every sample from 1 to 5. Compare candidates only after listening to all samples at the same playback volume.

| Criterion | What to listen for |
|---|---|
| Uzbek pronunciation | Clear vowels/consonants; correct stress and word endings |
| Naturalness | No robotic rhythm, odd pauses or clipped syllables |
| Character fit | Matches the approved role profile |
| Emotional range | Can express wonder without overacting |
| Intelligibility | Understandable on a phone speaker |
| Consistency | Similar tone and quality across all three scripts |
| Practicality | Free allowance, downloadable audio and acceptable usage terms |

**Selection rule:** choose one voice for NEXBEK and one for the narrator only after both pass pronunciation and consistency checks. If no candidate passes, keep the role unassigned and test another free option; do not lower the character standard merely to finish quickly.

## 6. Audio production standards

- Keep dialogue, narration, music and sound effects as separate files/tracks.
- Suggested folder structure:

```text
assets/audio/
  voices/
    nexbek/
      auditions/
      approved/
    narrator/
      auditions/
      approved/
  music/
  sfx/
  mixes/
```

- File naming: `ep001_scene02_nexbek_line01_provider_voice_v01.wav`.
- Keep an untouched source export and a separate edited/mixed version.
- Do not apply strong reverb, pitch shifting or metallic filters to the voice. NEXBEK's robotic identity should mainly come from subtle servo and movement SFX, not from making speech hard to understand.
- Final mix must keep dialogue clearly above music and environmental effects.

## 7. First audition workflow

1. Open TTSMaker and VoiceLab on the Android phone.
2. Generate the three NEXBEK test lines with the available male candidates.
3. Generate the three narrator test lines with the same candidates.
4. Save every sample using the naming convention and record provider/voice/settings.
5. Listen with headphones and the phone speaker; score each sample.
6. Select provisional voices, then test them in the actual Episode 001 scene timing before locking them.

**Current status:** voice direction approved; auditions not yet generated or evaluated; final voice IDs are not selected.
