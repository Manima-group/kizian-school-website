# Kidzian demo: V2 upgrade report

File: `index.html` (same as `index-v11.html`). Backup of the previous version: `index-v10.html`.

## What changed
- **Girl's jump (the bug):** the old code only changed her left position. She now measures the chosen card and the programs area on every click and jumps in X and Y together, so she lands on the right card in any row. The jump has a curved arc, a crouch before take-off, a squash on landing, a small happy wiggle and an idle bob. Her bubble appears only after she lands, on whichever side has room. A new click cancels the old jump and starts from where she is on screen. She repositions after a resize, a rotation or fonts loading. There's a reserved strip above each row of cards, so she stands on the card's top edge without covering any card text, icon, time or button.
- **Kiddo and the girl:** when she jumps, Kiddo stops talking. If he is in her path he steps out; otherwise he looks surprised. He reacts and explains the class only after she has landed and spoken.
- **Collision checks:** before Kiddo enters, the page measures the real on-screen position of the text, photos, cards, icons, buttons, form fields, the girl, the running kids, the header and the floating buttons. He goes to his planned spot if it's clear, then to a nearby clear spot, and otherwise shows only a caption. His speech bubble is placed the same way, and its tail points at him. A check every 0.6 s moves him or the bubble if the layout shifts underneath, for example when reveal animations or the carousel move.
- **Scene picker:** it now uses the section under a focus line just below the sticky header, plus scroll speed and a settle delay. Fast scrolling skips the sections in between. Scrolling back gives a short line, and he never repeats himself while you stay in one section.
- **Lip sync:** the fixed looping mouth is gone. There are now 7 mouth shapes: rest, A, E/I, O/U, M/B/P, F/V and other consonants. With voice on, the mouth follows the browser's speech start, word-boundary, pause and end events, and each line moves on when the speech actually ends. With voice off, the mouth follows the caption as it types out. Voice stays off until the visitor taps "Voice", and the pitch was lowered to sound more natural.
- **Other fixes:**
  - Gallery opens with Enter, uses the arrow keys for next and previous, closes with Escape, and returns focus.
  - Class cards can be chosen with the keyboard.
  - The form is labelled as a demo, says nothing was sent and gives the phone numbers. The newsletter shows the same kind of message.
  - Header links no longer land under the sticky header.
  - Kiddo stops when the browser tab is hidden.
  - Removed a phone-width horizontal overflow.

## Tests run (headless Google Chrome 158 on Linux, Playwright)
- **Girl landing:** all six classes, plus a return trip, at 320, 360, 390, 412, 430, 480, 768, 1024, 1280, 1440 and 1920 px. This covers 2-, 3- and 6-column layouts. Every landing had her feet within 8 px of the card's top edge, inside the card's width, with no overlap on other cards and her bubble off all cards. Four rapid clicks always ended on the last card clicked.
- **Kiddo overlap audit:** all 11 sections at 320, 390, 768 and 1440 px, sampled six times per section. There were no overlaps between Kiddo or his bubble and protected content. On narrow phones several scenes fall back to caption-only, by design.
- **Lip sync:** tested with a simulated speech engine that sends real event timing. Speech start, word boundaries and end drove the mouth through all 7 shapes, and the line advanced only on the end event. When the browser's speech doesn't start, the captions carry on.
- **Fast scroll:** a fast scroll from top to bottom played only the final section. Scrolling back to About played it correctly.
- **Pause:** Pause hides Kiddo and stops speech, nothing plays while paused, and Resume picks up the section on screen.
- **Reduced motion:** the girl moves instantly and there are no errors.
- **Other features:** mobile menu, links, form, gallery keyboard and carousel all work.
- **Page health:** no JavaScript errors, no duplicate IDs and no broken in-page links at any tested width.

## Honest limitations
- No recorded voice was supplied, so narration uses the browser's built-in voice. That voice varies by device and its mouth timing is approximate, not phoneme-accurate. I could not hear real audio in the test browser.
- Kiddo's legs are part of one body image, so walking is a body bob and arm swing, not real leg steps. Sitting is shown by perching behind an edge. A cleanly separated leg layer would need new artwork.
- Not tested on real phones or in Safari or Firefox. Online photos (Unsplash) and the Google map were blocked in my test environment, so the gallery and map were checked without images.
- Frame rate was not measured on a real device.
