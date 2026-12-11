# Bloomin

A focus timer where every session grows a flower. Made for DES112.

Pick a tape for what you are doing (Study, Work, Cardio, Drive…), lock in, and a 3D circuit-board flower opens while that tape's music plays. Each finished session is saved to your Flower Library. Reflect adds up your focus time, breaks and reminders for the day and the week. If you swipe down to take a break, the screen fades into a starry night.

## Live links

- Project site: https://des112-f26.github.io/des112-bloom-os/
- App demo: https://des112-f26.github.io/des112-bloom-os/app/
- App 4.0 (built on 3.0: real flowers, retro poster): https://des112-f26.github.io/des112-bloom-os/app4/
- Repository: https://github.com/des112-f26/des112-bloom-os

To use it like an app on iPhone, open the demo in Safari, then tap **Share → Add to Home Screen**.

All data stays in your own browser (localStorage). Nothing is sent to a server.

## Folder layout

```
README.md          this file
src/               source code
  electric.html    the base app (single HTML file)
  cyber/           the "Cyber" look: cyber_today.py patches electric.html, cyber_today.css holds the styles
  cyber.html       the result of that patch (what the demo is built from)
  build/           build and patch scripts, app templates, icon generator
  modules/         flower, audio and water JavaScript modules
docs/              everything GitHub Pages serves
  index.html       project / documentation website
  assets/          icon, screenshots, demo video, research and Are.na images, photos
  app/index.html   the built, working demo
  app4/            version 4.0: the 3.0 app (index.html) plus a 4.0 layer (v4.css, v4.js) and real flower frames (flowers/)
```

The scripts in `src/build/` were written for the original working folder, so some of their paths still point to that layout.

## Credits

- Design and concept: Jean X
- 3D rendering: [three.js](https://threejs.org) (MIT License), loaded from jsDelivr
- Fonts: [Inter](https://fonts.google.com/specimen/Inter) and [Montserrat](https://fonts.google.com/specimen/Montserrat) from Google Fonts (SIL Open Font License)
- Background images on the Library, Lock in, Reminders and Reflect screens: provided by the designer
- Flower time-lapse videos in 4.0: Alstroemeria from Pexels ("Timelapse of alstroemeria flower blooming in darkness", Pexels free license); Garden Rose by Alex Tr, Peony by Zuzka Slaninková, Night Queen (Epiphyllum oxypetalum) by Grant Nielsen, Portulaca by Ajith Samuel (Wikimedia Commons, CC BY 3.0). Backgrounds removed and turned into frames for the app; the tools are in `src/app4-tools/`.

## How I used AI

I built this project with **Claude Code** (Anthropic's AI coding assistant) as a collaborator.

- **Me:** I came up with the idea, the visual direction and the reference images, and I made every design decision. I reviewed each version on my phone and told Claude what to change, for example the liquid-glass tab bar, the Montserrat header, the fluorescent pink pop-ups, the starry-night break and the circuit-board app icon.
- **Claude Code:** wrote and edited the HTML, CSS and JavaScript from my directions, built the 3D flower and the patch and build scripts, fixed layout bugs I found, and set up GitHub Pages and this repository.
- **How we worked:** Claude confirmed what I asked before each change, then I checked the result in a preview and asked for more changes until it matched what I wanted.
