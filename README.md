# Corona to Earth

An interactive 3D story of the solar wind, from the corona to Earth, told in six levels with one Sun, one heliosphere and one camera that never cuts.

**[Open the live page](https://aapnegara.github.io/corona-to-earth/)**

I use it to study for the course *Plasma Physics of the Sun* at KU Leuven. **The page itself is in Indonesian**; an English version may follow.

![Coronal holes and the slow wind around them](docs/wind-sources.jpg)

## The story

| Level | What you see | Question it answers |
|---|---|---|
| 1. Sun and corona | streamers, coronal holes, open and closed field lines | Why is the corona bright in some places and dark in others? |
| 2. Wind sources | fast wind from coronal holes, slow wind from the streamer belt | Where does the wind leave the Sun? |
| 3. Acceleration | the wind passing the sonic point | What pushes it out against gravity? |
| 4. Parker spiral | plasma moving radially while the field line winds up | Why is the field a spiral if the plasma moves straight? |
| 5. Heliospheric current sheet | the ballerina skirt, a lab to test its cause, and the solar cycle | Why is the sheet wavy, and does it change? |
| 6. Earth | sector crossings, fast wind running into slow wind, forward and reverse shocks | What do we measure at Earth? |

Two plasma parcels, *Si Cepat* (the fast one, blue) and *Si Lambat* (the slow one, orange), appear from level 2 onwards and meet in level 6.

## Testing the ballerina skirt

Level 5 has a lab where you can change the magnetic tilt, the solar rotation and the equatorial coronal hole.

| Tilt 20° | Tilt 0° |
|---|---|
| ![Wavy current sheet](docs/lab-tilt-20.jpg) | ![Flat current sheet](docs/lab-tilt-0.jpg) |

| Experiment | Current sheet | Fast–slow interaction at Earth |
|---|---|---|
| Tilt set to 0° | flat | still strong |
| Equatorial coronal hole removed | still wavy | weak |
| Rotation stopped | a flat, tilted plane | none |

So the tilt, together with rotation, makes the sheet wavy. The equatorial coronal hole is what puts the strong fast stream in Earth's path. At larger tilts (try 30°), wind from the polar holes reaches the equator too, and the interaction is strong even without the equatorial hole.

## The solar cycle

Level 5 ends with a slider that runs through 22 years.

![The Sun at solar maximum, with the butterfly diagram](docs/solar-maximum.jpg)

- **Sunspots** appear first at higher latitudes and later closer to the equator, which draws the butterfly diagram. Single spots do not migrate: each one appears and fades at its own latitude.
- **Polar coronal holes** are large at minimum and disappear towards maximum.
- **The current sheet** is almost flat at minimum and almost upright at maximum. The poles then swap polarity, so the magnetic pattern takes about 22 years to repeat.

## Run it

Open `index.html` in a browser with WebGL 2, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

There is no build step. [three.js](https://threejs.org) r128 loads from cdnjs, so you need an internet connection.

| Control | Action |
|---|---|
| Drag / scroll | turn the view / zoom |
| `←` `→` | previous / next scene |
| `F` | play as a film (a little over 3 minutes) |
| `H` | hide the text |
| `Space` | pause |

Add `#level-1` to `#level-6` to the address to open a level directly.

## The model

Everything on screen comes from one small model in `fisika.js`:

- **Magnetic field:** a dipole tilted by 20°, with a source surface at 2.5 R☉. Field lines outside it are open and radial.
- **Wind speed:** 690 km/s from coronal holes and 365 km/s around the streamer belt, as measured at 1 AU.
- **Acceleration:** the isothermal Parker solution at 1 MK (sonic point at 5.8 R☉), rescaled to those two speeds.
- **Rotation:** 25.4 days. Plasma co-rotates out to 10 R☉, then moves radially.
- **Stream interaction:** the reduced momentum equation used in HUX-type models, stepped outwards from 10 R☉ at each latitude:

$$\frac{\partial v}{\partial r} = \frac{\Omega}{v}\,\frac{\partial v}{\partial \phi}$$

- **Density:** mass conservation in the equatorial plane, plus a simple spreading term that stands in for pressure.

![A fast stream compressing slow wind](docs/cir.jpg)

### Simplifications

- This is a teaching model, **not an MHD simulation**.
- The Sun and Earth are enlarged and distances near the Sun are stretched, so the spiral angle looks slightly larger than it really is.
- The tilt and the shape of the coronal hole are examples, not data from a particular date. The tidy dipole suits solar minimum best.
- The rescaled Parker curve keeps one sonic point for both winds. In reality each wind has its own.
- The two shocks are drawn schematically. They usually form fully only beyond about 2 AU.
- Earth stays still, so the pattern returns every 25.4 days instead of about 27.
- The lab shows steady states, not the transition between them.
- The sunspots are random examples that follow the pattern of the butterfly diagram, not observations. They are drawn larger and last longer than real ones.
- In the solar cycle scenes the dipole simply turns over. On the real Sun it weakens, becomes disordered around maximum, and grows back with the opposite polarity.

## Files

| File | Contents |
|---|---|
| `index.html` | page layout and styling |
| `fisika.js` | the solar wind model, with no graphics |
| `dunia.js` | the 3D world: Sun, corona, field lines, particles, current sheet |
| `cerita.js` | scenes, text, camera, film mode, lab and self-test |

To translate the page, change the scene list `B`, the self-test list `QA` and the interface strings in `cerita.js`, and the fixed text in `index.html`.

## Sources

- Lectures 1 and 2 of *Plasma Physics of the Sun* (KU Leuven, 2026): corona, solar cycle and butterfly diagram, wind speeds and densities, Parker spiral, current sheet, interaction regions. Slides and transcripts are not included here. On the page, anything beyond the lecture is marked *tambahan* ("addition").
- E. N. Parker (1958), "Dynamics of the Interplanetary Gas and Magnetic Fields", *Astrophysical Journal* 128, 664.
- P. Riley and R. Lionello (2011), "Mapping Solar Wind Streams from the Sun to 1 AU: A Comparison of Techniques", *Solar Physics* 270, 575.

Built with the help of Claude (Anthropic).
