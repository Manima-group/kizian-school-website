# Kidzian: Kiddo mascot system report (demo v7)

## What was built
- **Guided tour removed completely.** There is no Start Tour button, no "Tour 1 of 8", no Next or Previous buttons, no progress dots, no large cards and no forced scrolling. I checked that none of these remain in index.html.
- **Kiddo is a layered rig, not one bouncing picture.** He is built from a separate body (with his original sleeves removed), a separate head that tilts, and two movable arms with hands that swing from the shoulders. His face has separate parts for blinking eyelids, happy eyes, blush, four mouth shapes (smile, talking, laugh and "oh"), thinking dots and a surprise mark.
- **Scroll-aware controller.** It uses IntersectionObserver with a 320 ms pause before reacting, so fast scrolling doesn't trigger a burst of animations. Only one scene plays at a time, and switching sections cancels the current one. Kiddo moves through these states: enter, speak, rest, then exit. Each section has an 8-second cooldown. The first visit to a section uses the full lines; a revisit uses a short line, or none at all in the reviews section. Scrolling up works the same as scrolling down.
- **Central scene registry.** All 11 scenes are defined in one list (`SCENES` in kiddo.js). Each scene sets the pose, entrance, exit, appearance mode, position, dialogue and a separate phone layout.
- **Speech bubbles.** They are small, sit next to Kiddo and close themselves after enough time to read them. They also have a × button. On phones, the bubble appears as a caption strip at the bottom of the screen so it never covers the page.
- **Pause control.** "Pause Kiddo" freezes and hides him and stops new scenes. Pressing it again resumes him.
- **Optional narration.** It is off by default and only starts when the visitor clicks "Voice off". It uses the browser's built-in speech, and the bubble works as the caption.
- **Reduced motion.** When the visitor's device asks for less motion, Kiddo still appears and talks, but without movement.
- **Program interactions.** Clicking a class makes Kiddo explain it, using only the name, age, timings and description already on the page. Clicking Play School triggers the moment with the girl: Kiddo is surprised, and the girl jumps and says "Wheee! Hi Kiddo!".

## Section scenes
| Section | Appearance | Gestures |
|---|---|---|
| Hero | Walks in from the left onto the hill | Waves, points up toward Enroll; the running kids reply "Hi Kiddo!" |
| About | Peeks out (head and hands only) beside the reading girl | Happy face; the reading girl answers "Shh… I'm at the best part!" |
| Our Approach (vision) | Rises from the bottom | Thinks (hand at chin, thought dots), then holds a book |
| Programs | Walks in from the right carrying his school bag | Points; explains each class you click |
| Founder | Sits on the edge of the founder card | Points toward Mrs. Radha Reddy's photo (does not cover it) |
| Why parents love us | Sits on the edge of the stats bar | Claps and laughs |
| Teachers | Enters from the right | Waves |
| Reviews | Pops in quietly between the heading and the rating | Head tilt; one short line, then he leaves you to read |
| Gallery | Hangs upside down from the top of the section | Laughs: "Oops! You found me!" |
| Admissions, then Contact | Sits on the enquiry form's edge, then walks over to the contact card | Points, then waves |
| Footer | Sits on the footer's top edge | Waves goodbye |

## Animation inventory
- **Poses:** idle, wave, bye, pointL, pointR, pointUpL, pointUpR, clap, think, excited (jump with arms up), surprise, laugh, tilt, book, dance, walk, run.
- **Expressions:** smile, talk, laugh, happy (^^ eyes), oh, plus blinking.
- **Modes:** full body, peek (head and hands only), perch (sitting on an edge, legs hidden behind it), hang (upside down, swinging).
- **Entrances and exits:** from the left, from the right, from the bottom, from the top, peek left or right, pop in.

## Still needed for the full spec
Some movements can't be done properly with the single standing picture of Kiddo we have. I have not faked them:
- **Real sitting with swinging legs:** needs a sitting picture of Kiddo. For now he "perches" behind an edge with his legs hidden.
- **Real leg movement when walking or running:** needs a short walk-cycle animation, or separate leg pictures. For now he moves along with a bob and swinging arms.
- **Turning around (back view) and dancing footwork:** need extra angles of Kiddo.
- **Lottie or Rive files:** none were supplied. Professionally rigged files would replace my arm drawings with fully matching 3D-style arms.
- **Recorded voice:** the narration uses the browser's built-in voice. A recorded child voice could be dropped in later.
- **Facilities and Curriculum sections:** these don't exist on the site yet. I put the curriculum line in the Approach scene and wrote no facilities scene, so nothing is invented.

## Testing done
All tests ran in headless Chrome:
- Screen sizes 1300×850 (desktop) and 390×780 (phone), with the page scrolled section by section.
- The page is the full single file. The automated test blocked fonts, stock photos and the map, so those weren't checked visually.
- Every scene appears in its own section with no JavaScript errors.
- Kiddo was checked against the founder photo, navigation, forms and buttons: none of them were covered.
- Clicking Play School and Junior KG produced the correct, accurate dialogue.
- Pause and resume both worked.
- Scrolling back up worked.
- Reduced motion worked.
- The enquiry form still submits.

Not tested: real iPhone or Android devices and Safari. Please check those on an actual phone.

## Performance
- Kiddo adds about 20 KB of pictures (WebP) plus about 15 KB of code.
- All animations use transforms and opacity, which phones handle smoothly.
- Only one Kiddo exists on the page, and only one scene runs at a time.
- When a scene ends, Kiddo leaves the screen, so his animations stop.
- The whole page is about 2 MB, mostly because the two animated kid illustrations are built in.
- For the production build, the pictures should be loaded as separate, lazy-loaded files instead of being built into the page.
