> Working notes from the research pass behind `sources/santa_traditions.csv` (asiapacific). They were compiled with an AI research assistant reading the cited pages. A handful of the headline figures were re-checked by hand against the original pages (see METHODOLOGY.md); the rest of the quotations were extracted automatically and have not all been checked, so treat them as leads rather than as verified quotes.

# Asia, Oceania, Middle East and North Africa: notes behind asiapacific.psv

Table: `sources/santa_traditions.csv` (58 rows: 57 countries plus XPI).

## How to read the table

- Religious shares are Pew Research Center 2020 estimates, read from the data embedded in Pew's "Religious Composition by Country" page (https://www.pewresearch.org/religion/feature/religious-composition-by-country-2010-2020/). Quoted below as "Pew 2020".
- Grades as I applied them:
  - A: a national survey figure directly supports the product (Japan, Australia, New Zealand).
  - B: I opened sources that give some number or solid reporting on the at-home practice, but the two central values are still my judgement (South Korea, Hong Kong, Vietnam, UAE).
  - C: inferred from the tradition and the religious make-up. This includes the Philippines, China, India and Indonesia, where I found no survey of parents.
- Limits of this pass: the shared web-search budget ran out partway through. Papua New Guinea, the Pacific islands, Israel, Jordan, Palestine, Malaysia and Singapore each got one search or none. Their rows are judgement from Pew shares and general descriptions.
- Pages I tried and could not open are listed at the end. None of them is in the `sources` column.

## Priority countries

### Japan (JPN): 0.72 x 0.84 = 0.60, range 0.48 to 0.70, grade A

Evidence, all from Bandai's annual "Kodomo Anketo" Christmas surveys (national internet panels of parents) unless stated:

- 2021 (Vol. 259, fieldwork 18-24 Oct 2021): "「クリスマスプレゼントをもらう」と回答した子どもは 85.8% (n=3,596)", children aged 3 to 12. Christmas party rate for the child generation 91.0%.
- 2024 (Vol. 262, 1-5 Nov 2024, 600 parents of 3 to 12 year olds who plan to buy a present): "プレゼントを渡す日（サンタさん来訪日）が「24 日または 25 日」という回答が 76.5％".
- Who the present comes from (parents of 0 to 12 year olds who plan to buy, n=800, multiple answer): "サンタクロース" 66.8% in 2017 (Vol. 240), 69.8% in 2018 (Vol. 248), 68.9% in 2019 (Vol. 255). In 2018 the split was Santa only 47.6%, parents only 20.1%, grandparents only 0.9%, several givers 30.4%.
- 2020 (Vol. 258, single answer, n=800): "最も多いのは「サンタクロース」(50.9%)". 340 of the 800 children were actively "asking Santa" (65.6% by letter, often left by the pillow).
- Iko-yo Family Lab, Sept 2025, 429 parents: child "believes in Santa" 71.7% at age 3-5, 76.3% at 6-8, 73.3% at 9-11, 48.5% at 12-14; 1.4% of families avoid the Santa story as policy. Iko-yo 2015 (N=239): about 90% of 3 to 7 year olds believe.
- HugKum (Shogakukan), Oct-Nov 2025, 682 parents of 0-12s: 255 of 600 "still fully believe", 159 partly believe or pretend.
- Rakuten Mama-wari 2020: 76.8% preparing a present (sample includes pregnant members); "over 60%" say Santa gives it.
- Pew 2020: 2.2% Christian, so this is almost entirely secular.

Derivation (my judgement on the last step): 85.8% of 3-12s get a present. For ages 3-8 I take Santa as the giver in about 78% of present-receiving homes (above the 0-12 average of about 68%, in line with the 72-76% belief rates), so about 0.67 of all households. Roughly 90% of Santa homes deliver on the night of the 24th, against 76.5% overall, giving about 0.60. Adding non-Santa presents given on 24/25 Dec gives christmas_share 0.72 and santa_role 0.84. The low bound applies the 76.5% timing figure and the 0-12 Santa share literally (0.858 x 0.765 x 0.69 = 0.45, rounded up slightly for the age group).

