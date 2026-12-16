# Batteria sociale e desideri

La batteria è distinta da serenità e vicinanza, usa valori 0–100 e non cambia in base al tempo reale o alla sola presenza in casa. Il passaggio al giorno successivo non applica recupero automatico. I cinque segmenti mostrano `ceil(valore / 20)`, con zero segmenti a 0.

| Attività individuale | Prima | Release candidate |
| --- | ---: | ---: |
| Riposare | +15 | +22 |
| Leggere | 0 | +12 |
| Momento di tranquillità | 0 | +15 |
| Hobby individuale, inclusi videogiochi | 0 | +12 |
| Passeggiata individuale | 0 | +6 |
| Messaggio | −4 | −4 |

Gli effetti narrativi si applicano durante la risoluzione dei nodi; gli effetti dell'attività si applicano una volta sola alla conclusione. Se l'evento registra un interlocutore NPC, oppure dichiara NPC nell'evento o nella variante, il recupero positivo base della batteria viene sospeso: gli effetti narrativi e gli altri effetti dell'attività rimangono invariati. Questa classificazione usa partecipanti già presenti nel salvataggio e non aggiunge campi. Gli eventi futuri che rappresentano un incontro devono dichiarare o registrare gli interlocutori affinché il criterio funzioni. I valori sono sempre limitati a 0–100.

Esempi deterministici senza incontri imprevisti, partendo da 20:

| Sequenza | Prima | Release candidate |
| --- | --- | --- |
| Quattro videogiochi individuali | 20 → 20 → 20 → 20 → 20 | 20 → 32 → 44 → 56 → 68 |
| Lettura, tranquillità, lettura, tranquillità | 20 → 20 → 20 → 20 → 20 | 20 → 32 → 47 → 59 → 74 |
| Riposo, lettura, tranquillità, videogiochi | 20 → 35 → 35 → 35 → 35 | 20 → 42 → 54 → 69 → 81 |
| Lettura, tranquillità, passeggiata, messaggio | 20 → 20 → 20 → 20 → 16 | 20 → 32 → 47 → 53 → 49 |
| Quattro messaggi senza effetti aggiuntivi | 20 → 16 → 12 → 8 → 4 | 20 → 16 → 12 → 8 → 4 |

Per esempio, una sessione di videogiochi interrotta da una partita con Pip che applica −2 arriva da 20 a 18: non riceve anche il +12 individuale. Le altre scelte e i loro effetti espliciti rimangono quelli della narrativa esistente.

I desideri sono selezionati una volta all'inizio del nuovo giorno con casualità iniettabile, usando condizioni, pesi e moltiplicatori per energia, serenità, hobby e storia narrativa. Le attività recenti riducono il peso dei desideri correlati; quando esistono alternative, si evita il desiderio del giorno precedente. La scelta resta nel campo `desire` già esistente e non viene ricalcolata durante il rendering. Il desiderio di restare a casa rimane possibile anche con batteria alta e ha maggior peso quando è bassa. Non comporta obblighi, premi o penalità.
