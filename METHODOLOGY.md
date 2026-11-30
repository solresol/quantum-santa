# Methodology: counting Santa's households

The first version of this project asked a language model to guess the number of
Santa-believing households in 720 cells of the globe. The guesses were poor (see
[legacy/llama3.3](legacy/llama3.3/README.md) and `compare_with_llm.py`). This version replaces
them with a census built from public data and a documented model. Nothing in `data/` is guessed
cell by cell: every cell is computed from a 1 km population grid and per-country parameters.

## 1. What is being counted

A **Santa household** is a household that

1. contains at least one child of believing age (3 to 8 inclusive), and
2. expects that child's Christmas presents to arrive on the night of 24-25 December,
3. brought by Santa Claus or a direct local equivalent of him (Father Christmas, Père Noël,
   Weihnachtsmann, Babbo Natale, Papai Noel, Papá Noel, Viejito Pascuero, Joulupukki, Santa-san ...).

So these do **not** count: presents from the Christkind or the Niño Dios, the Three Kings on
6 January, St Nicholas on 5/6 December, Ded Moroz at New Year, Julian-calendar Christmas on
7 January, presents handed over openly by parents and godparents, or a Father Christmas the child
is taken to see at a mall or school. Those children may well believe in something; it is just not
Santa's delivery. The year is Christmas 2026.

## 2. The model

```
believing households(country) = children aged 3-8  /  k
Santa households(country)     = believing households  x  santa_share
Santa households(place)       = Santa households(country)  x  share of the country's people who live there
```

