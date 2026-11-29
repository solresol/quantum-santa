> Working notes from the research pass behind `sources/santa_traditions.csv` (europe). They were compiled with an AI research assistant reading the cited pages. A handful of the headline figures were re-checked by hand against the original pages (see METHODOLOGY.md); the rest of the quotations were extracted automatically and have not all been checked, so treat them as leads rather than as verified quotes.

# Europe: notes behind europe.psv

Table: `sources/santa_traditions.csv` (45 rows, one per country in the list).

## How to read the numbers

- Every `christmas_share` and `santa_role` is my central estimate for households with a child aged about 3 to 8. Where a survey exists it is almost always of all adults or all households, so the step from the survey to "households with a young child" is my judgement. I say so in each paragraph.
- Religious composition is Pew's 2020 estimate for every country, read from Pew's Appendix C table (Feb 2026 report, same 2010-2020 dataset as the June 2025 report): https://www.pewresearch.org/wp-content/uploads/sites/20/2026/02/PR_2026.02.12_religious-diversity-around-the-world_appendix-c.pdf
- Muslim families are younger than average, so in western Europe I assumed the Muslim share of households with a young child is about 1.5 times the Pew population share, and that most (not all) of those households have no presents on 24-25 December. That multiplier is my assumption, not a sourced figure.
- Grades: 6 rows are A (GBR, DEU, ITA, ESP, AUT, CZE: a national survey figure quoted below), 8 are B (FRA, PRT, NLD, CHE, NOR, POL, UKR, RUS), 31 are C.
- The `sources` column lists only pages I opened and read. Figures I saw only in a search-result snippet (the page itself was blocked or never opened) are quoted below and marked "snippet only"; they are not in the table.
- The shared web-search budget ran out before I finished. Slovenia, Croatia, Greece (Greek-language sources), the Netherlands (Kerstman belief), Flanders and the Nordic countries got less searching than I planned; their rows lean on judgement.

## Your suspicions: confirmed or corrected

| Suspicion | Verdict |
|---|---|
| UK, Ireland, France: Santa near-universal | Confirmed for the UK with a survey (83% of parents of 3-6 year-olds say the child believes). France and Ireland: no direct survey found; consistent with tradition. The ceiling in the UK and France is the share of families who do not do Christmas presents, not the Santa story. |
| Germany: Weihnachtsmann / Christkind split | Confirmed, about 53 to 47 among those naming one of the two. North 83% and East 87% Weihnachtsmann; West 61% and South 69% Christkind. |
| Austria, Czechia, Slovakia, Hungary: Christ Child, low santa_role | Confirmed with surveys for Austria (Weihnachtsmann 3% vs Christkind 49% of households) and Czechia (Santa 0.5% of families). Slovakia and Hungary: tradition only, no survey found. |
| Switzerland: Christ Child | Corrected in part. Christkind is only the German-speaking pattern; French- and Italian-speaking cantons favour Father Christmas (Swiss National Library). santa_role about 0.44, not low. |
| Spain: Reyes traditional, Papa Noel grown a lot | Confirmed, and the growth is larger than I expected: households with Papa Noel went from 34% (CIS 2001) to 53% (2016) to 60% (2026). |
| Italy: Babbo Natale dominant | Confirmed: 75% of children name Babbo Natale, 2% Gesu Bambino (Doxa 2016). |
| Netherlands, Belgium: Sinterklaas main, Christmas secondary | Half confirmed. Christmas has overtaken Sinterklaas as the gift occasion among Dutch adults, and 68% of Dutch children got Christmas presents in 2016. I found no evidence that those presents are attributed to the Kerstman, so santa_role stays low by judgement. |
| Poland: Mikolaj/Gwiazdor share | Only partly quantified: Mikolaj 46% of all households (2016), Gwiazdor and the non-Santa figures "less often" with no figures published. My 0.72 is a judgement. |
| Nordics: in-person delivery on the 24th | Confirmed by descriptions; one Norwegian survey. No Swedish, Danish or Finnish survey found. |
| Russia, Belarus: Ded Moroz, essentially zero | Confirmed for Russia: 5% "celebrate Catholic Christmas" (Levada 2014), 96% New Year. |
| Ukraine: St Nicholas, not Santa | Confirmed. About half or more now keep Christmas on 25 December, but presents are mainly a New Year (70%) and St Nicholas matter; 41% give at Christmas. |
| Greece, Cyprus: Agios Vasilis at New Year, 25th growing | Confirmed by descriptions only; no survey found. |
| Romania, Bulgaria on 25 December; Serbia, North Macedonia, Montenegro, Georgia Julian | Consistent with what I read; no surveys. |

