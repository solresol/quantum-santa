> Working notes from the research pass behind `sources/santa_traditions.csv` (americas). They were compiled with an AI research assistant reading the cited pages. A handful of the headline figures were re-checked by hand against the original pages (see METHODOLOGY.md); the rest of the quotations were extracted automatically and have not all been checked, so treat them as leads rather than as verified quotes.

# Americas: notes behind americas.psv

## Read this first

- **Conventions I used.** christmas_share is the share of households with a 3-8 year old in which the
  child gets presents on the night of 24-25 December. santa_role is the share of those households in
  which Santa (or Papai Noel / Papa Noel / Viejito Pascuero / San Nicolas / Tonton Nwel) is credited.
  Where surveys allow several answers (Mexico, Colombia), a household that credits both Santa and the
  Nino Dios is counted as a Santa household, because the child is expecting Santa that night. If you
  want Santa-only households, the Colombian and Mexican figures should come down (see those entries).
- **Three countries plus the USA have a direct survey figure on who brings the presents**: USA, Mexico,
  Colombia, Costa Rica (grade A). Everything else is partial (B) or inferred (C).
- **Costa Rica is the most useful calibration point** for all the "Nino Dios" countries. Three Unimer
  polls put Santa at only 16-27% there, the Nino Dios at 28-43%, and "the parents, openly" at 32-44%.
  I had not expected the last group to be that large. It is the reason I did not put santa_role above
  about 0.8 anywhere in Latin America, even where Santa is the only gift-bringer figure.
- **Searching stopped early.** The session's shared web-search allowance ran out about two thirds of
  the way through, so the later rows (Venezuela, Ecuador, Bolivia, Paraguay, Uruguay, the Caribbean)
  rest on pages I could open directly without a fresh search. They are graded C accordingly.
- **Religious composition.** I could not open Pew's 2020 country table (the page came back truncated).
  For Guyana, Suriname and Trinidad and Tobago, the only places in this region where non-Christian
  shares are large, I used the census figures quoted on Wikipedia (opened; listed below). Everywhere
  else Christmas is a national, largely secular festival and the Christian share is not the binding
  limit; any religious shares I mention for those countries are from memory and are labelled so.
- **Figures seen only in search-result snippets, never opened**, are flagged as such below and are not
  in the sources column.

---

## Priority countries

### USA (grade A; 0.93 x 0.87 = 0.81, range 0.72-0.87)
Evidence, all national surveys:
- Pew, Dec 2013 (n=2,001): "Nine-in-ten Americans say they celebrate Christmas"; "Virtually all
  Christians (96%)"; "fully eight-in-ten non-Christians in America also celebrate Christmas"; 87% of the
  religiously unaffiliated; 86% plan to buy gifts. "Seven-in-ten parents (69%) with at least one child
  under age 18 say they plan to pretend" that Santa visits on Christmas Eve; 72% of all adults say they
  typically got a visit from Santa as children; one in five adults is the parent of a child who
  believes in Santa.
- Pew, Dec 2017: "Nine-in-ten Americans (90%) and 95% of Christians say they celebrate Christmas".
  The 2017 write-ups I opened carry no Santa figure, so I found nothing newer from Pew on Santa.
- HuffPost/YouGov, Dec 2015 (n=1,000): "Seventy-one percent of parents with kids ages 10 or under say
  at least one of their children thinks Santa Claus is real"; 13% say their kids have outgrown it; 12%
  say their kids never believed.
- YouGov, Dec 2025 (two samples of about 1,100): 56% of parents of children 18 or younger say their
  children believe; "Most parents of children under 18 (62%) also plan to pretend that Santa visited
  their home this year"; 92% of parents of under-18s plan to buy gifts.
- AP-AOL/Ipsos, Dec 2006 (n=1,000): "Fully 86 percent in the poll believed in Santa as a child".

How I got the numbers: christmas_share 0.93 is the 90-92% celebrating, nudged up because families with
young children celebrate and buy presents more than adults in general (92% of parents buy gifts). For
santa_role, the 69% and 62% figures cover parents of all minors, including teenagers; the right
comparison for ages 3-8 is the "kids 10 or under" poll, where only 12% never believed, giving about
85-88% of celebrating households. Your suspicion is confirmed, including for non-Christian families
(81% of non-Christians celebrate). The product is my judgement on top of those figures.

