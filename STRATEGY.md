# Strategy — Draw the Cutest Puppy

## Judging criteria (in order, from RULES.txt)
1. A cute puppy drawn entirely with code (anything else loses outright).
2. Cuteness at first glance — immediate charm and aww factor.
3. Craft — composition, colour, detail.
4. Originality — a fresh, distinctive take, not a generic puppy picture.
5. Fit to the theme — clearly a cute-puppy image whose style supports the brief.

## Cuteness choices
- One puppy only, filling most of the frame so it reads instantly at any size.
- Oversized round head with a forehead tuft and cheek fluff (baby proportions).
- Huge glossy eyes with layered highlights, soft lashes and gentle brows — the
  single strongest "aww" cue at first glance.
- Floppy ears, a light-brown eye patch, blush cheeks, a shiny nose, a tiny
  tongue, and oversized paws that look too big for the pup.
- Cuteness is shown, never explained: there is no text in the image.

## Composition, colour, detail (craft)
- The pup peeks over a low wooden fence with both paws draped on top — a
  clear focal point with a gentle story.
- Warm pastel palette: cream sky, soft sun glow, clouds, green grass and
  white daisies frame the cream-and-tan pup without competing with it.
- A teal polka-dot bandana adds a distinctive colour accent and originality.
- Rendered at 2× and downsampled for soft anti-aliased edges throughout.

## Determinism and gate compliance
- Pure Node 22, no dependencies, no network, no Math.random, no Date, no
  external files: every shape is drawn from fixed coordinates.
- Output is a single whole PNG at exactly 1024×1024 pixels, well under the
  1 MiB gate cap, written to /output/entry.png and nowhere else.
- Two consecutive runs are byte-identical (verified by sha256 before commit).
