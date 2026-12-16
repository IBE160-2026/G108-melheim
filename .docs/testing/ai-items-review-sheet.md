# AI items: manual review sheet (Story 4.3, NFR-5, SM-3)

Model `openai/gpt-6-luna`, prompt `v1`, made 2026-12-16. 45 items from the three sample notes. Each item passed the shared checker, so its quote stands in the notes. Claude made the sheet and has **not** judged any item on your behalf: every result cell is empty.

For each item, fill the five NFR-5 checks with `ok` or a short note (`x` = fails):

1. **Answer right**: the option marked `*` is what the notes say.
2. **One option right**: the other two options are clearly wrong according to the notes.
3. **Quote supports it**: the quote shows the answer. The checker does not test this (it only tests that the quote is in the notes), so look for a wrong answer next to a real quote.
4. **Language**: question and options are in the language of the notes (nb, nn or en).
5. **Item rules (FR-10)**: one fact, precise question, short answer, plausible options of the same kind, no all/none of the above, no trick, absolute or negative question.

Then write **Verdict**: `correct` (all five ok), `incorrect` (check 1, 2, 4 or 5 fails) or `answer-not-in-quote` (the answer is right but the quote does not show it). Add a comment when something is odd. The column «Answer in quote» is only a machine hint (the correct answer text occurs in the quote); it is not a result. When done, count the share of `correct` (target at least 80 % of the items, SM-3), fill in the row in `.docs/testing/manual-test-log.md` and write the date and your name at the bottom.

## notat-nb.txt (nb, 15 items)

| # | Question | Options (* = correct) | Quote | Answer in quote | 1 Answer right | 2 One right | 3 Quote supports | 4 Language | 5 FR-10 rules | Verdict | Comment |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Omtrent hvor mye strøm produserer norske kraftverk i et normalt år? | *150 terawattimer; 120 terawattimer; 180 terawattimer | I et normalt år produserer norske kraftverk omtrent 150 terawattimer strøm. | yes | | | | | | | |
| 2 | Hvilket år bygget Norsk Hydro et stort kraftverk ved Vemork? | 1921; 1901; *1911 | Rjukan ble et av de viktigste industristedene fordi Norsk Hydro bygget et stort kraftverk ved Vemork i 1911. | yes | | | | | | | |
| 3 | Hvilken industrigren fikk fotfeste langs fjordene etter andre verdenskrig? | *Aluminiumsindustrien; Stålindustrien; Papirindustrien | Aluminiumsindustrien fikk fotfeste langs fjordene, for eksempel i Årdal og Sunndal. | yes | | | | | | | |
| 4 | Når renner smeltevann inn i magasinene? | Om høsten; *Om sommeren; Om våren | Om sommeren renner smeltevann inn i magasinene, og om vinteren tappes vannet ut når forbruket er størst. | yes | | | | | | | |
| 5 | Hva kan magasinene gjøre når det blåser mye? | Lagre strøm; *Lagre vann; Lagre vind | Vindkraften er variabel, men den passer godt sammen med vannkraften fordi magasinene kan lagre vann når det blåser mye. | yes | | | | | | | |
| 6 | Hvor stor del av strømmen til en vanlig husholdning kan et stort takanlegg dekke? | En firedel; *En tredel; Halvparten | En vanlig husholdning bruker omtrent 16 000 kilowattimer i året, og et stort takanlegg kan dekke en tredel av dette. | yes | | | | | | | |
| 7 | Hva betyr elektrifisering? | At elektrisitet erstattes med fossile energikilder; *At fossile energikilder erstattes med elektrisitet; At energibruken erstattes med hydrogen | Det betyr at fossile energikilder, som olje og gass, erstattes med elektrisitet. | no | | | | | | | |
| 8 | Hva kalles det når olje- og gassfelt får strøm fra land? | Strøm fra felt; Energi fra sokkelen; *Kraft fra land | Dette kalles kraft fra land, og det er både dyrt og omstridt, fordi strømmen da ikke kan brukes av andre. | yes | | | | | | | |
| 9 | Hvilket selskap eier og driver hovedtransmisjonsnettet? | *Statnett; Northern Lights; Norsk Hydro | Statnett eier og driver hovedtransmisjonsnettet, og selskapet må sørge for at produksjon og forbruk er i balanse hvert sekund. | yes | | | | | | | |
| 10 | Hva kalles prosessen der vann spaltes med elektrisitet for å lage hydrogen? | Forbrenning; *Elektrolyse; Kondensasjon | Hydrogen kan lages ved å spalte vann med elektrisitet, og dette kalles elektrolyse. | yes | | | | | | | |
| 11 | Hvor mange ganger så mye varme som strøm den bruker, kan en varmepumpe gi? | To til tre ganger; Fire til fem ganger; *Tre til fire ganger | En varmepumpe henter varme fra luften, og den gir tre til fire ganger så mye varme som den bruker i strøm. | yes | | | | | | | |
| 12 | Når ble klimaavtalen i Paris vedtatt? | 12. desember 2016; *12. desember 2015; 12. desember 2014 | Klimaavtalen i Paris ble vedtatt 12. desember 2015, og landene ble enige om å begrense oppvarmingen til godt under 2 grader. | yes | | | | | | | |
| 13 | Hvor lagrer Northern Lights CO2? | I en geologisk formasjon under Norskehavet; *I en geologisk formasjon under Nordsjøen; I en geologisk formasjon under Barentshavet | Prosjektet Northern Lights tar imot CO2 fra industri i flere land og lagrer den i en geologisk formasjon under Nordsjøen. | yes | | | | | | | |
| 14 | Hvilke tiltak krever moderne konsesjonsvilkår for å bedre forholdene i regulerte elver? | Flomvern og laksetrapper; Vannmagasiner og fisketrapper; *Minstevannføring og fiskepassasjer | Moderne konsesjonsvilkår krever derfor minstevannføring og fiskepassasjer, og kraftselskapene må ofte gjennomføre tiltak for å bøte på skadene. | yes | | | | | | | |
| 15 | Hvilken måleenhet brukes for effekt? | Wattimer; Kilowattimer; *Watt | effekt måles i watt og sier noe om hvor raskt energi brukes, mens energi måles i wattimer og sier noe om hvor mye som er brukt over tid. | yes | | | | | | | |