### Canada (grade B; 0.92 x 0.87 = 0.80, range 0.68-0.87)
- Research Co., Dec 2025 (n=1,002): 56% of Canadians say they learned "the truth" about Santa at age 9
  or younger and 28% at 10 or older, so 84% recall having believed; 72% are satisfied with how their
  parents handled it.
- Ipsos for CTV, Dec 2013 (n=2,535): 29% of adults say they "personally believe" in Santa (20% in
  Quebec, 35% in Atlantic Canada); 87% approve of Santa's performance. Not a measure of household
  practice, but it shows the figure is culturally universal.
I found no Canadian survey of parents. I set Canada equal to the USA on santa_role and one point lower
on christmas_share for its larger recent-immigrant non-Christian population (that adjustment is my
judgement, not a measured figure).

### Mexico (grade A; 0.75 x 0.80 = 0.60, range 0.48-0.72)
Your three-way split is confirmed, but Santa is stronger than I expected and the Nino Dios much weaker.
- Kantar "Estudio de Navidad 2025" (national online study, 3 Dec 2025), chart titled "Los Reyes Magos
  son quienes mas seguidores tienen para pedirles regalos", several answers allowed:
  Three Kings 74 / 68 / 67 / 75%, Santa Claus 66 / 59 / 62 / 68%, Nino Dios 20 / 18 / 22 / 15% in
  2022 / 2023 / 2024 / 2025. Two small residual groups (6% and 4% in 2025). Publimetro's report of the
  2024 wave names them: "Ya no hay ninos en mi casa o familia" 9% and "Ninguno" 5%.
- So among households that have children, Santa is asked for presents in roughly 68/90 = 76% (2025)
  and 62/86 = 72% (2024); the Nino Dios in about 17-26%.
- UVM Centro de Opinion Publica, 2018 (n=534, mostly university-educated): "A los ninos de mi familia
  les trae regalos Santa Claus" 68% agree (42% totally); "...el Nino Dios" 41% agree; "...los Reyes
  Magos" 79% agree; "En mi familia no celebramos la Navidad" 8% agree.
- TNS Research International, 2010 (Mexico City, Guadalajara, Monterrey): Three Kings 69%, Nino Dios
  45%, Santa 40%, none 7%. Compared with Kantar today this shows Santa displacing the Nino Dios over
  fifteen years.
- Kantar 2019 (n=500), single choice: Three Kings 43%, Santa 42%, Nino Dios 15%.
- Regional pattern (Publimetro 2022): presents on 25 December "principalmente al norte de Mexico",
  Three Kings in the centre and south. I found no survey with a regional breakdown; Mitofsky and GCE
  reports on this question either do not exist or returned 404.

How I got the numbers: Santa or the Nino Dios (a Christmas-night delivery) reaches about 80% of the
households with children in these urban/online samples. I cut that to 0.75 for the rural and poorer
south that online panels miss (judgement). Within that group Santa is about 72 of 80 in Kantar; I use
0.80 to allow for the Nino Dios heartland in the centre-west and for panel bias. Counting only
households that name Santa and not the Nino Dios would lower this little, since the Nino Dios is at 15%.

### Brazil (grade B; 0.80 x 0.66 = 0.53, range 0.36-0.68)
This is the weakest of the big rows. I found no Brazilian survey asking parents whether Papai Noel
brings the presents, despite several attempts (Datafolha, CNDL/SPC, Hibou, Opinion Box, Famivita).
- QualiBest, Nov 2023 (n=536, online, all classes): as a year-end tradition, 45% name "Troca de
  presentes na noite de Natal", 20% "Levar os filhos para ver o Papai Noel em Shoppings", 9% "A
  presenca do Papai Noel para entrega de presentes", 6% have no tradition. Only 36% of the sample live
  with a child, so the 20% is more than half of the households with children.
- MindMiners, Dec 2019 (n=500, online): 70% "sempre comemorar a data"; 55% intend to give presents and
  18% undecided; 26% of those not buying cite unemployment.
- Descriptive: Papai Noel / "Bom Velhinho" is the only gift-bringer figure; presents are exchanged after
  midnight on the 24th (whychristmas.com). CartaCapital reports that "muitos pais decidem nao passar a
  lenda adiante", for reasons of honesty, inequality and religion, with no numbers. BBC/Correio
  Braziliense: Jehovah's Witnesses do not celebrate; among Pentecostals practice "varia"; some
  fundamentalist churches tell members not to exchange presents.
