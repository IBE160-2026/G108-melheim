"""One merged stopword list for Bokmål, Nynorsk and English (FR-19).

A stopword is never the answer word and never a wrong option. Test mode does no
language detection, so the same list is used for every set.
"""

STOPWORDS = frozenset(
    """
    about across after again against aldri all alle alltid along already also although always
    among and andre anna annan annen another any are around at av bare because been before being
    berre between ble blei bli blitt both burde but både can come could da de deg dei deira dem
    den denne der dere deres dersom desse det dette did disse du dykk dykkar each eg eller en
    enhver enno ennå enten er et ett etter even every fekk fikk finnes fins finst first fleire
    flere for fordi fra from fyrst får før først ganske gav get gir gitt gjekk gjennom gjer
    gjerne gjev gjorde gjort gjøre good går gått ha had hadde han hans har has have heldt heller
    helst hennar henne her here his ho how however hun hva hver hvor i ikke ikkje inga ingen
    ingenting ingi inn into its jeg just kan kanskje kjem know kom kommer korleis kunne kva kvar
    kven kvifor last let ligg ligger like lita lite liten litt long make man many may med medan
    meg meir mellom men mer mest might min minst mitt more most mot much must mye mykje måtta
    måtte nesten never new noe noen noko nokon nokre not now nå når ofte often og også old om
    omtrent one only opp oss other our out over put på sa sagde sagt same samme say see seg
    seier selv selve shall she should si sidan siden sier sin sine sitt sjøl sjølve skal skulde
    skulle slik slike slikt små som some somme still stor store stort står such svært så sånn
    take tar tatt tek than that the their them then there therefore these they this those
    through thus til time tok too two under until upon use used uses using ut utan uten var ved
    veldig vere verken very vi vil ville viser vises vist vore vår vårt være want was way well
    were what when where whether which while who will with within without would yet you your òg
    """.split()
)
