# Test-mode golden files: review sheet (Story 2.2)

Read these items once. They are the saved expected test-mode output for the sample notes in `sample-notes/`
(`backend/tests/golden/*.json`); after your read-through the files are the acceptance test (NFR-4, FR-19).
Claude made the items and has **not** judged them on your behalf: every result cell is empty.

For each item, fill the four checks (write `ok` or a short note):

1. **Real sentence**: the question is a real, readable sentence from the notes with one word (or number) hidden.
2. **Answer right**: the option marked with `*` is what the notes say.
3. **Only one fits**: the other two options are plausible but wrong in this sentence.
4. **Quote**: the quote is the same sentence in the notes, with the answer in it.

When everything is fine, write the date and your name at the bottom and fill in the row in
`.docs/testing/manual-test-log.md`. If a rule gives bad items (for example a wrong option that is also correct),
write what you saw; the rules are named constants in `backend/app/modules/generation/test_mode.py`, and the
golden files are rewritten with `UPDATE_GOLDEN=1` (see `backend/tests/test_sample_notes.py`).

Known limits (PRD addendum 1.3): a wrong option can also be correct (a synonym); the items test the
wording more than understanding.


## notat-nb.txt (nb, 15 items)

| # | Question | Options (* = correct) | Quote | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | I et normalt år produserer norske kraftverk omtrent _____ terawattimer strøm. | *150; 12; 80 | I et normalt år produserer norske kraftverk omtrent 150 terawattimer strøm. | | | | |
| 2 | Rjukan ble et av de viktigste industristedene fordi Norsk Hydro bygget et stort kraftverk ved Vemork i _____. | 2015; 2000; *1911 | Rjukan ble et av de viktigste industristedene fordi Norsk Hydro bygget et stort kraftverk ved Vemork i 1911. | | | | |
| 3 | De første store vindparkene ble satt i drift etter _____, og i dag står det flere hundre vindturbiner langs kysten og på fjellet. | *2000; 2015; 1990 | De første store vindparkene ble satt i drift etter 2000, og i dag står det flere hundre vindturbiner langs kysten og på fjellet. | | | | |
| 4 | En vanlig husholdning bruker omtrent 16 000 _____ i året, og et stort takanlegg kan dekke en tredel av dette. | husholdninger; *kilowattimer; vindturbiner | En vanlig husholdning bruker omtrent 16 000 kilowattimer i året, og et stort takanlegg kan dekke en tredel av dette. | | | | |
| 5 | I 2022 var mer enn _____ prosent av alle nye personbiler som ble solgt, helelektriske. | 150; *80; 6 | I 2022 var mer enn 80 prosent av alle nye personbiler som ble solgt, helelektriske. | | | | |
| 6 | Bygninger står for omtrent _____ prosent av energibruken i Europa, og mye av dette kan spares med bedre isolasjon og varmepumper. | 6; *40; 80 | Bygninger står for omtrent 40 prosent av energibruken i Europa, og mye av dette kan spares med bedre isolasjon og varmepumper. | | | | |
| 7 | Klimaavtalen i Paris ble vedtatt 12. desember 2015, og landene ble enige om å begrense oppvarmingen til godt under _____ grader. | 40; *2; 55 | Klimaavtalen i Paris ble vedtatt 12. desember 2015, og landene ble enige om å begrense oppvarmingen til godt under 2 grader. | | | | |
| 8 | Norge har meldt inn et mål om å kutte utslippene med minst 55 prosent innen _____, sammenlignet med nivået i 1990. | 2000; 2015; *2030 | Norge har meldt inn et mål om å kutte utslippene med minst 55 prosent innen 2030, sammenlignet med nivået i 1990. | | | | |
| 9 | En ovn på 2 kilowatt som står på i tre timer, bruker altså _____ kilowattimer. | *6; 150; 55 | En ovn på 2 kilowatt som står på i tre timer, bruker altså 6 kilowattimer. | | | | |
| 10 | Norge har en uvanlig energisituasjon sammenlignet med de fleste andre land i _____. | Sunndal; *Europa; Tyskland | Norge har en uvanlig energisituasjon sammenlignet med de fleste andre land i Europa. | | | | |
| 11 | Etter andre verdenskrig bygde _____ ut vannkraften i et høyt tempo. | Tyskland; Northern; *Norge | Etter andre verdenskrig bygde Norge ut vannkraften i et høyt tempo. | | | | |
| 12 | Aluminiumsindustrien fikk fotfeste langs fjordene, for eksempel i _____ og Sunndal. | Norge; *Årdal; Northern | Aluminiumsindustrien fikk fotfeste langs fjordene, for eksempel i Årdal og Sunndal. | | | | |
| 13 | Solkraft spiller en mindre rolle i Norge, men den vokser _____. | kutte; *raskt; forklare | Solkraft spiller en mindre rolle i Norge, men den vokser raskt. | | | | |
| 14 | Transportsektoren er det tydeligste eksempelet, og Norge har verdens høyeste andel elbiler per _____. | systemer; strømpriser; *innbygger | Transportsektoren er det tydeligste eksempelet, og Norge har verdens høyeste andel elbiler per innbygger. | | | | |
| 15 | Nettet er delt inn i flere prisområder, og prisene kan derfor være ulike i _____ og Nord-Norge. | Danmark; Europa; *Sør-Norge | Nettet er delt inn i flere prisområder, og prisene kan derfor være ulike i Sør-Norge og Nord-Norge. | | | | |