### Philippines (PHL): 0.70 x 0.30 = 0.21, range 0.08 to 0.38, grade C

I found no survey of parents. SWS and Pulse Asia Christmas releases that surfaced cover "expect a happy Christmas" and gift preferences only.

- Pew 2020: 91.5% Christian, 6.5% Muslim.
- Wikipedia, Christmas in the Philippines: "It is customary for godparents to give aguinaldo to their godchildren"; "Presents are commonly exchanged during nochebuena or on Christmas Day"; "Due to commercialization and secularization, figures such as Santa Claus have also become more mainstream."
- Philstar, 25 Dec 2019 (Rose Fres Fausto): "I did not grow up believing in Santa Claus", nor did her husband; "Most probably their Ilocano budget could only accommodate one Christmas gift per child"; "I remember having some friends who believed in Santa Claus."
- Daily Tribune, 19 Dec 2022: one boy believed until six because "my socks are always full"; his mother and aunt were the givers.
- Philstar, 25 Dec 2015: Manila street children know what Santa looks like and ask him for "Pera (money)"; it "remains unsure whether someone has seen Santa Claus delivering a gift inside a house."
- Not opened (HTTP 403), search snippet only: an IOL wire story "Santa not only for little Filipinos" reports an SWS poll of 1,200 adults in which 42% of adult Filipinos "believe in Santa Claus", mostly in the provinces and lower classes. I could not date it or read the question wording, so it carries no weight in the table.

Derivation (judgement): christmas_share 0.70 is the Christian share less households too poor to give anything beyond food and new clothes. santa_role 0.30 reflects that presents mostly come openly from parents, godparents and relatives, with the stocking-by-the-window Santa story a minority practice. The range is wide because nothing quantifies it.

### South Korea (KOR): 0.75 x 0.72 = 0.54, range 0.35 to 0.70, grade B

No Gallup Korea, Embrain or Hankook Research figure on Santa presents turned up.