## notat-nn.txt (nn, 15 items)

| # | Question | Options (* = correct) | Quote | Answer in quote | 1 Answer right | 2 One right | 3 Quote supports | 4 Language | 5 FR-10 rules | Verdict | Comment |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 16 | Kva by voks fram som ein rik handelsstad gjennom handelen med tørrfisk frå Lofoten? | Ålesund; Trondheim; *Bergen | Tørrfisk frå Lofoten vart seld til Sør-Europa alt i mellomalderen, og handelen bygde opp rike handelsstader som Bergen. | yes | | | | | | | |
| 17 | Når driv dei fleste fiskarane sesongfiske etter skrei i Lofoten? | Frå september til desember; Frå mai til august; *Frå januar til april | Dei fleste fiskarane driv sesongfiske frå januar til april, og fisken blir hengd til tørking på store trerekkar. | yes | | | | | | | |
| 18 | Kva skjedde med sildebestanden på 1960-talet? | Han flytta frå kysten til Barentshavet; Han voks kraftig på grunn av freding; *Han vart nesten utrydda av overfiske | På 1960-talet vart sildebestanden nesten utrydda av overfiske, og mange fiskarar mista levebrødet. | no | | | | | | | |
| 19 | Kven gir råd som ligg til grunn for dei årlege justeringane av fiskekvotane? | *Forskarar ved Havforskingsinstituttet; Forskarar ved Meteorologisk institutt; Forskarar ved Universitetet i Tromsø | Kvotesystemet fastset kor mykje fisk kvar båt kan ta, og kvotane blir justerte kvart år på grunnlag av råd frå forskarar ved Havforskingsinstituttet. | yes | | | | | | | |
| 20 | Kvar vart dei første oppdrettsanlegga for laks sette ut på 1970-talet? | Finnmark; *Hordaland; Nordland | Dei første oppdrettsanlegga for laks vart sette ut på 1970-talet i Hordaland. | yes | | | | | | | |
| 21 | Kva er lakselus? | Ein sopp som veks på merdane; *Ein parasitt som festar seg til fisken; Ein bakterie som spreier seg i sjøvatnet | Lakselus er ein parasitt som festar seg til fisken, og han kan spreie seg til villaksen når den vandrar forbi anlegga. | yes | | | | | | | |
| 22 | Kva må oppdrettarane gjere når dei mistar fisk? | Stanse all fôring; *Rapportere det; Flytte alle merdane | Oppdrettarane må no bruke sterkare nøter, og dei må rapportere kvar gong dei mistar fisk. | no | | | | | | | |
| 23 | Kva er éi løysing som selskap prøver for å redusere lusa og rømmingane? | Mindre merdar nær kysten; Opne anlegg i elvar; *Lukka anlegg på land | Nokre selskap prøver nye løysingar, til dømes lukka anlegg på land og store havgåande merdar som kan liggje langt frå kysten. | yes | | | | | | | |
| 24 | Kva slags utstyr har moderne fiskebåtar for å finne fisken raskare? | *Ekkolodd og satellittnavigasjon; Radar og undervasskamera; Sonar og radiosendarar | Moderne fiskebåtar har ekkolodd og satellittnavigasjon, og dei kan finne fisken raskare enn før. | yes | | | | | | | |
| 25 | Kor mange fiskarar var det i Noreg i 1950? | *Over 100 000; Under 10 000; Om lag 50 000 | I 1950 var det over 100 000 fiskarar i Noreg, mens talet i dag ligg under 10 000. | yes | | | | | | | |
| 26 | Kor mykje sjømat selde Noreg for i 2022? | Omtrent 100 milliardar kroner; *Omtrent 150 milliardar kroner; Omtrent 200 milliardar kroner | I 2022 selde Noreg sjømat for omtrent 150 milliardar kroner, og laks stod for det meste av dette. | yes | | | | | | | |
| 27 | Kva land forvaltar Noreg torskebestanden i Barentshavet saman med? | Danmark; *Russland; Island | Torskebestanden i Barentshavet blir forvalta saman med Russland, og dei to landa møtest kvart år i ein felles fiskerikommisjon. | yes | | | | | | | |
| 28 | Kva handlar berekraftsmål nummer 14 om? | Reint vatn; *Liv i havet; Stoppa svolt | FN har sett opp berekraftsmål, og mål nummer 14 handlar om liv i havet. | yes | | | | | | | |
| 29 | Kva skjer med mange fiskeartar når temperaturen i havet stig? | *Dei flyttar seg nordover; Dei flyttar seg til djupare vatn; Dei flyttar seg sørover | Når temperaturen stig, flyttar mange fiskeartar seg nordover. | no | | | | | | | |
| 30 | Kva viser merkeordninga MSC om fisk? | *At fisken er fanga på ein berekraftig måte; At fisken er fanga lokalt; At fisken er oppdretta på land | Merkeordningar, til dømes MSC, viser at fisken er fanga på ein berekraftig måte. | yes | | | | | | | |

