# Kidzian Malkajgiri website

Website demo for Kidzian pre-school, Malkajgiri, Secunderabad.

## View it

Open `index.html` in a browser. It is a single file with its illustrations built in. The gallery photos (Unsplash stock), fonts and map load from the internet.

This is a demo: the enquiry and newsletter forms do not send anything yet.

## What is here

| Path | Contents |
|---|---|
| `index.html` | The current demo page |
| `images/` | Separate copies of the pictures built into the page |
| `kiddo-source/v11/` | Source for the current Kiddo mascot and character animations |
| `kiddo-source/v12/` | Source for the full-screen painted home screen, with the exact pictures the build uses |
| `kiddo-source/` (the rest) | Scripts and styles from earlier design rounds, kept for reference |
| `docs/` | Reports on the Kiddo mascot and the V2 upgrade |

## Rebuild the page

```sh
python3 kiddo-source/v11/build7.py
python3 kiddo-source/v12/build8.py
```

The first script applies the v11 source to `kiddo-source/v11/base/index-v10.html`. The second adds the home screen and overwrites `index.html`. Any edit made directly to `index.html` is lost, so make changes in the source.

`kiddo2.js` is `engine_head.js`, `scenes.js`, `engine_body.js` and `engine_ctl.js` joined in that order. The build reads only `kiddo2.js`, so after editing a part, join them again:

```sh
cd kiddo-source/v11
cat engine_head.js scenes.js engine_body.js engine_ctl.js > kiddo2.js
```

The older build scripts and the `t1.py` to `t4.py` browser tests still use fixed `/tmp` paths, so they need those paths adjusted before they run.
