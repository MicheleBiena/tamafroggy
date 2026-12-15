# TamaFroggy – Vita da rana | Fase 3: implementazione

## Scope e fonti
Leggere CHARACTER_BIBLE.md, NARRATIVE_DESIGN.md, AGENTS.md, docs/EVENT_SCHEMA.md, docs/ARCHITECTURE.md, docs/ASSET_GUIDELINES.md e il codice attuale. Il report Codex precedente descrive EventDefinition, selezione scheduled > priority > contextual > random, quattro azioni, salvataggio per nodo, effetti scelta prima del nodo e attività alla fine. Verificare contro il repository reale. Non accedere, leggere, enumerare, modificare o includere in test/watch/git `laboratorio_sprite_non_entrare/`. Non cambiare logo, palette, sprite, onboarding o layout salvo quanto necessario per la narrativa. I documenti non sono codice già verificato.

## Modello e migrazione
Estendere in modo retrocompatibile lo schema dichiarativo, senza eval. Dialoghi strutturati con speaker ID e testo, supportando le vecchie stringhe; narrazione e pensieri a livello nodo. Condizioni di transizione ordinate con fallback esplicito, varianti eleggibili con ID stabile, scelta persistita all'avvio, no ripetizione consecutiva se almeno due eleggibili. Salvare variante e partecipanti effettivi; registrare interazioni solo con NPC realmente coinvolti, non tutti i possibili parlanti. Scelte con ID globalmente univoci (prefisso evento e variante), riferimenti validati. Effetti condizionali tramite nodi o transizioni, non script arbitrari. Conservare interpolazione `{name}` come testo sicuro. Non ripetere effetti dopo reload. Catalogo ricordi con ID stabile, titolo e breve descrizione derivata dall'evento; deduplicare. Mantenere import/export e migrazione `tamafroggy-save`; non sovrascrivere chiavi corrotte, non cancellare vecchi salvataggi. Nuovi campi con default e migrazione testata; non resettare statistiche o relazioni esistenti. Per salvataggi già oltre giorno 7, non imporre retroattivamente l'arco; mantenere free mode e accesso ai crediti quando disponibile.

## Progressione automatica
Introdurre trigger persistenti opening/closing separati dall'attività: A01/A02/A05/A07 apertura; B03 chiusura giorno 2; A07 conclusione giorno 7 e epilogo giorno 8. A03/A04/A06 priority contestuali nei rispettivi giorni, con fallback di chiusura se non incontrati (chat, narrazione adattata; A04 può essere racconto di Luna, non teletrasporto). Questa è una proposta tecnica per garantire la storia senza obbligare a uscire. Nessun trigger automatico consuma azioni o applica effetti dell'attività; non avviare sopra un evento attivo. Coda automatica deterministica e persistente, massimo una esecuzione per trigger. Giorno 7: dopo quarta azione, conclusione A07, ricordo, crediti, poi avanzamento esplicito a giorno 8 ed epilogo. Le quattro opzioni finali sono una scena narrativa gratuita, non una quinta azione. Non imporre partecipazione o soglie. Non far scattare due volte A07: un ID logico con due fasi persistenti. Se si chiude l'app durante i crediti, riprendere la schermata. Non segnare A07 completato prima della conclusione. Giorno 8 freeMode senza reset. Conservare quattro azioni per giorno.

## Selezione e contesti
A priority 100; B scheduledOnly (salvo B03 automatico); C contextual priority 0, weight 2; D random priority 0, weight 1. Valori proposti. Hobby preferito moltiplica peso ×2 tra eventi della stessa categoria/priorità; non escludere eventi per hobby non preferito. Mappatura C01 sport, C03 games, C05 nature, C06/C13 cooking, C08 reading, C09 art, C12 music, C15 cinema; D01 varianti sport/games/nature, D08 attività effettiva. Se l'architettura attuale rende alcuni hobby indisponibili, mantenere accesso alternativo via walk/message. Luoghi/attività devono essere coppie compatibili, non prodotto cartesiano che consenta scene impossibili. Messaggi a casa o dove supportato dal codice, adattare solo didascalie di presenza fisica. Non aggiungere nuovi luoghi per visite a casa di NPC: rappresentarle narrativamente nel contesto esistente. C non ripetibili senza maxDay. D ripetibili dal giorno 1 con cooldown del documento; evitare ripetizione consecutiva della variante, non bloccare se una sola eleggibile. Attività senza evento valide. Non far apparire una scena che presuppone una partita/visita non scelta: usare un breve nodo di conferma prima della partecipazione se necessario, senza nuova azione. Non spostare fisicamente la rana senza scelta.