- Seen only in search snippets (not opened): Hibou 2025, 49% of Brazilians will not buy presents and
  children are the first recipients among those who will; Datafolha/Abecs 2024, 62% intend to buy.

How I got the numbers (judgement throughout): only half to two thirds of adults buy presents, but
children come first, so I put 0.80 for households with a young child. For santa_role I assumed about
30% of such households are evangelical (from memory of the 2022 census, not verified here) with about
40% of them telling the Santa story, and about 80% of the rest: 0.3 x 0.4 + 0.7 x 0.8 = 0.68, rounded
down to 0.66. The range is wide on purpose. Brazil is where a proper survey figure would most change
the regional total.

### Colombia (grade A; 0.88 x 0.48 = 0.42, range 0.28-0.52)
Your suspicion is half right: the Nino Dios still leads, but Santa is not low.
- Kantar Insights Colombia, reported by Portafolio on 2 Dec 2025: among children under 12, "el Nino
  Dios es reconocido por el 63%", "Papa Noel/Santa Claus por el 50%" and "los Reyes Magos por el 19%" as
  the figures who bring the presents (the total exceeds 100%, so several answers were allowed). Also
  "El 89% de los colombianos pasa la Nochebuena en su hogar o en casa de un familiar". Sample size not
  published; I could not open Kantar's own release.
- colombia.com (2018): "La creencia dicta que es el Hijo de Dios quien trae los obsequios a los ninos
  en el pais", with Papa Noel described as a later commercial arrival.

How I got the numbers: christmas_share 0.88 is my judgement (near-universal custom, minus the poorest
rural households). santa_role 0.48 takes the 50% almost at face value, counting homes that credit both
figures. The overlap is at least 13 points, so Santa-only households could be as low as about 30%; that
is the bottom of the range.

### Argentina (grade B; 0.85 x 0.80 = 0.68, range 0.52-0.80)
- TNS Argentina, Dec 2011 (n=1,008, face to face, national): "el 60 % de los adultos comprara regalos
  con motivo de la Nochebuena"; about 9 in 10 buyers buy for children; the report's own phrase is
  "seis de cada 10 adultos argentinos encarnan a Papa Noel".
- Descriptive (whychristmas.com): Papa Noel or the Nino Dios bring presents on Christmas Eve, opened
  after midnight; some children wait for the Reyes Magos on 6 January.
- No survey of belief found. Seen only in snippets: Kantar TNS 2017, 15% of Argentines who celebrate do
  so without presents; Focus Market 2025, 67% of families keep the Three Kings tradition.
Both numbers are my judgement: 0.85 because children are the first recipients even in bad years, and
0.80 for Papa Noel because he is the only Christmas-night figure in common use and the midnight arrival
is a staged family ritual, less a discount for evangelical and "we tell them the truth" households
sized from the Costa Rican and US polls.

### Peru (grade B; 0.80 x 0.60 = 0.48, range 0.32-0.62)
- Activa Research, Dec 2019 (n=609, online panel): 95% celebrate Christmas (99% of those with
  children); 86% give presents (97% of those with children, 79% in the lowest income group). Top-three
  symbols of Christmas: nativity scene 48%, tree 44%, dinner 42%, Nino Jesus 40%, presents 23%, Papa
  Noel 17%.
- Ipsos, Dec 2024 (n=1,205, urban and rural, face to face): only 11% name "Intercambiar regalos el dia
  de Navidad" among their three main Christmas activities (9% rural); 4% do nothing.
- Ipsos "Perfil del Nino 2014" (children 7-12): "Santa Claus es el personaje imaginario con mas
  creyentes".
- guiainfantil: "En muchas familias, los regalos son entregados por Papa Noel" but "en algunas zonas
  rurales, se mantiene la creencia de que es el Nino Jesus quien lo hace"; presents after midnight.
Compare Chile, where the same pollster finds the Viejito Pascuero at 38% and the Nino Jesus at 20% as
symbols: in Peru the order is reversed (17% against 40%). That is why I put Peru's santa_role well below
Chile's. 0.80 allows for rural and poor households the online panel misses. Both are judgements.

