# Batteria sociale e desideri

La v1.0.0 mantiene invariato il bilanciamento della v0.9.1; i confronti sottostanti documentano le versioni storiche.

La batteria è distinta da serenità e vicinanza e limitata a 0–100 dopo ogni effetto. Non cambia con il tempo reale o il passaggio al giorno successivo. I segmenti sono `ceil(valore / 20)`: 0 = 0, 1–20 = 1, 21–40 = 2, 41–60 = 3, 61–80 = 4, 81–100 = 5. Perciò anche una riduzione da 100 a 84 non cambia i cinque segmenti visibili.

## Effetti base delle attività

| Attività | Batteria 0.9.0 | Batteria 0.9.1 | Altri effetti base |
| --- | ---: | ---: | --- |
| Riposo | +22 | +22 | emozione rilassata |
| Lettura | +12 | +12 | serenità +8 |
| Momento di tranquillità | +15 | +15 | serenità +4 |
| Musica, videogiochi, pianta, cucina, disegno, movimento, film | +12 ciascuno | +12 ciascuno | serenità +6 |
| Passeggiata individuale | +6 | +6 | serenità +3 |
| Messaggio | −4 | −6 | nessuno |

Gli effetti narrativi si applicano ai nodi; quelli dell'attività una volta alla conclusione. Se l'evento registra un interlocutore NPC oppure dichiara NPC nell'evento o nella variante, il recupero positivo base della batteria è sospeso; gli effetti narrativi e gli altri effetti dell'attività restano attivi. Per i messaggi il costo base si somma agli eventuali effetti narrativi. Anche un incontro senza costo narrativo può quindi sospendere un recupero individuale. Nessuna penalità globale è aggiunta alle conversazioni.

## Costi espliciti delle scelte narrative

I valori seguenti sono effetti dei nodi, escluso l'eventuale costo base del messaggio. Le altre scelte non elencate non hanno effetto esplicito sulla batteria.

| Situazione e scelta | 0.9.0 | 0.9.1 |
| --- | ---: | ---: |
| Invito di Pip: partecipare / poco tempo | −4 / −2 | −6 / −3 |
| Seguito invito breve: unirsi / seguito lungo: continuare | −4 / −5 | −5 / −7 |
| Seguito invito lungo: sedersi | +3 | +3 |
| Sport con Pip: regole / due tiri / guardare | −4 / −3 / −1 | −6 / −4 / −1 |
| Videogioco con Pip | −2 | −3 |
| Favore a Pip: aiutare / aiuto parziale | −5 / −2 | −7 / −3 |
| Nocciola: parlare del libro / sedersi in silenzio | −2 / −1 | −3 / −1 |
| Disegnare con Luna | −2 | −3 |
| Bar in gruppo: partecipare / ascoltare | −3 / −1 | −4 / −1 |
| Foto di gruppo: partecipare o fotografare | −2 | −3 |
| Discussione di gruppo: proporre parco o bar | −2 | −3 |
| Preparativi: aiutare uno dei quattro amici | −3 | −4 |
| Festa: partecipazione completa / saluto breve / momento tranquillo con un amico | −6 / −2 / −2 | −8 / −3 / −2 |

Rifiuti e altre risposte senza costo restano gratuiti. Le differenze sociali restano contestuali, senza moltiplicatori globali. Il valore scelto all'onboarding imposta solo il valore iniziale: non modifica i costi successivi; tuttavia saturazione a 0 e 100 e condizioni narrative dipendenti dall'energia possono cambiare risultati e scelte disponibili.

## Simulazioni deterministiche

Ogni sequenza usa quattro azioni, senza incontri imprevisti; per rendere riproducibili le scelte, gli eventi indicati sono selezionati esplicitamente con luogo e attività compatibili. Il confronto ricostruisce i costi 0.9.0 interessati, mantenendo identico il resto. La notazione è `valore(segmenti)` all'inizio e dopo ciascuna azione. Non rappresenta la probabilità di incontrare tali eventi nel gioco.

- individual: lettura, tranquillità, videogiochi individuali, passeggiata individuale.
- mixed: messaggio, lettura, guardare lo sport di Pip, tranquillità.
- social: messaggio, partecipare al bar di gruppo, giocare con Pip, foto di gruppo.
- intense: messaggio e favore completo a Pip, sport con regole, messaggio e invito di Pip, continuare l'incontro lungo con Pip.
- light: guardare lo sport, silenzio con Nocciola, scelta con Luna senza costo, ascoltare al bar.
- alternating: sport con regole, tranquillità, messaggio, lettura.