## Priority countries

### United Kingdom (GBR) - 0.90 x 0.95 = 0.86, range 0.78-0.91, grade A
- Ipsos face-to-face omnibus, 526 parents of children aged 0-15, 25 Nov-5 Dec 2011: "83% of parents with a child aged 3 to 6 years old think their child believes in Father Christmas", falling to 8% for 11-15 year-olds.
- YouGov Big Survey on Christmas, 4,243 GB adults, 19-24 Nov 2025: 89% of Britons celebrate Christmas.
- YouGov, published 22 Jan 2021: 75% of British parents with children under 18 have told their children about Santa's naughty list (80% of mothers, 68% of fathers).
- Pew 2020: 49.4% Christian, 6.4% Muslim, 40.2% unaffiliated, 1.7% Hindu.
- Reasoning: the Ipsos 83% is already close to the product I want, because its base is all parents, including families who do not celebrate. I put christmas_share at 0.90 (89% of adults celebrate; non-celebrating families are mostly Muslim, who are over-represented among young families) and santa_role at 0.95. The split between the two factors is my judgement; the product is anchored on the survey.
- Snippet only, not opened: a King's College London study said 62% think parents should encourage belief in Santa, down from 75% in 1969.

### France (FRA) - 0.89 x 0.96 = 0.85, range 0.76-0.91, grade B
- Ipsos online omnibus, published 6 Dec 2021: "91% des Francais disent celebrer Noel avec la traditionnelle ouverture des cadeaux le 24 ou le 25 decembre pour 72% d'entre eux."
- HMA study reported by 24matins: 2,002 French parents; children stop believing at 6 years 8 months on average (the parents themselves at about 7 and a half).
- Pew 2020: 46.5% Christian, 9.1% Muslim, 42.6% unaffiliated.
- I found no French survey asking families whether they "do" Pere Noel. christmas_share 0.89 is 91% of adults celebrating, lowered a little because Muslim families are a larger share of young households. santa_role 0.96 is judgement from the tradition (Pere Noel is the only Christmas gift-bringer nationally; Saint Nicolas on 6 December in the north-east is an extra, not a substitute).

### Germany (DEU) - 0.92 x 0.50 = 0.46, range 0.38-0.53, grade A
- YouGov Omnibus, 999 adults, 2 Nov 2017: 46% say the Weihnachtsmann is the present-bringer, 41% the Christkind.
- Universitaet der Bundeswehr Muenchen (Rauschnabel and Brunner), representative survey of more than 1,000 people, 2019: Weihnachtsmann ahead in the North (82.9%) and East (86.6%); Christkind in the West (60.7%) and South (68.9%).
- APA-DeFacto analysis of 53,615 social-media posts, 20 Nov-19 Dec 2017: 78% Weihnachtsmann mentions in Germany, Bavaria 50/50, Christkind 8% in Bremen, 7% in Saxony, 6% in Thuringia. Mentions overstate the Weihnachtsmann relative to the surveys.
- Snippet only (the Statista page returned 403): a 2009 survey with Weihnachtsmann 45% overall, 36% West, 84% East; Christkind 39% overall, 47% West, 5% East.
- Pew 2020: 56.2% Christian, 6.5% Muslim, 36.1% unaffiliated.
- Reasoning: weighting the 2019 regional figures by rough regional populations (North 13m, East with Berlin 16m, West 29m, South 24m: my own weights) gives 53% Weihnachtsmann, the same as YouGov's 46/(46+41). I took santa_role 0.50 after allowing a few percent of gift-giving families with neither figure. Young children are somewhat concentrated in the west and south, which pushes slightly toward the Christkind. christmas_share 0.92 is judgement (Bescherung on Heiligabend is near-universal outside Muslim families).