- Pew 2020: 32.0% Christian, 48.3% unaffiliated, 19.0% Buddhist. Christmas is a public holiday.
- Daum Kids poll (Kakao press release, 15 Dec 2009): of 3,125 child internet users, 48.6% said Santa exists and 51.4% said he does not. Respondents are school-age web users, so younger children would score higher. Not a representative sample.
- Asia Economy, 11 Dec 2024, headline "산타 대신 챙겨줘야 하는 크리스마스선물" (the Christmas present you have to provide in Santa's place): a mother of a 7 year old whose child names the toy "Santa" should bring; about 100,000 won per gift.
- Yuga Crew parenting guide: daycares routinely ask parents to send in a wrapped present for Santa to hand over at the daycare Christmas event.
- YTN, 23 Dec 2025, and Asia Economy, 27 Dec 2024: parents struggling with the price of children's Christmas toys. No percentages.

Derivation (judgement): the reporting treats a "Santa present" for young children as the default across religious lines, so I set christmas_share 0.75 and santa_role 0.72. Neither number comes from a survey.

### Australia (AUS): 0.90 x 0.86 = 0.77, range 0.68 to 0.85, grade A

- Essential Report, 20 Dec 2016: "Do you or did you encourage your children to believe in Santa Claus/Father Christmas? (Based on those who have children)": Yes 78%, No 19%, Not sure 4%. Aged 18-34: 69%; 35-54: 78%; 55+: 83%.
- Essential Report, 15 Dec 2015, same question: Yes 80%, No 16%, Not sure 4%. Aged 18-34: 81%.
- Pew 2020: 46.8% Christian, 42.3% unaffiliated, 3.5% Muslim, 3.0% Hindu, 2.6% Buddhist.
- McCrindle: 3.9 million Australian households with children (context only).

Derivation: the Essential figure is already the product for all parents, 0.78 to 0.80. I shade it slightly to 0.77 for today's more diverse parents of young children. The split into 0.90 and 0.86 is my judgement.

### New Zealand (NZL): 0.90 x 0.87 = 0.78, range 0.68 to 0.87, grade A (dated)

- Colmar Brunton for Fly Buys, December 2007: "80 percent of parents with kids under ten say their little ones still believe in Santa and one in four families leave out milk and biscuits for him"; "Nearly half of all households have a Christmas stocking."
- Colmar Brunton "Great Kiwi Christmas" survey, 17 Dec 2010, over 500 people: "One in three New Zealand households will be leaving milk and cookies out for Santa this year."
- Pew 2020: 40.3% Christian, 51.4% unaffiliated.

Derivation: 80% of all under-tens includes babies and 8-9 year olds who have stopped, so the share for ages 3-8 was probably higher in 2007. I offset that against 19 years of immigration and keep the product near 0.78. The survey is old; treat the A as weaker than Japan's.

### China (CHN): 0.06 x 0.55 = 0.033, range 0.01 to 0.08, grade C

- Pew 2020: 1.8% Christian, 89.6% unaffiliated.
- Wikipedia: Christians "unofficially, and usually privately, observe Christmas"; many others "celebrate Christmas-like festivities... exchanging gifts, and hanging stockings"; commercial decoration in "large urban centers".
- whychristmas.com: Christmas "only generally celebrated in major cities"; "young couples will buy gifts for each other"; apples on Christmas Eve. Nothing on children's presents at home.
- No survey found in Chinese or English. The China Daily pieces on parents hiring Santa deliveries (2009, 2013) returned 404.

Derivation (pure judgement): about a quarter of young children live in large cities where perhaps a fifth of families do a Christmas Eve present; elsewhere 2-3%. That gives about 6% of households, a little over half of them with a Santa story. Because of China's size this row deserves a real data source if one exists.

### India (IND): 0.04 x 0.60 = 0.024, range 0.008 to 0.06, grade C

- Pew 2020: 2.2% Christian.
- Marcellus (reprint of an essay in The Wire): Christmas is celebrated by "nearly 50 million Indian families (many of who aren't Christian)"; conservative Hindus "give their children Christmas gifts". No source given for the 50 million, and it is about celebrating, not Santa presents at home.
- New Lines Magazine: Christian celebrations centre on midnight mass, cake and food; nothing on Santa at home.
- whychristmas.com: Santa "delivers presents to children" under names such as Christmas Baba and Christmas Thatha. Its "about 5% Christian" is well above Pew.

Derivation (judgement): Christians 2.2% x 0.6 with presents, plus about 3% of all households from the urban English-medium middle class, gives 0.04. Santa role 0.6.

### Indonesia (IDN): 0.05 x 0.30 = 0.015, range 0.004 to 0.035, grade C

- Pew 2020: 10.3% Christian, 87.0% Muslim.
- Mojok (first-person, Indonesian Christian): "Di Indonesia, kebiasaan tukar kado ini nggak melulu jadi kewajiban"; "orang tua saya nggak pernah membuat cerita rekaan soal Sinterklas yang datang membawa kado Natal." Christmas is church and visiting, "mirip dengan tradisi Lebaran."
- Expat Indo guide: "Indonesia does not have a Christmas gifting culture."
- Detik column (my paraphrase of the Indonesian): the giver is certainly not Santa Claus but the father, mother or another family member; Santa is only a symbol of parents who want to give.
- Wikipedia: "Exchanging gifts is a usual tradition for Christians in Indonesia"; Sinterklas figures in malls.

Derivation (judgement): about 45% of Christian households give a child a present on 24/25 Dec, plus a trace of non-Christians, gives 0.05. Santa role 0.30 because Sinterklas mostly appears at church, school and mall events.

### Vietnam (VNM): 0.15 x 0.75 = 0.11, range 0.04 to 0.22, grade B

- Pew 2020: 8.3% Christian, 67.7% unaffiliated.
- VTC News, 23 Dec 2023 (Hanoi): parents book a Santa to collect a prepared gift at the door and hand it to the child; 190,000 dong on the evening of 24 Dec, two to three times the earlier price; demand exceeds supply.
- Znews (Ho Chi Minh City, Christmas 2018): one shop had "hơn 200 đơn hàng" for 20-25 Dec; popular with parents only in the last one or two years; preschools were the earlier buyers; most family orders fall on 24 Dec.
- VnExpress essay: a Hanoi parent hired a Santa; the children "mau chóng biết tỏng ông già Noel là diễn viên".
- whychristmas.com: "Other Christmas presents are not very common." This conflicts with the newer reporting.

Derivation (judgement): the reports show a real urban practice built entirely on the Santa story, but give no prevalence. I assume about 30% of urban and 5% of rural families. This is the least certain of the B rows.

### Papua New Guinea (PNG): 0.25 x 0.25 = 0.06, range 0.02 to 0.15, grade C

- Pew 2020: 99.1% Christian.
- The National (PNG): Christmas remembered as Christmas Eve mass and a nativity drama; today "People still go to Christmas church services" amid "an increasingly consumer-driven society". No mention of Santa or presents for children.
- Search snippets (pages not opened) describe Santa at company and community events in Port Moresby.

Derivation (pure judgement): about 87% rural, where Christmas is church and a shared feast; presents for children mainly in towns. I found nothing that describes Santa as a household story.

### Hong Kong (HKG): 0.50 x 0.50 = 0.25, range 0.10 to 0.40, grade B

- Pew 2020: 18.7% Christian, 71.4% unaffiliated. 25 and 26 December are public holidays.
- YouGov, 20 Oct 2022, 1,020 adults: 71% intend to buy Christmas gifts; 29% of those buyers will buy for their children, the second most common recipient.
- Wikipedia: "Most primary and secondary schools usually hold the Christmas Party on 20 or 21 December"; exchanging Christmas gifts is described as a common December activity.

Derivation (judgement): the YouGov figure suggests most parents buy their child a Christmas present. I take half as given on 24/25 Dec at home, and half of those with a Santa story.

### Taiwan (TWN): 0.28 x 0.65 = 0.18, range 0.07 to 0.32, grade C

- Pew 2020: 5.5% Christian. 25 December has not been a holiday since 2001.
- CNA, 21 Dec 2019: a volunteer "Taiwan Santa" post box received about 500 letters in its first year and about 25,000 by mid-December 2019.
- Wikipedia: "gifts are sometimes exchanged".

Derivation (judgement): letter volume shows the Santa story is alive among young families but covers only a few percent of children. Both central values are guesses.

### Singapore (SGP): 0.40 x 0.50 = 0.20, range 0.08 to 0.33, grade C

- Pew 2020: 18.8% Christian, 30.8% Buddhist, 19.9% unaffiliated, 16.1% Muslim.
- Sassy Mama Singapore: four parent anecdotes on keeping up the Santa story; no figures.

Derivation (judgement): Christians 19% x 0.85, plus about 30% of non-Christian households giving a present, gives 0.40. Santa role 0.5.

### Malaysia (MYS): 0.07 x 0.45 = 0.03, range 0.01 to 0.06, grade C

- Pew 2020: 9.2% Christian, 64.1% Muslim.
- Wikipedia: public celebration is commercial; in Sabah and Sarawak Christmas is church and open houses.

Derivation (judgement): about 60% of Christian households plus a small urban non-Christian share.

### Lebanon (LBN): 0.29 x 0.80 = 0.23, range 0.14 to 0.33, grade C

- Pew 2020: 27.9% Christian, 67.8% Muslim. whychristmas.com says 35%.
- Wikipedia: Lebanese celebrate on 25 December "except for Armenian Lebanese Christians who celebrate Christmas on 6 January"; "Santa Claus is known in French as Papa Noël. Gifts are either dropped off at church or Papa Noël makes a personal appearance at the home."
- Middle East Eye: one family had set aside about 100 dollars for "decorations and a few gifts for the children"; an archbishop says "We also distribute toys and sweets to the kids." Nothing on Papa Noël by name.

Derivation (judgement): Christian households with young children about 22% of the total (lower fertility, Armenians excluded) x 0.9, plus about 12% of non-Christian households, gives 0.29. Santa role 0.8. The result depends on whether the population grid includes Syrian refugees.

### Egypt (EGY): 0.01 x 0.70 = 0.007, range 0.002 to 0.02, grade C

- Pew 2020: 4.8% Christian. whychristmas.com says about 9%.
- Wikipedia: Christmas "is largely celebrated on January 7th".
- Gulf News (a UAE paper, on Orthodox Christmas): a Coptic father's three children expect gifts from "Santa Claus or Baba Noel as popularly known in Egypt" at Coptic Christmas; Santa also visits churches in Egypt on Christmas morning; eidiyah money and new clothes.
- whychristmas.com: "Children hope that he will climb through a window and will leave some presents!", tied to 7 January.

Derivation: Baba Noel does bring presents to Coptic children, but on 6-7 January or at New Year, which the brief excludes. Only Catholics, some Protestants, foreigners and a westernised urban layer fall on 24/25 December; 1% is my judgement. If 7 January counted, this row would be roughly 0.03 to 0.05.

### United Arab Emirates (ARE): 0.15 x 0.60 = 0.09, range 0.04 to 0.17, grade B

- Pew 2020: 14.3% Christian, 72.9% Muslim, 11.8% Hindu. Arab News cites government statistics of about 12.6% Christian.
- YouGov, 13-16 Dec 2015, 753 residents online: 39% would celebrate Christmas; Westerners 67%; Emiratis 24%; 42% plan to exchange presents; 28% will put up a tree.
- YouGov, Dec 2013: 31% of Muslim respondents plan to celebrate Christmas in some way.
- Khaleej Times, Oct 2018 (pollster not named): 34% of UAE respondents celebrate Christmas.

Derivation (judgement): the polls cover online adults, many of them single workers, and "celebrate" includes going to a dinner. For households with a young child I take Christians at about 9% x 0.85 plus about 7% of the rest. Santa role 0.6.

## Other rows in brief

- Gulf states (QAT, KWT, BHR, OMN, SAU): scaled from the UAE reasoning using Pew 2020 Christian shares (12.5%, 10.5%, 13.7%, 8.1%, 4.4%), discounted because many Christian expatriates are workers without children in the country. Saudi Arabia is lowest.
- Central Asia (KAZ, UZB, KGZ, TJK, TKM) and Mongolia: presents come at New Year from Ayaz Ata, Ded Moroz or a local equivalent. Astana Times: presents "from Ded Moroz at kindergarten and from our parents at home" at New Year. Wikipedia on Uzbekistan: Orthodox Christmas is 7 January and the tree is a New Year tree. Near zero on 24/25 December even though Kazakhstan is 19.3% Christian.
- Syria, Iraq, Jordan, Palestine, Israel: capped by Pew Christian shares (3.8%, 0.4%, 2.8%, 1.0%, 1.9%), reduced where Orthodox communities keep 7 January. Russian-speaking Israelis give presents at Novy God, which does not count.
- Thailand: PRI's The World: "Few kids in Bangkok know who Santa Claus is exactly." Christmas is a mall and school event.
- Brunei: Wikipedia: public Christmas is banned; Christians celebrate privately.
- Pacific (FJI, SLB, VUT, WSM, TON, XPI): 70% to 98% Christian, Christmas centred on church and feasting. Polynesian Cultural Center blog on Samoa: "a father gives presents to his kids on Christmas day", practical gifts; on Tonga, gifts go to the eldest sister on Christmas Eve. All judgement.
- XPI default: 0.16 blends low-Santa islands (Kiribati, Tuvalu, Nauru) with places under US or French influence. If Guam, American Samoa, the Northern Marianas, New Caledonia or French Polynesia fall under XPI, they should sit nearer 0.4 to 0.7 than 0.16.
- Timor-Leste: Pew lists it as East Timor, 99.5% Christian. Judged as church-centred with few presents.

## Pages tried but not opened (not cited in the table)

- iol.co.za "Santa not only for little Filipinos" (SWS poll): HTTP 403.
- paskongpinoy.net: host not reachable from this session.
- Rappler and Inquirer Lifestyle Santa essays; The Wire (body not returned); Jakarta Post; SCMP (three articles); L'Orient Today; NPR Bethlehem "Baba Noel" story (503); China Daily (404); Kukinews; Namu Wiki; expatexchange.com (PNG, Fiji); BYU Universe (Tonga); PressReader (PNG).