## Dipendenze B
| Evento | Trigger | Finestra inclusiva | Contesto |
|---|---|---|---|
| B01 | pip_full_day | 2 | park/walk o sport |
| B02 | pip_short_visit | 2 | park/walk o sport |
| B03 | pip_decline | 2 sera | automatico |
| B04 | pip_sharp_reply o party_task_conflict | 3–6, dopo causa | message o incontro Pip |
| B05 | party_games_assigned | 4–6 | home/message o square/walk |
| B06 | A04 dubbio non risolto | 5–6 | cafe/park walk |
| B07 | A05 scelta gioco | 5–7 | incontro Nocciola |
| B08 | A05 scelta passeggiata | 5–7 | park/walk |

Programmare con dayOffset ed expiry coerenti; B04 dopo A03 può essere dal giorno 4. Deduplicare coda per ID, rimuovere completati/scaduti, non penalizzare inviti mancati. B04 non deve ripetersi se già concluso. A06 usa flag A03 con fallback. D11 richiede C05 completato; D12 varianti con prerequisiti come da narrativa. C16 trust Pepe >=45 (proposta).

## Bilanciamento iniziale proposto
Statistiche 0–100; E=socialEnergy, S=serenity, C=connection, F=familiarity, T=trust. Delta additivi rispetto agli effetti base dell'attività; prima verificare questi ultimi per evitare doppio addebito. Nessuna penalità automatica per rifiuto, solitudine, assenza o appuntamento mancato. Non aumentare T per una risposta solo perché è assertiva. Soglia batteria bassa <=30, alta >=70; serenità bassa <=30, alta >=70. D09 precedenza: batteria bassa, serenità bassa, batteria alta, serenità alta, altrimenti solo descrizione. Non mostrare numeri. Emozione finale dell'evento non deve essere sovrascritta involontariamente da attività; mantenere comportamento base quando nessuna emozione esplicita.

| Evento | Delta narrativo iniziale per ramo (ordine del documento; zero se non indicato) |
|---|---|
| A01 | tutti 0 |
| A02 | F Pip +2 / 0 / 0 / T Pip -4 |
| A03 | 0 / 0 / F Pip +2 / T Pip -5,S -3 |
| A04 | S +2 / S +4 / F Luna +2,S -4 / 0 |
| A05 | tutti 0 |
| A06 | partecipazione E -3,S +2,F NPC +2; saluto 0 |
| A07 | festa E -6,S +3; breve E -2,S +2; amico E -2,S +3; casa S +3; nessun confronto morale |
| B01 | E -5 / 0 / E +3 |
| B02 | E -1 / E -4 / S +2 |
| B03 | F Pip +1 se risposta, altrimenti 0 |
| B04 | T Pip +3 / +3 / +2 / 0 |
| B05 | F Pip +2 / F Pip +3,S +2 / 0 |
| B06 | F Luna +2 / S +2 / S +2 |
| B07 | F Nocciola +2 / +2 / T Nocciola +2 |
| B08 | S +3,T Nocciola +2 / S +2,F +2 / 0 |
| C01 | E -4,S +3 / E -3,S +2 / E -1,S +2 / 0 |
| C02 | S +3,T Pip +2 / S +2,F +2 / 0 / S +2,F +1 |
| C03 | E -2,F Pip +2,S +2 per ramo |
| C04 | E -5,F Pip +2 / E -2,F +1 / 0 / 0 |
| C05 | S +2,F Nocciola +2 per ramo |
| C06 | S +3,F Nocciola +2 per ramo |
| C07 | T Nocciola +2 per ramo |
| C08 | S +3,E -1 / S +2,E -2,F Nocciola +2 / 0 |
| C09 | T Luna +2 / T +2 / E -2,S +3,F +2 / F +1 |
| C10 | S +2 per ramo |
| C11 | F Luna +1,F Pip +1 per ramo |
| C12 | S +2,F Luna +2 / S +3,F +2 / 0 |
| C13 | S +2,F Pepe +2 per ramo |
| C14 | F Pepe +2 / T Pepe +1 / F +2 / T -2 |
| C15 | F Pepe +2 / +2 / +1 |
| C16 | T Pepe +4 per ramo |
| D01 | E -4,S +2,F Pip +1 / E -2,S +2 / 0 / 0 |
| D02 | S +2,F Nocciola +1 per ramo |
| D03 | risposta semplice F Luna +1; ascolto S +4,T +2; chiusura 0 |
| D04 | S +2,F Pepe +1 per ramo |
| D05 | E -3,F +1 per NPC presente; ascolto E -1 |
| D06 | E -2,F +1 per NPC presente se foto; rifiuto 0 |
| D07 | E -2 se gruppo, S +2 se passeggiata sola; nessun cambio relazionale negativo |
| D08 | S +3 / S +2; C invariata |
| D09 | S +2 / S +1 |
| D10 | S +2 per ramo |
| D11 | S +2 se osserva/innaffia, F Nocciola +1 se foto, altrimenti 0 |
| D12 | F mittente +1 se risposta, altrimenti 0 |