## notat-nn.txt (nn, 15 items)

| # | Question | Options (* = correct) | Quote | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | I 1950 var det over 100 000 fiskarar i _____, mens talet i dag ligg under 10 000. | Bergen; Italia; *Noreg | I 1950 var det over 100 000 fiskarar i Noreg, mens talet i dag ligg under 10 000. | | | | |
| 2 | I 2022 selde Noreg sjømat for omtrent _____ milliardar kroner, og laks stod for det meste av dette. | 14; 10 000; *150 | I 2022 selde Noreg sjømat for omtrent 150 milliardar kroner, og laks stod for det meste av dette. | | | | |
| 3 | Etter 2022 har samarbeidet vore vanskeleg, men fagleg kontakt mellom _____ held fram. | stiller; parasitt; *forskarane | Etter 2022 har samarbeidet vore vanskeleg, men fagleg kontakt mellom forskarane held fram. | | | | |
| 4 | FN har _____ opp berekraftsmål, og mål nummer 14 handlar om liv i havet. | *sett; artar; miljøet | FN har sett opp berekraftsmål, og mål nummer 14 handlar om liv i havet. | | | | |
| 5 | Tørrfisk frå Lofoten vart seld til Sør-Europa alt i mellomalderen, og handelen bygde opp rike handelsstader som _____. | Noreg; *Bergen; Russland | Tørrfisk frå Lofoten vart seld til Sør-Europa alt i mellomalderen, og handelen bygde opp rike handelsstader som Bergen. | | | | |
| 6 | Torskefisket i _____ er framleis eit av dei store fiskeria i landet. | Europa; *Lofoten; Bergen | Torskefisket i Lofoten er framleis eit av dei store fiskeria i landet. | | | | |
| 7 | Kvart år kjem skreien, som er gytetorsk, frå _____ til kysten av Nord-Noreg. | Mattilsynet; *Barentshavet; Hordaland | Kvart år kjem skreien, som er gytetorsk, frå Barentshavet til kysten av Nord-Noreg. | | | | |
| 8 | Tørrfisken blir sendt til _____, der han blir brukt i tradisjonelle rettar. | Lofoten; Noreg; *Italia | Tørrfisken blir sendt til Italia, der han blir brukt i tradisjonelle rettar. | | | | |
| 9 | Kvotesystemet fastset kor mykje fisk kvar båt kan ta, og kvotane blir justerte _____ år på grunnlag av råd frå forskarar ved Havforskingsinstituttet. | *kvart; sette; hindre | Kvotesystemet fastset kor mykje fisk kvar båt kan ta, og kvotane blir justerte kvart år på grunnlag av råd frå forskarar ved Havforskingsinstituttet. | | | | |
| 10 | Dei første oppdrettsanlegga for laks vart sette ut på 1970-talet i _____. | *Hordaland; Lofoten; Italia | Dei første oppdrettsanlegga for laks vart sette ut på 1970-talet i Hordaland. | | | | |
| 11 | I dag produserer norske selskap meir enn éin million tonn laks i året, og Noreg er den _____ eksportøren av atlantisk laks i verda. | tiåra; *største; sterkt | I dag produserer norske selskap meir enn éin million tonn laks i året, og Noreg er den største eksportøren av atlantisk laks i verda. | | | | |
| 12 | Mykje av fisken blir sendt med fly til _____ og USA, medan resten blir frakta med bil til Europa. | Nord; *Asia; Italia | Mykje av fisken blir sendt med fly til Asia og USA, medan resten blir frakta med bil til Europa. | | | | |
| 13 | Torskebestanden i Barentshavet blir forvalta saman med _____, og dei to landa møtest kvart år i ein felles fiskerikommisjon. | Hordaland; *Russland; Europa | Torskebestanden i Barentshavet blir forvalta saman med Russland, og dei to landa møtest kvart år i ein felles fiskerikommisjon. | | | | |
| 14 | Makrell, som tidlegare var sjeldan i nord, blir no fanga _____ nord i Barentshavet. | *langt; hatt; maten | Makrell, som tidlegare var sjeldan i nord, blir no fanga langt nord i Barentshavet. | | | | |
| 15 | Universitetet i Tromsø og _____ universitet tilbyr studium i fiskeri- og havbruksvitskap. | *Nord; Bergen; Lofoten | Universitetet i Tromsø og Nord universitet tilbyr studium i fiskeri- og havbruksvitskap. | | | | |