### Venezuela (grade C; 0.75 x 0.18 = 0.14, range 0.06-0.25)
Confirmed as a Nino Jesus country. Every Venezuelan source I opened speaks of "el regalo del Nino
Jesus": El Diario (Dec 2025) quotes a parent saying "el Nino Jesus hace lo que puede con la ayuda de
los papas" and never mentions Santa; Diario de Los Andes (Dec 2022) says "los tachirenses no pierden la
tradicion de comprar el regalo del Nino Jesus para sus hijos", with one shopper recalling "san Nicolas"
from her childhood. whychristmas.com lists both San Nicolas and the Nino Jesus, presents at midnight.
No survey found. santa_role 0.18 is my judgement, set a little below the measured Costa Rican level
(16-27%) because the Venezuelan sources mention Santa even less. christmas_share 0.75 reflects the
economic collapse: the custom persists but many families cannot buy.

### Chile (grade B; 0.92 x 0.82 = 0.75, range 0.60-0.85)
- Activa Research, Nov 2025 (n=1,226, online, national): top-three symbols of Christmas: dinner 51.2%,
  tree 49.4%, Viejito Pascuero 38.2%, Nino Jesus 20.3%, Three Kings 5.5%. 77% will give presents to
  family; 19.8% to nobody (26% in the lowest income group).
- GoToMarket, Dec 2025 (a consultancy projection, not a poll): "8 de cada 10 ninos menores de 12 anos"
  would get exactly what they asked the Viejito Pascuero for.
- Universidad de los Andes poll (n over 1,000): 47% associate Christmas mainly with a family gathering,
  22% with the birth of Christ.
- Seen only in snippets: Statista 2019, 95% celebrate; CNC 2025, 88-89% will buy presents.
No survey of belief. Judgement: the Viejito Pascuero is the only gift-bringer in use and Christmas is
largely secular, so 0.82, with 0.92 for presents on the night.

### Guatemala (grade B; 0.62 x 0.50 = 0.31, range 0.18-0.46)
- Kantar TNS Mercaplan, 2017, eight countries pooled (Guatemala, El Salvador, Honduras, Nicaragua,
  Costa Rica, Panama, Dominican Republic, Puerto Rico): "7 de cada 10 ninos creen que es Santa Claus o
  Papa Noel quien trae los obsequios en Navidad"; "En paises como Nicaragua, Costa Rica y Panama
  tambien hay quienes creen que es el nino Dios". No country split, no sample size, and Mercaplan
  panels are urban.
- Remitly's country guide says the opposite for the countryside: "Santa Claus isn't widely known in
  the country"; presents on Noche Buena are usually only for the younger children.
- whychristmas.com: "it is the custom to open presents shortly after midnight". Prensa Libre (2001)
  describes children of different faiths getting toys from Santa / San Nicolas.
The pooled 70% cannot be right for Guatemala as a whole: the same pooled figure includes Costa Rica,
where proper polls give Santa 16-27%. I read it as an urban, middle-class number. Guatemala is roughly
half rural with a large indigenous and evangelical population (from memory), so I set 0.62 for presents
on the night and 0.50 for Santa. Both are judgements.

### Ecuador (grade C; 0.80 x 0.50 = 0.40, range 0.22-0.55)
- El Comercio (Quito): in earlier decades "La figura de Papa Noel era casi inexistente; los obsequios
  solian ser entregados por el Nino Jesus".
- whychristmas.com now lists Papa Noel as the gift-bringer, presents exchanged on Nochebuena.
- Kantar via Primicias (Dec 2024): about 5% of families do not celebrate; 51% plan to give toys.
- El Universo (2009, 85 Guayaquil schoolchildren): 19% unsure whether "Dios, Papa Noel o los mismos
  padres" bring the presents. Too small to use, but it shows both figures in circulation.
No survey. An even split is my judgement: the tradition was the Nino Jesus, the present is mixed.

### Bolivia (grade C; 0.50 x 0.55 = 0.28, range 0.12-0.42)
- whychristmas.com: "present giving isn't very common"; "For many poor people and often in rural
  areas, Christmas isn't widely celebrated and it's just a normal working day"; some presents at
  Epiphany.
- Global Voices (2005), on the cities: "As soon as midnight strikes, the opening of the presents is an
  annual tradition".
No survey and no source on what children are told. I lowered christmas_share to 0.50 on the strength
of the rural description; 0.55 for Santa is a guess between urban Papa Noel practice and the Andean
Nino Manuelito devotion.

---

## Other countries, briefly

- **Costa Rica (A).** Unimer 2015, n=865 parents, Greater Metropolitan Area: tell children the presents
  come from the Baby Jesus 39%, tell the truth 32%, Santa/Colacho 27%. Unimer 2021, n=1,171 national
  online: parents 44%, Ninito Dios 28%, Santa 16%, both 10%, other 2%. Unimer 2011: Ninito 42.7% (55.8%
  in 2005), parents 33.3% (15%), Santa 20% (24.5%); 100% give presents at Christmas. Note Santa is not
  rising here; "the parents" is.
- **Honduras (B).** Mercaplan for La Prensa, 2007: "siete de cada diez menores creen en este personaje"
  (San Nicolas); 66% say he exists; 82% had not written to him. Old and urban; discounted for rural
  poverty.
- **El Salvador, Nicaragua, Panama (B).** Only the pooled Kantar 2017 figure above. Nicaragua set lower
  for its Nino Dios tradition and poverty, Panama higher. Judgements.
- **Puerto Rico (B).** Historian quoted by Metro (2016): the Three Kings are "mucho mas arraigada en la
  isla que la de Santa Claus", but "Santa Claus gano algo de terreno" because parents prefer to give on
  the 24th. Children typically get both; I assume near-US practice on the 25th.
- **Dominican Republic (B).** whychristmas.com: children "do not receive their presents ... until the
  evening/night of January 5". Diario Libre web poll (2019, only 20 respondents): 75% say their child
  believes in the Three Kings, 60% in Santa. Half of households on Christmas night is my judgement.
- **Cuba (C).** AFP via Ultima Hora (Dec 2023): Christmas Day restored as a holiday in 1997; toys
  scarce and dear; a grandmother chooses food and clothes over toys; a "Santa Clo" hands out sweets in
  Havana. Very low on both factors by judgement.
- **Haiti (C).** whychristmas.com describes Tonton Nwel filling straw-stuffed shoes. Charity sources I
  saw only in snippets say many poor children get nothing at home. 0.30 is a guess.
- **Jamaica (C).** Santa is the named gift-giver, but toys are bought on Christmas Eve at Grand Market,
  much of it openly with the children present, hence a low santa_role.
- **Trinidad and Tobago, Guyana (C).** Census: Trinidad and Tobago 2011 Christian 55.2%, Hindu 18.2%,
  Muslim 5.0%; Guyana 2012 Christian about 64%, Hindu 24.8%, Muslim 6.8%. Caribbean Beat describes
  Christmas as a national festivity "the large non-Christian communities join", so christmas_share is
  set above the Christian share. Judgement.
- **Suriname (C).** Census 2012: Christian 48.4%, Hindu 22.3%, Muslim 13.9%. Children's presents belong
  to 5 December: "Since 2013, the Sinterklaas feast on 5 December has been replaced by Kinderdag".
  That date does not count under your definition, hence 0.45.
- **Paraguay (C).** Ultima Hora (2016) reader round-up: the Three Kings are the tradition most mothers
  keep; several call Papa Noel foreign ("no existe en Paraguay porque no hay nieve"); some families
  exchange presents at midnight on the 24th. This contradicts the suspicion that Paraguay is a plain
  Papa Noel country, so I put it well below Argentina and Uruguay. No numbers exist.
- **Uruguay (C).** El Observador: more than half of Uruguayans have no religion, Catholics 33%; 25
  December is officially not Christmas. I found nothing I could open on household practice; the row
  assumes the Argentine pattern in a more secular society.
- **Bahamas, Barbados, Belize, XCB (C).** No country-specific evidence opened. English-speaking,
  US/UK-influenced Santa custom assumed; Belize lowered for its Mestizo and Maya communities.

## Sources opened that turned out to have no usable figure
Infobae 2012 (Argentina, expert opinion only); Estado de Minas 2014 (Brazil, anecdote); Meio &
Mensagem 2021 (Kids Corp survey of 650 Brazilian children, nothing on who brings presents); TGM
Research 2024 country pages (spending only); El Tiempo explainer (Colombia, no data); Prensa Libre
opinion column (Guatemala); YouGov 2020 (visits to see Santa only); Publimetro Dec 2025 (Mercado Libre
sales claim that Santa now out-delivers the Three Kings in 24 of 32 Mexican states, written as a
novelty piece with no method).