### Italy (ITA) - 0.93 x 0.93 = 0.86, range 0.78-0.92, grade A
- Doxa for Groupon, "Santa Kids", web panel, 401 cases, parents and children aged 8-13, 11-15 Nov 2016 (Panorama, 16 Dec 2016; method sheet filed with AGCOM): 75% of the children say Santa Claus with his reindeer delivers the presents, "solo per il 2%" it is Gesu Bambino, and 65% of 11-year-olds say the real Babbo Natale is mum and dad. 64% write the letter, 85% among 8-10 year-olds.
- AstraRicerche for Magico Paese di Natale, 1,004 parents of children aged 4-14 (L'Unione Sarda, 16 Dec 2024): at least 9 in 10 children aged 4-6 believe in Babbo Natale, 3 in 4 at 7-8, 56% at 9, 33% at 10. In 52.4% of families someone dresses up as Babbo Natale to hand over the presents.
- Pew 2020: 80.5% Christian, 4.4% Muslim.
- Reasoning: the "9 in 10 at ages 4-6" figure is close to the product directly, on a panel that probably under-represents immigrant families. Santa Lucia (13 Dec, parts of Lombardy, Veneto, Emilia, Trentino) and the Befana (6 Jan) are additional occasions, not replacements, so I did not subtract for them. The 0.93/0.93 split is judgement.

### Spain (ESP) - 0.68 x 0.84 = 0.57, range 0.45-0.66, grade A
- CIS, January 2001 (Diario de Leon): 54.4% of households ask the Reyes Magos for their presents, 15.3% Papa Noel, 19% both, 10.7% neither. Papa Noel in 34.3% of households.
- CIS series 1983-2009 (Maldita.es): Reyes above half throughout; "casi un cuarto de los espanoles (24,3%)" received presents on both dates in 2009.
- El Independiente with a Google Surveys panel, December 2016: 42.9% have both, 10% only Papa Noel, 26% Reyes. Papa Noel in 52.9%.
- Beruby for Amazon, 2,000 respondents, 9-20 Oct 2026: 77% encourage the children they buy toys for to write the letter; 55% "celebra ambas tradiciones"; of those writing to only one, 33% the Reyes and 5% Papa Noel. Papa Noel in 60%.
- Pew 2020: 69.5% Christian, 3.6% Muslim, 26.4% unaffiliated.
- Reasoning: 60% of toy-giving households have a Papa Noel letter. I added about 8 points for homes where presents arrive on 24-25 December from the Tio de Nadal (Catalonia) or Olentzero (Basque Country, Navarre) without Papa Noel, giving christmas_share 0.68, of which about 0.57 are Papa Noel homes (santa_role 0.84). The 8 points are my judgement; I found no survey of the Tio or Olentzero. The Amazon sample is gift-buyers, not strictly parents of 3-8 year-olds.

### Poland (POL) - 0.97 x 0.72 = 0.70, range 0.55-0.82, grade B
- IBOR for RMF FM, published 21 Dec 2016 (sample size not given): presents are brought by sw. Mikolaj (46%) or by family members (33%); "rzadziej" by Gwiazdor, Gwiazdka, Dzieciatko or Aniolek, with no figures.
- Szymon Pifczyk's Facebook survey, 4,450 responses, explicitly not representative (Brilliant Maps; background in Notes from Poland): order of popularity Swiety Mikolaj, Gwiazdor, Dzieciatko, Aniolek, Gwiazdka, Dziadek Mroz. Gwiazdor in Greater Poland, Kujawy, Kashubia; Dzieciatko in Upper Silesia; Aniolek in Cieszyn Silesia and Lesser Poland; Gwiazdka in parts of Lesser Poland.
- PAP via dzieje.pl, 24 Dec 2022: presents are "pozostawionych najczesciej przez Swietego Mikolaja lub Gwiazdora".
- Pew 2020: 91.2% Christian.
- Reasoning: no published share for Gwiazdor or the non-Santa figures exists in what I found. The 46% is of all households; the 33% "family members" is mostly households without small children. For households with a young child I assumed Mikolaj about 58%, Gwiazdor about 14% (Santa-like, counted), Aniolek, Dzieciatko and Gwiazdka together about 21%, no figure about 7%. Those four numbers are my judgement from regional populations, hence the wide range.
- Snippet only: CBOS reported 20% (2013) saying someone dresses up as Mikolaj on Christmas Eve.

### Netherlands (NLD) - 0.68 x 0.25 = 0.17, range 0.06-0.32, grade B
- NOS Jeugdjournaal survey of children (NL Times, 26 Dec 2016): 96% celebrate Christmas, 93% have a tree, "68 percent receive gifts on Christmas".
- Wat vindt Nederland?, nearly 3,000 people, Nov 2019: 53% celebrate Christmas with presents; 51% do not celebrate Sinterklaas with presents.
- Raisin via Qualtrics, 810 gift-buyers, 5-10 Nov 2026: 36% buy only for Christmas, 13% only for Sinterklaas, 51% for both.
- Pew 2020: 35.1% Christian, 5.5% Muslim, 54.1% unaffiliated.
- Reasoning: christmas_share 0.68 is the children's survey figure, which is ten years old and probably a little low now. santa_role 0.25 is entirely my judgement: Dutch Christmas presents are normally exchanged openly under the tree, and the believed-in figure for this age group is Sinterklaas. I found no survey on whether Dutch children are told the Kerstman brings them. This is the weakest number among the large countries.

### Belgium (BEL) - 0.68 x 0.62 = 0.42, range 0.28-0.56, grade C
- iVox for Klarna, 1,000 respondents (L'Avenir and La Libre, 1 Dec 2020): 58 euros per child for Saint-Nicolas; Christmas presents go to the partner (55%), parents and grandparents (50%), children and grandchildren (44%).
- Snippet only: WES Research 2018, about 88% of families with children under six buy Saint-Nicolas presents.
- Pew 2020: 51.0% Christian, 6.8% Muslim, 39.0% unaffiliated.
- Reasoning: no survey of who brings Christmas presents. I treated French speakers (about 42% of households, my figure) as France-like with Saint-Nicolas added (85% get presents on 24-25 December, 90% of those from Pere Noel) and Flanders as Netherlands-like but a little warmer to the Kerstman (55% and 30%). All four inputs are judgement.

### Portugal (PRT) - 0.97 x 0.86 = 0.83, range 0.70-0.92, grade B
- Diario de Noticias, 23 Dec 2020: until the mid-1980s Portuguese children addressed their requests to the Menino Jesus; Pai Natal "so em meados dos anos 1980 adquiriu, entre nos, o protagonismo que hoje lhe conhecemos".
- Pew 2020: 85.1% Christian, 0.4% Muslim.
- No survey found. santa_role 0.86 allows for families, mostly practising Catholic, who still say the Menino Jesus. Judgement.

### Sweden (SWE) - 0.90 x 0.82 = 0.74, range 0.60-0.86, grade C
- Wikipedia, Christmas in Sweden: Jultomten "is the being who brings the gifts at Julafton"; he "delivers the gifts in person. This task is often performed by an old man who secretly dresses up as Jultomten and knocks at the door with a sack of gifts" (flagged citation needed there).
- Pew 2020: 60.8% Christian, 8.1% Muslim, 28.9% unaffiliated.
- No Swedish survey found on tomte visits. santa_role 0.82 allows for homes where labelled presents are simply handed out from under the tree. Judgement. Snippet only: YouGov, 86% of Swedes celebrate Christmas.
- Norway is the nearest evidence: Visendi poll (Kvinneguiden, 2005) with 85% of parents of children aged 0-10 saying small children should believe in the julenisse, and 62% of parents of six-year-olds saying their child believes.

### Romania (ROU) - 0.97 x 0.93 = 0.90, range 0.80-0.95, grade C
- Wikipedia gift-bringer list: Mos Craciun, with Jezuska or the Angel for the Hungarian minority; Mos Gerila on 31 December was the communist-era substitute (Wikipedia, Ded Moroz). RFE/RL Romania, 24 Dec 2021, on children's letters to Mos Craciun.
- Pew 2020: 98.5% Christian. The Romanian Orthodox Church keeps 25 December.
- No survey of families found. santa_role 0.93 subtracts the Hungarian minority and a few percent with no figure. Judgement. Snippet only: IRES, 83% habitually give presents at Christmas.

### Ukraine (UKR) - 0.30 x 0.15 = 0.045, range 0.01-0.12, grade B
- Rating, 1,000 respondents (Espreso, 20 Dec 2022): 11% will celebrate Christmas on 25 December, 25% on both dates, 55% on 7 January.
- Kantar Ukraine, 1,000 urban respondents aged 18-55, late 2023: 70% will give presents at New Year and 41% at Christmas; over 60% plan to celebrate Christmas on 25 December (18% before the full-scale invasion).
- Survey by the NGO Peredovi Pravovi Initsiatyvy, 5,000 respondents, 19-24 Dec 2024 (press release on Interfax-Ukraine; not an established pollster): about 51% on 25 December, 19% on 7 January, about 18% both.
- Wikipedia, Ded Moroz: shift from Did Moroz to Saint Nicholas, who is more popular in western Ukraine.
- Pew 2020: 83.4% Christian.
- Reasoning: Christmas has moved to 25 December for most, but the children's presents are tied to St Nicholas (6 December since 2023) and New Year. 0.30 for presents on 24-25 December is my reading of the 41% (adults, any Christmas date). santa_role 0.15 is judgement: there is no Santa story attached to Ukrainian Christmas.
- Snippet only: Rating, 76% had the St Nicholas present tradition in 2019, up from 65% in 2015.

### Russia (RUS) - 0.02 x 0.50 = 0.01, range 0.002-0.03, grade B
- Levada, 1,600 respondents, December 2014 (Interfax): 96% will celebrate New Year, 58% Orthodox Christmas on 7 January, 5% "Catholic Christmas".
- Pew 2020: 69.9% Christian, 8.2% Muslim, 20.2% unaffiliated.
- Reasoning: 5% of adults mark 25 December in some way, but children's presents come from Ded Moroz on New Year's Eve. I put 2% of households with presents on 24-25 December. Judgement. Snippet only: VCIOM 2014, 6% on 25 December.

### Greece (GRC) - 0.40 x 0.85 = 0.34, range 0.15-0.55, grade C
- whychristmas.com: "Gifts are often given on January 1, St. Basil's Day."
- Chasing the Donkey: "many kids do not get their presents on Christmas Day in Greece, but they will open them on New Year's Day; however, more modern Greek families have made a date shift to December 25th. As a result, many kids have started getting their presents on Christmas, others on January 1st, and many more on both days."
- Pew 2020: 89.5% Christian, 5.1% Muslim.
- No survey found. 0.40 is my judgement of "many, plus those doing both". When presents do come on the 25th they are still credited to Agios Vasilis, who is the Santa figure, hence santa_role 0.85. The range is wide on purpose.

### Austria (AUT) - 0.88 x 0.05 = 0.044, range 0.02-0.09, grade A
- Spectra survey (APA via Salzburg24, 24 Dec 2013): 74% have a tree, 67% have a Bescherung, "Das Christkind kommt zu 49 Prozent", the Weihnachtsmann "nur bei drei Prozent".
- APA-DeFacto social-media analysis, 2017: 72% Christkind mentions in Austria (80% Tyrol, 77% Carinthia).
- Pew 2020: 68.2% Christian, 8.3% Muslim.
- Reasoning: 3 / (49 + 3) is about 6% among households naming a bringer; 0.05 for families with young children. christmas_share 0.88 reflects the Muslim share of young families. Judgement on the second number.

### Switzerland (CHE) - 0.90 x 0.44 = 0.40, range 0.25-0.55, grade B
- Swiss National Library: there are no statistics; the Christkind "is more common in German-speaking Switzerland" and "Father Christmas is favoured by the French- and Italian-speaking cantons".
- Swiss National Museum blog: in German-speaking Switzerland the Christkind brings the presents on 24 December and Samichlaus brings nuts and mandarins on 6 December; today "Santa Claus and the Christkind coexist".
- APA-DeFacto social-media analysis, 2017: 72% Weihnachtsmann mentions in Switzerland (Bern 77%, Zurich 71%, Lucerne 55% Christkind). The same method overstated the Weihnachtsmann in Germany by about half.
- YouGov Switzerland: 8 in 10 have celebrated Samichlaus, 86% in German-speaking Switzerland and 62% in Romandie.
- Pew 2020: 61.6% Christian, 6.1% Muslim.
- Reasoning: language-region shares (about 62% German, 23% French, 8% Italian: my figures) times assumed Santa shares of 0.28, 0.85 and 0.60. Judgement throughout.

### Czechia (CZE) - 0.97 x 0.01 = 0.01, range 0.003-0.03, grade A
- Sanep (Novinky, 16 Dec 2014): Jezisek brings presents in 64.7% of households; Santa Claus in 0.5% of families; Deda Mraz 0.3%.
- Millward Brown (MediaGuru, 17 Dec 2014): 98% prefer a traditional Czech Christmas with Jezisek; 78% of children address their letters to Jezisek and none to Santa; 2% decorate with Santa.
- CVVM: Jezisek trusted by 77% and 85% in the two waves tabulated, Santa Klaus by 29% and 17%.
- Pew 2020: 26.4% Christian, 72.8% unaffiliated. Christmas with Jezisek is secular and near-universal here, which is why christmas_share is 0.97 despite the religious make-up.

### Slovakia (SVK) - 0.97 x 0.03 = 0.03, range 0.01-0.07, grade C
- Wikipedia gift-bringer list: Jezisko; Svaty Mikulas on 6 December. Pew 2020: 73.7% Christian.
- No survey found. Snippet only: Slovak Post said it received over 91,000 letters to Jezisko in 2020. Same pattern as Czechia assumed, with a little more room for Santa. Judgement.

### Hungary (HUN) - 0.97 x 0.05 = 0.05, range 0.02-0.10, grade C
- Wikipedia, Observance of Christmas by country: "the role of gift-giver on Christmas Day itself is assigned to the Christ Child"; Mikulas fills boots on the eve of 6 December. Gift-bringer list: Jezuska or Kis Jezus, with angels. Index.hu (24 Dec 2017) on Telapo being another name for the 6 December Mikulas, not a Christmas figure.
- Pew 2020: 72.4% Christian.
- No survey found. Judgement.

## Other countries (one line each; all grade C unless stated)

- IRL: Santa is the only gift-bringer; no survey opened. 0.96 x 0.98.
- LUX: Kleeschen on 6 December is the children's occasion; Christmas presents split between the Christkind and Pere Noel or Pai Natal in a population that is nearly half foreign-born. Judgement.
- NOR (B): Visendi 2005 figures above. DNK: presents are handed out from under the tree after dancing round it, with Julemanden as the story for children (Wikipedia, Christmas in Denmark); 0.70 is judgement. FIN: Joulupukki visits in person; no survey opened.
- ISL: the Yule Lads leave shoe gifts on the 13 nights before Christmas; the main presents on the evening of the 24th come openly from family. Under the brief's definition I put santa_role at 0.20 with a wide range (0.05-0.60); if shoe gifts on the morning of the 24th count, use the top of the range.
- BGR: Dyado Koleda returned after 1989 (Wikipedia, Ded Moroz); Christmas on 25 December; Pew 10.3% Muslim.
- CYP: Pew figures cover the whole island (24.4% Muslim). Greek-Cypriot households treated like Greece, slightly higher.
- MLT: Father Christmas; Pew 88.6% Christian.
- HRV: Djed Bozicnjak replaced Djed Mraz after 1991 and now overlaps with him; Mali Isus in traditional Catholic homes. 0.60 is judgement.
- SVN: three gift-bringers (Miklavz 6 Dec, Bozicek 24-25 Dec, Dedek Mraz 31 Dec); I assumed Bozicek reaches about 70% of young families. Judgement.
- SRB, MNE, MKD, BIH, XKX, ALB: New Year gift-bringer (Deda Mraz / Babagjyshi); presents on 24-25 December only in Catholic minorities (my estimates of their size), so christmas_share is 0.01 to 0.15.
- EST, LVA: Santa figure on Christmas Eve among ethnic Estonians and Latvians; I assumed about half of Russian-speaking families (roughly 30% and 37% of the population, my figures) keep New Year only. LTU: Kaledu Senelis, 92.2% Christian.
- BLR: Dzied Maroz at New Year; presents on 25 December only among Catholics. MDA: Mos Craciun, but mostly on New Year's Eve, and most of the country keeps 7 January. Both judgement.
- GEO, ARM, AZE, TUR: no presents on 24-25 December outside tiny minorities; New Year figures (Tovlis Babua, Dzmer Pap, Shakhta Baba, Noel Baba) do not count.