## notat-en.txt (en, 15 items)

| # | Question | Options (* = correct) | Quote | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | On 29 October _____, the first message was sent between a machine at UCLA and one at the Stanford Research Institute. | 1983; *1969; 1998 | On 29 October 1969, the first message was sent between a machine at UCLA and one at the Stanford Research Institute. | | | | |
| 2 | The protocols were adopted by ARPANET on 1 January _____, and this date is often described as the birthday of the internet. | 2004; 1993; *1983 | The protocols were adopted by ARPANET on 1 January 1983, and this date is often described as the birthday of the internet. | | | | |
| 3 | Email appeared in _____, when Ray Tomlinson sent a message between two computers and chose the @ symbol to separate the user name from the machine name. | 2023; *1971; 1989 | Email appeared in 1971, when Ray Tomlinson sent a message between two computers and chose the @ symbol to separate the user name from the machine name. | | | | |
| 4 | The _____ Name System was introduced in 1983 to make addresses easier to remember. | Donald; Short; *Domain | The Domain Name System was introduced in 1983 to make addresses easier to remember. | | | | |
| 5 | The web is a service that runs on top of the internet, and it was invented by Tim Berners-Lee at CERN in _____. | 2004; 2006; *1989 | The web is a service that runs on top of the internet, and it was invented by Tim Berners-Lee at CERN in 1989. | | | | |
| 6 | He proposed a system of linked documents, and by _____ the first website was online. | *1991; 1998; 1994 | He proposed a system of linked documents, and by 1991 the first website was online. | | | | |
| 7 | The first popular web browser, Mosaic, was released in _____ and could show images together with text. | 1983; *1993; 1971 | The first popular web browser, Mosaic, was released in 1993 and could show images together with text. | | | | |
| 8 | Netscape Navigator followed in _____, and Microsoft released Internet Explorer a year later. | 2006; *1994; 2004 | Netscape Navigator followed in 1994, and Microsoft released Internet Explorer a year later. | | | | |
| 9 | The bubble burst in _____, and many firms disappeared. | 1998; *2000; 2005 | The bubble burst in 2000, and many firms disappeared. | | | | |
| 10 | Google was founded in _____ by Larry Page and Sergey Brin, who were students at Stanford University. | *1998; 1993; 2004 | Google was founded in 1998 by Larry Page and Sergey Brin, who were students at Stanford University. | | | | |
| 11 | Dial-up modems transferred about _____ kilobits per second, which made it slow to load even a simple picture. | *56; 29; 1 | Dial-up modems transferred about 56 kilobits per second, which made it slow to load even a simple picture. | | | | |
| 12 | Facebook started in 2004, YouTube in 2005 and Twitter in _____. | 2023; *2006; 1991 | Facebook started in 2004, YouTube in 2005 and Twitter in 2006. | | | | |
| 13 | Apple introduced the iPhone in _____, and Android phones followed a year later. | *2007; 1989; 1969 | Apple introduced the iPhone in 2007, and Android phones followed a year later. | | | | |
| 14 | In _____, more than half of all web traffic came from mobile devices, and several countries have more mobile subscriptions than inhabitants. | *2023; 1989; 1991 | In 2023, more than half of all web traffic came from mobile devices, and several countries have more mobile subscriptions than inhabitants. | | | | |
| 15 | Amazon Web Services launched in 2006, and _____ and Google built similar platforms. | Navigator; *Microsoft; Domain | Amazon Web Services launched in 2006, and Microsoft and Google built similar platforms. | | | | |

## Result

Read by: ______  Date: ______  Overall: pass / needs changes

Notes:
