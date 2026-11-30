# Quantum Santa

Santa has a physics problem. On Christmas night 2026 about **64.7 million households** are
expecting him, spread over 37 time zones. This project works out where those households are,
what it would take to visit them as a classical particle, and why it is so much more comfortable
to be a wave.

![Where Santa has to be](worldmap.png)

## The numbers

| | As a particle | As a wave |
| --- | --- | --- |
| How he does it | One household after another, 1.8 ms each | Every order at once: a superposition of a number of routes with 477 million digits |
| Distance | At least 13.3 million km | Nothing travels |
| Acceleration | At least **24 million g** | About **0.009 g** (the drift of his average position) |
| What goes wrong | He is a thin film | He lasts about 2 × 10⁻²⁸ seconds before the air "observes" him |
| Could he hurry? | | Finishing even one time zone in that time needs 10⁷¹ g and 10²¹ times the speed of light |

For comparison, a rifle bullet in the barrel is about 90,000 g and an ultracentrifuge about a
million g. The working is in [METHODOLOGY.md](METHODOLOGY.md) and `santa_physics.py`.

## Where the households come from

Not from guesses. The count is built from public data:

- a 1 km population grid of the whole planet (European Commission JRC, GHS-POP 2025);
- the UN's count of children aged 3 to 8, the ages at which children believe;
- UN household statistics, to turn children into households (519 million of them);
- for each of 235 countries and territories, researched evidence on who actually expects **Santa**
  on the night of 24-25 December, as opposed to the Christkind, the Niño Dios, the Three Kings,
  St Nicholas, Ded Moroz, or presents handed over by the parents (`sources/santa_traditions.csv`,
  with the evidence in `sources/research_notes/`);
- the UTC offset in force at each place at midnight on Christmas morning.

The result is 64.7 million households, with a plausible range of 40 to 89 million. The United
States has 13.2 million, Brazil 6.5, Mexico 5.2, the UK 2.7, France 2.5 and Japan 2.4. Russia has
almost none (Ded Moroz comes at New Year), nor does Austria (the Christkind) or Ethiopia
(Christmas is on 7 January). The first stop is Kiritimati at UTC+14, with 147 households; the last
is American Samoa and Niue at UTC−11.

`data/` holds the result at several resolutions, from a quarter of a degree (186,920 cells) down
to one row per time zone. [METHODOLOGY.md](METHODOLOGY.md) explains every step, what the
uncertainty is, and where the evidence is thin.

## Why a wave

Quantum mechanics has a rule for things that can happen in more than one way. If anything at all
records which way it happened, you add the probabilities, and the world behaves classically. If
nothing in the universe records it, you add the *amplitudes* instead, and the alternatives
interfere like waves.

Did Santa come to your house before your friend's, or after? Either way both of you wake up to
presents. If nothing recorded the order (no camera, no child awake, not one stray photon), the
two histories cannot be told apart even in principle, and the rule says Santa is in a
superposition of both. This is not as fanciful as it sounds: the order of two operations on a
single photon has been put into superposition in the laboratory (the "quantum switch", Procopio
et al. 2015, Rubino et al. 2017). Scale that up to 64.7 million households and he is doing every
possible order at once.

What that *means* depends on whom you ask:

- **Many worlds.** Every order really happens. In one branch he came to you first, in another
  last. While nothing has recorded the difference those branches have not separated; they overlap,
  and that overlap is what behaves like a wave. The moment something does record it (a child
  peeking will do) the worlds go their separate ways and you are in just one of them.
- **Copenhagen.** There is no fact about where he is until someone looks. When someone does, he is
  in exactly one place, and nowhere else, which is the traditional reason for staying in bed.
- **Pilot wave.** There is one real Santa on one real route, steered by a wave that feels out
  every chimney at once.

All three predict the same presents under the same trees.

The probability of finding him in any particular place, if you did look, is proportional to the
number of households there whose night is in progress. That distribution, zone by zone, is the
"wave function" in `data/timezone_latitude.csv` and in the chart below (strictly it is the
squared modulus, a probability).

![Santa's wave function, zone by zone](probability_histogram.png)

## How literally to take this

Not very. The household census and the classical bounds are real calculations from real data.
The quantum part is a metaphor with honest numbers attached: nothing here simulates a wave
function, and a 100 kg object in air would decohere in about 10⁻²⁸ seconds. The heaviest things
ever shown to interfere with themselves are nanoparticles some 3 × 10²³ times lighter than Santa.
For this to work he would have to be the best-isolated object in the universe: never seen, never
touched, never photographed. Which does match the evidence.

## The first attempt

The original version of this project (Christmas 2024) asked a language model, llama3.3, to
estimate the households in each of 720 cells. It put Brisbane in the northern hemisphere twice,
described the cell containing Sydney and Melbourne as "Southern Ocean ... mostly uninhabited",
and gave Tokyo and Berlin zero. Its total, 173.7 million, was not absurd; its map was. More than
half of the households in the data-driven census sit in cells the model called empty. The old
answers are kept in `legacy/llama3.3/` and `compare_with_llm.py` lines the two up.

## Running it

```
pip install -r requirements.txt
python fetch_sources.py          # downloads about 650 MB into cache/
python population_grid.py
python santa_households.py       # writes data/*.csv
python santa_physics.py          # writes data/physics.json
python compare_with_llm.py
python make_sqlite_database.py   # santa_routes.db, from data/
python worldmap.py
python probability_histogram.py
```

The last three need only `data/`, which is committed, so the database and both charts can be
rebuilt without downloading anything. Each program stands alone.

| File | What it does |
| --- | --- |
| `fetch_sources.py` | Downloads the population raster, borders and UN tables |
| `population_grid.py` | Assigns 8.2 billion people on a 1 km grid to countries |
| `sibling_model.py` | How many believing-age children share a household |
| `santa_households.py` | The census: believing households x Santa share, by place and time zone |
| `santa_physics.py` | Route, accelerations, number of orders, decoherence |
| `compare_with_llm.py` | The old language-model answers against the data |
| `make_sqlite_database.py`, `worldmap.py`, `probability_histogram.py` | Database and charts |
| `sources/` | The researched Santa traditions, regional weights and research notes |
| `video/` | The explainer video and everything needed to rebuild it |