F/T senza NPC esplicito si riferiscono all'NPC del ramo. Non applicare delta due volte. Effetti base che contraddicono la filosofia (es. perdita connection per hobby solitario) vanno corretti con test mirati. Inizializzazione nuove partite come Character Bible. Questi numeri non sono approvati singolarmente: parametri di tuning, non requisiti narrativi immutabili.

## Max
Persistire giorno scoperta C05, nome scelto, prima fioritura osservata. Proposta: piccolo fino a 2 giorni dalla scoperta, crescita 3–6, fioritura da 7. Nessun decadimento, irrigazione cosmetica. Se nome non scelto, prima D11 propone Max e sblocca ricordo Max. Nocciola può essere presente o comunicare via messaggio; non registrare interazione se assente. Dopo prima fioritura usare descrizione stabile (non ripetere sorpresa del primo fiore). Nessun asset nuovo obbligatorio.

## Crediti
Tre schermate statiche, avanzamento manuale e skip, accesso successivo da impostazioni. 1: titolo, rana, citazione inglese e traduzione italiana approvata. Testo inglese fornito: “Friendship… isn't just… About being happy all the time. It's something far, far greater than I could've imagined…”; traduzione: “L'amicizia… non significa soltanto… essere sempre felici. È qualcosa di molto, molto più grande di quanto avessi mai immaginato…”. Attribuzione DELTARUNE da verificare prima della pubblicazione; non inventare autore/personaggio o link. Se non verificata, tenere citazione dietro configurazione non pubblicata e segnalare. 2: Ideazione e sviluppo / Game design e grafica: Michele Biena (provvisorio); Ispirato al laboratorio di gruppo sulle competenze per la vita. Link GitHub da configurare con URL reale, non inventarlo. 3: La festa è finita, ma la vita nel villaggio continua. Da domani potrai continuare a giocare liberamente. Skip non salta epilogo né resetta salvataggio. Nessun asset animato richiesto.

## Validazione e test
- Catalogo 43 ID logici, 7/8/16/12; sostituire o isolare demo precedenti senza rompere vecchi save. Verificare riferimenti nodi/choice/schedule/memory, fallback, condizioni, varianti, cooldown e coppie contesto. Nessun ramo morto o loop involontario.
- Test percorso giorni 1–8 tutto casa, tutto sociale, inviti rifiutati, conflitto e chiarimento, A04 risolto/non risolto, tutte le scelte finali, skip crediti, reload su ogni fase automatica; quattro azioni esatte, nessun effetto duplicato.
- Test B01–B08 eleggibilità e scadenza, C16 soglia, C05/D11 crescita senza visite, D05 tutte le varianti e ascolto senza finale comune, D12 prerequisiti e mittente effettivo, D08 tutti hobby, D09 soglie, cooldown condiviso e anti-ripetizione.
- Test migrazione save vecchio, import/export, reload durante variante, salvataggio corrotto, free mode preesistente, ricordi unici, testo con nome personalizzato. Typecheck, test suite, build, browser 320px e desktop, console e asset. Aggiornare docs schema/architettura e README. Riportare comandi e risultati effettivi, non dichiarare test non eseguiti.

## Fase successiva (non implementare ora)
Main Menu dedicato con logo SVG, sfondo, rana, nuova partita, continua solo save valido, conferma sovrascrittura, impostazioni/import, crediti, ritorno al menu. Mostrare all'avvio (proposta da confermare se solo primo avvio). Favicon SVG, apple-touch-icon 180, PNG 192/512 e maskable 512, manifest con nome, short_name, theme/background, display standalone, base path GitHub Pages. Service worker offline opzionale con aggiornamento cache sicuro. Ambientazioni e icone definitive, logo, eventuali animazioni/audio, test e deploy. Non rinominare root.