| Scenario | Inizio | 0.9.0 | 0.9.1 |
| --- | ---: | --- | --- |
| individual | 20 | 20(1) → 32(2) → 47(3) → 59(3) → 65(4) | 20(1) → 32(2) → 47(3) → 59(3) → 65(4) |
| individual | 50 | 50(3) → 62(4) → 77(4) → 89(5) → 95(5) | 50(3) → 62(4) → 77(4) → 89(5) → 95(5) |
| individual | 80 | 80(4) → 92(5) → 100(5) → 100(5) → 100(5) | 80(4) → 92(5) → 100(5) → 100(5) → 100(5) |
| individual | 100 | 100(5) → 100(5) → 100(5) → 100(5) → 100(5) | 100(5) → 100(5) → 100(5) → 100(5) → 100(5) |
| mixed | 20 | 20(1) → 16(1) → 28(2) → 27(2) → 42(3) | 20(1) → 14(1) → 26(2) → 25(2) → 40(2) |
| mixed | 50 | 50(3) → 46(3) → 58(3) → 57(3) → 72(4) | 50(3) → 44(3) → 56(3) → 55(3) → 70(4) |
| mixed | 80 | 80(4) → 76(4) → 88(5) → 87(5) → 100(5) | 80(4) → 74(4) → 86(5) → 85(5) → 100(5) |
| mixed | 100 | 100(5) → 96(5) → 100(5) → 99(5) → 100(5) | 100(5) → 94(5) → 100(5) → 99(5) → 100(5) |
| social | 20 | 20(1) → 16(1) → 13(1) → 11(1) → 9(1) | 20(1) → 14(1) → 10(1) → 7(1) → 4(1) |
| social | 50 | 50(3) → 46(3) → 43(3) → 41(3) → 39(2) | 50(3) → 44(3) → 40(2) → 37(2) → 34(2) |
| social | 80 | 80(4) → 76(4) → 73(4) → 71(4) → 69(4) | 80(4) → 74(4) → 70(4) → 67(4) → 64(4) |
| social | 100 | 100(5) → 96(5) → 93(5) → 91(5) → 89(5) | 100(5) → 94(5) → 90(5) → 87(5) → 84(5) |
| intense | 20 | 20(1) → 11(1) → 7(1) → 0(0) → 0(0) | 20(1) → 7(1) → 1(1) → 0(0) → 0(0) |
| intense | 50 | 50(3) → 41(3) → 37(2) → 29(2) → 24(2) | 50(3) → 37(2) → 31(2) → 19(1) → 12(1) |
| intense | 80 | 80(4) → 71(4) → 67(4) → 59(3) → 54(3) | 80(4) → 67(4) → 61(4) → 49(3) → 42(3) |
| intense | 100 | 100(5) → 91(5) → 87(5) → 79(4) → 74(4) | 100(5) → 87(5) → 81(5) → 69(4) → 62(4) |
| light | 20 | 20(1) → 19(1) → 18(1) → 18(1) → 17(1) | 20(1) → 19(1) → 18(1) → 18(1) → 17(1) |
| light | 50 | 50(3) → 49(3) → 48(3) → 48(3) → 47(3) | 50(3) → 49(3) → 48(3) → 48(3) → 47(3) |
| light | 80 | 80(4) → 79(4) → 78(4) → 78(4) → 77(4) | 80(4) → 79(4) → 78(4) → 78(4) → 77(4) |
| light | 100 | 100(5) → 99(5) → 98(5) → 98(5) → 97(5) | 100(5) → 99(5) → 98(5) → 98(5) → 97(5) |
| alternating | 20 | 20(1) → 16(1) → 31(2) → 27(2) → 39(2) | 20(1) → 14(1) → 29(2) → 23(2) → 35(2) |
| alternating | 50 | 50(3) → 46(3) → 61(4) → 57(3) → 69(4) | 50(3) → 44(3) → 59(3) → 53(3) → 65(4) |
| alternating | 80 | 80(4) → 76(4) → 91(5) → 87(5) → 99(5) | 80(4) → 74(4) → 89(5) → 83(5) → 95(5) |
| alternating | 100 | 100(5) → 96(5) → 100(5) → 96(5) → 100(5) | 100(5) → 94(5) → 100(5) → 94(5) → 100(5) |

I desideri sono selezionati una volta all’inizio del giorno con casualità iniettabile, condizioni, pesi e riduzione delle ripetizioni; restano persistiti. Il desiderio di restare a casa è possibile anche con batteria alta. Non comportano obblighi, premi o penalità.