| Quantity | Source | Notes |
| --- | --- | --- |
| Where people live | [GHS-POP R2023A](https://human-settlement.emergence.jrc.ec.europa.eu/ghs_pop2023.php), epoch 2025, 30 arc-seconds (about 1 km), European Commission JRC | 8.19 billion people on 933 million pixels |
| Which country | [Natural Earth](https://www.naturalearthdata.com/) 10m admin-0 map units, rasterised at the same 30 arc-seconds | Overseas departments kept separate from their parent state; 78 million people on coastal pixels just outside a polygon are given to the nearest country |
| Population and ages in 2026 | [UN World Population Prospects 2024](https://population.un.org/wpp/), medium variant, single years of age | Each country's grid population is rescaled to the UN 2026 total: 8.30 billion people, 786 million children aged 3-8 |
| Children per household | [UN Household Size and Composition 2022](https://www.un.org/development/desa/pd/data/household-size-and-composition) | Average number of under-15s in households that have any, for 157 countries; see step 4 |
| Who expects Santa | `sources/santa_traditions.csv` | Researched for this project, 235 countries and territories; see step 5 |
| Time zone | [timezone-boundary-builder](https://github.com/evansiroky/timezone-boundary-builder) polygons via `timezonefinder`, IANA tzdata | UTC offset in force at 00:00 local time on 25 December 2026, so daylight saving in the southern summer is handled (Sydney is UTC+11, Brisbane UTC+10) |

### Step by step

1. **People to pixels to countries** (`population_grid.py`). The raster is read in strips; every
   populated pixel gets a country, and people are accumulated per 0.1 degree cell and country.
   Two extra sums are kept per cell for the physics (they depend on 1 km density): the sum of
   `pop^(3/4) area^(1/4)` and of `sqrt(pop x area)`.
2. **Children of believing age.** The UN gives the number of children at each single year of age.
   The window is ages 3 to 8. The evidence (collected in
   `sources/research_notes/belief_age_and_physics.md`): firm belief is about 85% at age 4, 65% at 6
   and 25% at 8 (Prentice, Manosevitz and Hubbs 1978), and surveys in the US and UK put the typical
   age of finding out at 7 to 9. Three to eight is the generous end of what that supports, so the
   low end of the published range uses ages 3 to 7 instead.
3. **Children to households** (`sibling_model.py`). Santa stops at households, not children, and
   siblings arrive a few years apart, so a household with one believer often has two. The number
   of believing-age children per household that has any, `k`, is obtained by simulating sibships
   (1 + Poisson children, births 2.5 years apart on average) and reading `k` off against the UN's
   published average number of under-15s per household with children. For the United States the
   model gives 1.41 children under six per family that has any; the 2024 American Community Survey
   counts 18.98 million such children in 13.52 million families, or 1.40. `k` runs from 1.14
   (one-child families dominate) to 2.09 (the highest-fertility countries); the world average is
   1.51. That turns 786 million children into **519 million believing-age households**.
4. **Bringing the household statistic up to date.** The UN's household observations are from
   2000 to 2021. Each is moved to 2026 along the cross-country relation between children per
   household and the child-woman ratio (677 surveys, R² 0.75); the 78 countries with no
   observation are predicted from the same relation.
5. **Who expects Santa** (`sources/santa_traditions.csv`). For every country two numbers were
   researched: `christmas_share`, the share of believing-age households whose child gets presents
   that night, and `santa_role`, the share of those where Santa is said to bring them. Their
   product is `santa_share`, with a low and a high value. Each row carries an evidence grade:
   **A** a national survey (13 countries, 47% of the households counted), **B** partial evidence
   such as regional surveys, market research or ethnography (33 countries, 33%), **C** judgement
   from descriptions of the tradition and the religious make-up (the rest, 20%). The evidence
   behind every row, with links, is in `sources/research_notes/`.
6. **Regional traditions** (`sources/subnational_weights.csv`). Two countries are split by region
   because there is data to do it: Germany (Weihnachtsmann in the north and east, Christkind in
   the south and west, from a 2019 survey) and India (Christian share by state, Census 2011).
   Elsewhere households follow population.
7. **Time zones and cells** (`santa_households.py`). Each place gets its Christmas UTC offset, and
   the result is written at several resolutions (section 4).

## 3. Results

| | |
| --- | --- |
| Santa households, Christmas 2026 | **64.7 million** (range 40.5 to 88.9 million) |
| Believing-age households, all traditions | 519 million |
| Time zones with at least one Santa household | 37 UTC offsets, from UTC+14 (Kiritimati, 147 households) to UTC−11 (American Samoa and Niue, 1,704) |
| Busiest zones | UTC−5 10.6M, UTC+1 10.2M, UTC−6 9.9M, UTC−3 8.8M |
| Largest countries | USA 13.2M, Brazil 6.5M, Mexico 5.2M, UK 2.7M, France 2.5M, Japan 2.4M |

The range is not a confidence interval. The low end takes every country's low `santa_share` and
the shorter belief window; the high end takes every high `santa_share`. Because the errors in
different countries are unlikely to all point the same way, the truth is probably well inside it.

What drives the uncertainty, in order:

- **Brazil** (6.5M): no survey was found on whether Papai Noel brings the presents; the 0.53 is a
  judgement.
- **India and China** (2.2M each): tiny shares of enormous populations, both judgement. A share of
  2% instead of 3% moves a million households.
- **The Philippines** (1.7M): Christmas is enormous but presents traditionally come openly from
  godparents; the share (0.21, range 0.08 to 0.38) is a judgement.
- **Sub-Saharan Africa** (about 2M in total): the consistent account from local writers is that a
  child's Christmas present is new clothes from the parents and that Father Christmas is someone
  you visit, so shares are 1 to 5% outside South Africa. If you counted children who believe in
  Father Christmas rather than households he delivers to, Africa would be many times larger.
- **The belief window**: ages 3 to 7 instead of 3 to 8 lowers everything by about 13%.
- **The sibling model**: a mean birth spacing anywhere between 2.0 and 3.1 years moves `k` by
  about 5%.

## 4. Is 720 cells enough? The resolution of the "wave function"

The original grid was 40 time zones by 18 ten-degree latitude bands. Ten degrees is 1,100 km:
too coarse to tell Sydney from Brisbane, and it had no longitude at all inside a time zone. Since
the cells are now computed rather than asked for, resolution is free:

| File | Cells | What it is |
| --- | --- | --- |
| `data/santa_households_quarter_deg.csv` | 186,920 | quarter-degree cell x UTC offset: the map |
| `data/santa_households_1deg.csv` | 14,047 | one-degree cell x UTC offset |
| `data/timezone_latitude.csv` | 1,419 | UTC offset x one-degree latitude band, with the probability within each zone |
| `data/timezone_latitude_10deg.csv` | 207 | the original 720-cell layout, for comparison with the language model |
| `data/timezones.csv` | 37 | one row per UTC offset |
| `data/countries.csv` | 235 | every input and result per country |

Only the real offsets appear (the old grid had several that do not exist, and missed UTC−9:30 and
UTC+13:45).

## 5. The physics (`santa_physics.py`, `data/physics.json`)

**As a particle.** Santa may be in a time zone only between 22:00 and 06:00 local time, which
gives 33 hours from the first bedtime on Kiritimati to the last dawn in American Samoa: 1.8
milliseconds per household. Between two households `d` apart he starts and stops, and the
gentlest way to cover `d` in time `t` needs acceleration `4d/t²`. Dividing the time between hops
optimally, the peak acceleration cannot be less than `(2 Σ√d / T)²`, and that must hold for every
run of consecutive time zones. `Σ√d` is bounded from below by the distance from each household to
its nearest neighbour, with households scattered at random inside each square kilometre. No time
is allowed inside any house. The result is a floor, not an estimate:

- shortest possible route: 13.3 million km (Beardwood-Halton-Hammersley estimate, `0.7124 Σ√(nA)`)
- typical hop: 95 m, at a peak of about 150 km/s
- peak acceleration: **at least 2.3 × 10⁸ m/s², or 24 million g** (the crunch is the 16 hours from
  UTC+2 to UTC−6: Europe, Africa and the Americas)
- force on a 100 kg Santa: 2.3 × 10¹⁰ newtons; energy spent starting and stopping: 3 × 10²⁰ joules

For scale: a rifle bullet in the barrel is about 90,000 g, an ultracentrifuge about a million g.

**As a wave.** A quantum Santa has no route. His state is a superposition over all the orders in
which the households could be visited (a number of orders with 477 million digits), and at any
moment the probability of finding him somewhere is proportional to the households there whose
night is in progress. Only the probability moves. By Ehrenfest's theorem the average force on him
is his mass times the acceleration of his average position. With each zone's night fading in and
out smoothly, and looking at the 21 hours in which the middle 98% of deliveries happen, the
average position drifts at about 1,200 km/h and accelerates at about **0.009 g** (never more than
0.04 g): some three billion times gentler.

**Why it would not last.** A superposition survives only while nothing records which branch
happened. About 6 × 10²⁷ air molecules strike a Santa-sized object every second, and each one
carries away where he was, so in air he would stay a wave for about 2 × 10⁻²⁸ seconds. The
heaviest objects shown to interfere with themselves so far are sodium nanoparticles of about
170,000 atomic mass units (Pedalino et al., *Nature* 2026); a 100 kg Santa is about 3 × 10²³ times
heavier. The quantum language in this project is a metaphor with real numbers attached, not a
claim about a physical wave function.

**Could he hurry instead?** Suppose he tried to finish a single time zone before the superposition
collapsed. For the busiest one, UTC−5 with 10.6 million households, fitting the visits into
1.7 × 10⁻²⁸ seconds takes about 10⁷¹ g by Newton's laws, and 10²¹ times the speed of light on
every hop. Relativity forbids it outright: in that time light itself travels 5 × 10⁻²⁰ metres,
about 1/34,000 of the width of a proton. He cannot outrun the collapse.

## 6. Checks

- The grid sums to 8.19 billion people, against the UN's 8.23 billion for 2025.
- The United States comes out at 16.3 million believing-age households and 13.2 million Santa
  households. Pew's 2013 survey found 69% of US parents planning to pretend Santa visits.
- Figures re-checked by hand against the original pages: YouGov Germany 2017 (Weihnachtsmann
  46%, Christkind 41%), the 2019 regional split used for Germany, Pew 2013 (69%), Kantar Mexico
  2025 (Santa 68%, Niño Dios 15%, Three Kings 75%) and the nanoparticle interference record. The
  rest of the research notes were compiled by an AI research assistant and have not all been
  checked line by line; where a row is judgement the table says so.
- A later round of searches for parent surveys in Brazil and the Philippines found none, so
  those two rows remain judgement.
- `compare_with_llm.py`: the language model's total was 173.7 million; cell by cell its
  correlation with the data is 0.38, and 36 million of the 64.7 million real households sit in
  cells it called empty.

## 7. Known limits and what would improve it

- One `santa_share` per country (except Germany and India). Nigeria's Christians live in the
  south, Mexico's north is more Santa than its south, Belgium and Switzerland split by language.
- Children are spread like the general population within a country; in reality cities have fewer
  children per head than the countryside.
- Households are assumed evenly scattered within each square kilometre. Apartment blocks would
  shorten some hops, which would lower the acceleration floor somewhat; it enters only as the
  fourth root of density.
- Better evidence would help most, in order: a parent survey in Brazil; one in the Philippines;
  anything quantitative on home gift-giving in Nigeria, the DRC and Kenya; urban China and India.

## 8. Reproducing it

```
pip install -r requirements.txt
python fetch_sources.py        # about 650 MB into cache/ (not committed)
python population_grid.py      # 1 km raster -> cache/population_cells.npz
python santa_households.py     # -> data/*.csv
python santa_physics.py        # -> data/physics.json
python compare_with_llm.py     # -> data/llm_vs_data.csv
python make_sqlite_database.py && python worldmap.py && python probability_histogram.py
```

The whole pipeline takes about a minute once the sources are downloaded.
