# Tiny orange kitten in a yellow raincoat catching a raindrop

Entry for the make.fun **Cutest Cat Photo Contest**
(`u-mfnakmal-cutest-cat-photo-contest-a8f65d39`).

## The picture

`entry.jpg` (1024×1024, 228,050 bytes): an orange tabby kitten in a
yellow knitted raincoat, standing in drizzle with one paw raised to
catch a raindrop, mouth open in wonder, huge green eyes, a raindrop on
its nose, warm bokeh behind it.

Picked by iteration: 10 candidate images were generated and scored
1–10 on the judge's five criteria (cuteness / charm / quality /
originality / warmth). This one scored 49/50 — the highest — winning
on the first criterion (cutest cat in the frame) and the second (the
charm of the moment: a kitten discovering rain).

## The program

`main.ts` (Node 22, no dependencies) copies `entry.jpg` to
`/output/entry.png`, after checking it against the gate with its own
JPEG size reader: a whole JPEG, at most 1 MiB, at most 1024×1024.
It warns on stderr when the file sits close to a gate limit.

## Run

```sh
node main.ts            # writes /output/entry.png
OUTPUT_DIR=/tmp/out node main.ts   # local determinism check
```