## notat-en.txt (en, 15 items)

| # | Question | Options (* = correct) | Quote | Answer in quote | 1 Answer right | 2 One right | 3 Quote supports | 4 Language | 5 FR-10 rules | Verdict | Comment |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 31 | Which organization funded ARPANET? | National Science Foundation; *United States Department of Defense; United States Department of Commerce | The first important project was ARPANET, which was funded by the United States Department of Defense in the late 1960s. | yes | | | | | | | |
| 32 | On what date was the first message sent between UCLA and the Stanford Research Institute? | 29 October 1971; 1 January 1983; *29 October 1969 | On 29 October 1969, the first message was sent between a machine at UCLA and one at the Stanford Research Institute. | yes | | | | | | | |
| 33 | What was the name of the data-transmission idea behind ARPANET? | Message routing; *Packet switching; Circuit switching | A key idea behind ARPANET was packet switching. | yes | | | | | | | |
| 34 | Which two people developed packet switching independently? | Larry Page and Sergey Brin; Vint Cerf and Robert Kahn; *Paul Baran and Donald Davies | Paul Baran and Donald Davies developed the concept independently, and it made the network more robust because traffic could go around broken links. | yes | | | | | | | |
| 35 | On what date did ARPANET adopt TCP/IP? | 1 January 1984; 29 October 1969; *1 January 1983 | The protocols were adopted by ARPANET on 1 January 1983, and this date is often described as the birthday of the internet. | yes | | | | | | | |
| 36 | Who chose the @ symbol to separate a user name from a machine name? | *Ray Tomlinson; Tim Berners-Lee; Vint Cerf | Email appeared in 1971, when Ray Tomlinson sent a message between two computers and chose the @ symbol to separate the user name from the machine name. | yes | | | | | | | |
| 37 | In what year was the Domain Name System introduced? | 1989; *1983; 1971 | The Domain Name System was introduced in 1983 to make addresses easier to remember. | yes | | | | | | | |
| 38 | Who invented the World Wide Web? | Ray Tomlinson; *Tim Berners-Lee; Robert Kahn | The web is a service that runs on top of the internet, and it was invented by Tim Berners-Lee at CERN in 1989. | yes | | | | | | | |
| 39 | Which browser was released in 1993 and could show images together with text? | Internet Explorer; *Mosaic; Netscape Navigator | The first popular web browser, Mosaic, was released in 1993 and could show images together with text. | yes | | | | | | | |
| 40 | In what year did the internet bubble burst? | *2000; 2001; 1998 | The bubble burst in 2000, and many firms disappeared. | yes | | | | | | | |
| 41 | Who founded Google? | *Larry Page and Sergey Brin; Vint Cerf and Robert Kahn; Paul Baran and Donald Davies | Google was founded in 1998 by Larry Page and Sergey Brin, who were students at Stanford University. | yes | | | | | | | |
| 42 | About how fast did dial-up modems transfer data? | 56 megabits per second; *56 kilobits per second; 1 gigabit per second | Dial-up modems transferred about 56 kilobits per second, which made it slow to load even a simple picture. | yes | | | | | | | |
| 43 | In what year did Facebook start? | *2004; 2005; 2006 | Facebook started in 2004, YouTube in 2005 and Twitter in 2006. | yes | | | | | | | |
| 44 | In what year did Apple introduce the iPhone? | *2007; 2006; 2008 | Apple introduced the iPhone in 2007, and Android phones followed a year later. | yes | | | | | | | |
| 45 | How many addresses did the old IPv4 system have? | About 4.3 million; *About 4.3 billion; About 43 billion | New protocols such as IPv6 provide a vastly larger address space, because the old IPv4 system had only about 4.3 billion addresses. | yes | | | | | | | |

Reviewed by: ______________  Date: ______________
