# TamaFroggy – Vita da rana | Narrative Design

43 eventi logici: A 7, B 8, C 16, D 12. Le varianti non sono eventi indipendenti ai fini del conteggio. Le risposte sono seguite dalla reazione del personaggio; ogni ramo termina salvo indicazione. Le condizioni e gli effetti quantitativi sono specificati nel documento implementativo. I testi A/B sono ricostruiti dal riepilogo delle decisioni precedenti: verificare eventuali differenze letterali con la conversazione originale prima di considerare il corpus una trascrizione esatta.

## A01 — story_party_announcement
Giorno 1, apertura automatica, chat di gruppo.
- Pip: Buongiorno! Ho avuto un'idea. Domenica facciamo una festa in piazza!
- Pepe: Sono le otto del mattino.
- Pip: Appunto, abbiamo un sacco di tempo per organizzarla.
- Luna: Hai già un piano?
- Pip: No.
- Pepe: Ottimo inizio.
- Nocciola: Posso occuparmi di qualcosa da mangiare.
Scelte:
- Entusiasta → Pip: Lo sapevo!
- Vediamo durante la settimana → Pip: Certo, tanto abbiamo tempo.
- Proporre una semplice cena → Pepe: Finalmente una proposta sensata.
- Parliamone dopo esserci svegliati → Nocciola: In effetti non ho ancora fatto colazione.
Nessun impegno obbligatorio.

## A02 — story_pip_busy_day
Giorno 2, apertura automatica. Pip propone partita al parco, bar e decorazioni in piazza.
- `pip_full_day`: Sì, a tutto! → Pip: Grande! Finalmente qualcuno che tiene il mio ritmo. → B01
- `pip_short_visit`: Solo al parco. → Pip: Solo al parco? Va bene, dai. Ci vediamo lì! → B02
- `pip_decline`: Oggi preferisco riposare. → Pip: Ah, peccato. Ti mando una foto se succede qualcosa di divertente. → B03
- `pip_sharp_reply`: Pip, ma non riesci mai a stare fermo? → Pip: Era solo un invito, eh. → B04
Nessun consumo immediato di energia.

## A03 — story_unexpected_task
Giorno 3, piazza/bar/messaggi. Pip assegna decorazioni a Luna, cibo a Nocciola, musica a Pepe e giochi alla rana.
- Pepe: Aspetta, da quando io penso alla musica?
- Pip: Da adesso!
Scelte:
- Accettare → Pip: Fantastico! Una cosa in meno a cui pensare. → `party_games_assigned`, B05
- Chiedere di essere consultata prima → Pip: Ah. Sì, hai ragione. Mi sono fatto prendere un po' la mano. → `party_boundary_expressed`
- Proporre un compito alternativo → Pip: Va bene! Vediamo cosa manca. → `party_alternative_task`
- Rispondere bruscamente → Pip: Oh, ma che ti prende? → `party_task_conflict`, B04

## A04 — story_overheard_laughter
Giorno 4, parco/bar. Pip e Pepe smettono di parlare e ridono; Luna teme che ridano di loro.
- Forse non riguarda noi → dubbio non risolto, B06.
- Chiediamo → Pepe spiega che Pip voleva una fontana di cioccolato. Pip: Sarebbe bellissima! Pepe: Siamo in cinque, Pip. → ricordo La fontana di cioccolato.
- Anche a me sembra strano → dubbio non risolto, B06.
- Facciamo altro → nessun effetto.

## A05 — story_nocciola_at_home
Giorno 5, apertura automatica. Nocciola scrive che è rimasto a casa, aveva pensato di uscire ma ha cambiato idea; sta giocando.
- Ti va una visita? → Nocciola: Sì, volentieri. Però non guardare il disordine.
- Facciamo una passeggiata? → Nocciola: Magari un giro breve. Al parco? → B08
- A cosa giochi? → Nocciola: È un gioco in cui esplori un piccolo sistema solare a bordo di una navicella. Il problema è che ogni ventidue minuti ricomincia tutto da capo. Non so ancora bene cosa stia succedendo, ma ogni volta scopro qualcosa di nuovo. Ieri ho passato mezz'ora a cercare di atterrare su un pianeta. Sono abbastanza sicuro di aver fatto più danni alla navicella che al pianeta. → Un piccolo universo; B07
- Anche io oggi preferisco la tranquillità → Nocciola: Allora buona giornata di tranquillità a entrambi.

## A06 — story_party_preparations
Giorno 6, piazza/messaggi. Scatole, nastri, Pip ha comprato cento palloncini in offerta. Battuta iniziale condizionale: se giochi assegnati chiede come procedono; se confine espresso chiede prima di assegnare; se alternativa concordata la riprende; se conflitto si scusa per aver esagerato; altrimenti chiede aiuto. In chat descrivere la situazione tramite messaggi, non presenza fisica.
Scelte: decorazioni con Luna; gioco con Pip; cibo con Nocciola; musica con Pepe; solo un saluto. Breve nodo dedicato per ciascuna scelta. Nessun indicatore di completamento della festa; gli amici organizzano comunque.

## A07 — story_party_day
Giorno 7, apertura: Pip: È OGGI! Pepe: Lo sappiamo. Luna parla delle decorazioni; Nocciola dei biscotti a forma di rana; Pip: PERFETTO.
Chiusura serale, scelta esplicita senza azione aggiuntiva:
- Festa in piazza: gioco inventato da Pip. Pepe: Non credo sia legalmente possibile perdere così tante volte allo stesso gioco. → Una serata in piazza.
- Breve saluto: Luna: Sono contenta che tu sia passata! → Un piccolo saluto.
- Serata con un amico: momento tranquillo lontano dalla folla → Una serata in compagnia.
- Casa: foto di Pip con palloncino e Pepe esasperato → Una serata tranquilla.
Nessuna valutazione morale. Crediti, poi giorno 8: Pip: Allora, quando organizziamo la prossima? Pepe: No. Luna: Ahahah. Nocciola menziona i biscotti avanzati. Testo: Da oggi puoi continuare a giocare liberamente. Il villaggio, i tuoi amici e le tue attività ti aspettano.

## B01 — followup_pip_full_day
Giorno 2, parco, dopo accettazione completa. Pip: Bella partita! Ora andiamo al bar? Poi dobbiamo ancora passare in piazza. Ah, forse ci raggiunge anche Luna!
- Continuare → E allora via!
- Fermarsi → Ah, già? Va bene, ci sentiamo dopo!
- Sedersi prima → Certo. In effetti ho sete.

## B02 — followup_pip_short_visit
Giorno 2, parco, dopo invito breve. Pip porta il pallone, poi gli altri vanno al bar.
- Tornare a casa → Giusto! Ci vediamo domani.
- Unirsi agli altri → Grande! Allora andiamo.
- Restare al parco → Va bene, ti lasciamo il pallone.
Ricordo: Un pomeriggio al parco.

## B03 — followup_pip_photo
Giorno 2, sera automatica dopo rifiuto.
- Pip: Guarda cosa ti sei persa. Pepe ha tirato il pallone dentro un cespuglio e ci abbiamo messo venti minuti a ritrovarlo.
- Pepe: Non era necessario documentarlo.
- Pip: Invece sì.
Scelte: ridere per Pepe; alla prossima; sperare si siano divertiti; non rispondere. Ricordo Il pallone scomparso. Nessuna penalità.

## B04 — followup_pip_clarification
Giorni 3–6, messaggi/incontro, dopo risposta brusca A02/A03.
Pip: Senti, l'altro giorno mi hai risposto un po' male. Non ho capito se ti ho fatto qualcosa o se era solo una giornata storta.
- Scusarsi, ero stanca → Ah, tranquilla. Capita.
- Mi dà fastidio quando insisti → Non pensavo di insistere così tanto. Ci farò caso.
- Chiedimi come sto → Hai ragione. Come stai?
- Non ora → Va bene. Magari un'altra volta.

## B05 — followup_party_games
Giorni 4–6, casa/piazza, dopo accettazione giochi. Pip propone nascondino con regole aggiuntive, pallone e benda. Pepe: Stai descrivendo un incidente.
Scelte: gioco tradizionale; inventare regole assurde (ricordo Il gioco dalle mille regole); rinunciare al compito (Pip se ne occupa).

## B06 — followup_luna_laughter
Giorni 5–6, bar/parco, dubbio A04 irrisolto. Luna ha chiesto autonomamente a Pepe: parlavano della fontana di cioccolato. Luna: Che figura.
- Anche io lo pensavo → Almeno non sono l'unica.
- Non potevi saperlo → In effetti no.
- Quindi niente fontana? → Ahahah, temo proprio di no.
Ricordo La fontana di cioccolato.

## B07 — followup_nocciola_space_game
Giorni 5–7, incontro, dopo conversazione sul gioco.
Nocciola: Ti ricordi quel gioco spaziale di cui ti parlavo? Ieri ho scoperto una cosa che ha completamente cambiato il modo in cui vedevo tutto quello che avevo fatto fino a quel momento. Sono tornato in un posto dove ero già stato decine di volte. Era tutto lì, davanti a me, e non me n'ero mai accorto. È incredibile.
- Voglio provarlo → Fallo! Però non cercare niente su internet.
- Hai interrotto il ciclo? → Non ancora. Credo di essere sulla strada giusta, però.
- È bello vederti così appassionato → È bello avere qualcuno a cui raccontarlo.
Ricordo Un piccolo universo (deduplicato).

## B08 — followup_nocciola_walk
Giorni 5–7, parco, dopo proposta passeggiata. Nocciola: Ciao. Alla fine sono uscito. Non avevo programmi particolari. Avevo solo voglia di prendere un po' d'aria. Seduti sulla panchina: È bello anche così, ogni tanto.
- Non serve fare qualcosa → sorride.
- Passeggiamo → Volentieri.
- Torno a casa → Certo. Grazie della compagnia.
Ricordo Una panchina per due.

## C01 — side_pip_new_sport
Parco, walk/sport, giorno 1+. Pip ha sistemato alcuni sassi per terra e tiene un pallone sotto il braccio.
- Pip: Ho inventato uno sport.
- Pip: Si gioca come a calcio, però puoi prendere la palla con le mani se hai entrambi i piedi fuori dal campo.
- Pip: E ogni tre punti bisogna cambiare direzione.
- Pip: Ah, e quei sassi sono importanti, ma non ho ancora deciso perché.
- Pip: Facciamo una partita?
Scelte → Pip:
- Va bene, spiegami le regole. → Ottimo! Le decidiamo mentre giochiamo.
- Facciamo semplicemente due tiri? → Va bene. Ma i sassi li lasciamo.
- Preferisco guardare. → Allora fai l'arbitro!
- Magari un'altra volta. → Perfetto, avrò tempo per migliorare il regolamento.
Ricordo: Uno sport senza regolamento (partecipazione).

## C02 — side_pip_tired
Parco, walk, giorno 3+. Pip è seduto su una panchina. Per una volta non sembra avere programmi.
- Pip: Ciao.
- Pip: Oggi non ho molta voglia di fare niente.
- Pip: Strano, eh?
- Pip: Avevo organizzato un sacco di cose, ma alla fine le ho rimandate tutte.
Scelte → Pip:
- Ti va se mi siedo qui? → Sì, volentieri.
- Possiamo fare qualcosa di tranquillo. → Magari prendiamo qualcosa da bere.
- Allora ti lascio riposare. → Grazie. Ci sentiamo più tardi.
- Perfino tu ogni tanto ti stanchi! → Non dirlo a Pepe, ti prego.
Ricordo: Una pausa con Pip.

## C03 — side_pip_videogame
Casa, message/hobby_games, giorno 2+.
- Pip: Ti ricordi quel gioco in cui mi hai battuto?
- Pip: Mi sono allenato.
- Pip: Parecchio.
- Pip: Oggi voglio la rivincita.
Dopo qualche partita, Pip perde nuovamente.
- Pip: Il controller.
- Pip: È sicuramente il controller.
Scelte → Pip:
- Certo, anche quello dell'altra volta. → Esatto! Finalmente mi capisci.
- Vuoi che ti spieghi come faccio? → Sì, ma non dirlo a nessuno.
- Facciamo una partita in cooperativa? → Ottima idea. Così se perdiamo è colpa di entrambi.
Ricordo: La colpa è del controller.

## C04 — side_pip_favour
Piazza o messaggi, giorno 2+.
- Pip: Ehi, mi faresti un favore?
- Pip: Dovrei sistemare alcune scatole in piazza. Ci mettiamo cinque minuti.
Pip indica una pila di scatole decisamente più grande del previsto.
- Pip: Forse dieci.
Scelte → Pip:
- Va bene, ti aiuto. → Grazie! Da solo ci avrei messo una vita.
- Posso aiutarti con un paio di scatole. → Già meglio di niente!
- Oggi non riesco, mi dispiace. → Tranquilla, chiedo a Pepe.
- Questi sarebbero cinque minuti? → Dipende da quanto siamo ottimisti.

## C05 — side_nocciola_plant
Parco, walk/natura, giorno 1+. Nocciola osserva una piccola pianta cresciuta tra due pietre.
- Nocciola: L'avevo notata qualche giorno fa.
- Nocciola: Ogni volta che passo controllo se è cresciuta.
- Nocciola: Non so nemmeno che pianta sia.
Scelte → Nocciola:
- Proviamo a capire cos'è. → Aspetta, forse ho una foto sul telefono.
- Dovremmo darle un nome. → Un nome? Mmm... Max. (flag max_named, ricordo Max)
- È carina. Torniamo a controllarla ogni tanto. → Mi piacerebbe.

## C06 — side_nocciola_cooking
Casa, cucina/messaggi, giorno 2+.
- Nocciola: Sto provando una vecchia ricetta di famiglia.
- Nocciola: Il problema è che c'è scritto di aggiungere farina quanto basta.
- Nocciola: Quanto basta a chi?
- Nocciola: Sono già alla terza ciotola.
Scelte → Nocciola:
- Proviamo ad andare a occhio. → È esattamente quello che mi ha portato fin qui.
- Cerchiamo una ricetta simile. → Sì, forse è meglio.
- Alla peggio inventiamo qualcosa di nuovo. → Mi piace questo modo di vedere le cose.
Conclusione: Nocciola osserva il risultato. Nocciola: Non credo che dovesse venire così. Nocciola assaggia il risultato. Nocciola: Però è buono... quanto basta...
Ricordo: Quanto basta.

## C07 — side_nocciola_message_doubt
Messaggi, giorno 3+.
- Nocciola: Posso chiederti una cosa?
- Nocciola: Ogni tanto vorrei scrivere agli altri per fare qualcosa insieme.
- Nocciola: Poi penso che magari siano impegnati e lascio perdere.
- Nocciola: Tu come fai?
Scelte → Nocciola:
- Scrivo comunque. Al massimo mi dicono di no. → In effetti potrebbero semplicemente rispondermi di no.
- Anche io ci penso parecchio, a volte. → Pensavo di essere l'unico.
- Potresti chiedere quando sono liberi. → Sì, forse sarebbe più semplice.
- Non saprei, dipende dalla giornata. → Già. Immagino di sì.

## C08 — side_nocciola_quiet_company
Parco, walk, giorno 1+. Nocciola è seduto all'ombra di un albero e sta leggendo.
- Nocciola: Ciao. Vuoi sederti?
- Nocciola: Non mi manca molto per finire il capitolo.
Scelte:
- Certo, continua pure a leggere. → Nocciola sorride e torna al suo libro.
- Che cosa stai leggendo? → Nocciola chiude il libro e inizia a raccontarne la trama.
- Preferisco fare ancora un giro. → Nocciola: Va bene. Ci vediamo dopo.
Se rimane: trascorre qualche minuto accanto a Nocciola senza che nessuno dei due senta il bisogno di parlare. Ricordo: Senza bisogno di parlare.

## C09 — side_luna_drawing
Parco/casa, arte/walk/message, giorno 1+. Luna mostra alla rana un disegno del villaggio.
- Luna: L'ho fatto ieri.
- Luna: Non guardare troppo le case. Sono venute tutte storte.
- Luna: In realtà non so nemmeno perché te lo sto facendo vedere.
Scelte → Luna:
- Mi piacciono proprio le case storte. → Davvero? Pensavo di doverle rifare.
- Che cosa ti piace di questo disegno? → Mmm... i colori del cielo, forse.
- Ti va di disegnare qualcosa insieme? → Sì! Aspetta, ho altre matite.
- Non me ne intendo molto, ma grazie per avermelo mostrato. → Figurati!
Ricordo: Le case storte.

## C10 — side_luna_unanswered_message
Bar/messaggi, giorno 2+.
- Luna: Ho scritto a Pepe stamattina.
- Luna: Ha visualizzato il messaggio, ma non mi ha risposto.
- Luna: Forse l'ho disturbato.
Poco dopo arriva Pepe.
- Pepe: Scusate il ritardo. Mi sono addormentato sul divano.
- Luna: Ah.
- Pepe: Che c'è?
Scelte → Pepe:
- Niente, ci chiedevamo dove fossi. → Sul divano. Un posto bellissimo.
- Luna pensava di averti disturbato. → Ma no. Avevo semplicemente sonno.
- Hai dormito per tutto il pomeriggio? → Una delle mie giornate migliori.
Ricordo: Il mistero del messaggio visualizzato.

## C11 — side_luna_own_choice
Bar, walk, giorno 3+.
- Luna: Di solito quando usciamo insieme lascio scegliere agli altri.
- Luna: Ma oggi ho proprio voglia di una cioccolata calda.
- Luna: Anche se Pip continua a dire che fa troppo caldo.
- Pip: Prendiamo un gelato?
- Luna: Io prendo una cioccolata.
- Pip: Una cioccolata? Con questo caldo?
- Luna: Sì.
Pip ci pensa un attimo.
- Pip: Va bene. Io prendo un gelato.
- Luna: E tu?
Scelte → Luna:
- Cioccolata anche per me. → Ottima scelta!
- Preferisco il gelato. → Ci sta.
- Non ho voglia di prendere niente. → Allora ci fai compagnia.
Ricordo: Cioccolata fuori stagione.

## C12 — side_luna_music
Casa/parco, musica/messaggi, giorno 1+.
- Luna: Hai presente quando trovi una canzone e la ascolti così tante volte che alla fine non riesci più a sopportarla?
- Luna: Credo di essere a metà strada.
- Luna: Vuoi sentirla?
Scelte → Luna:
- Certo! → Aspetta, questa è la parte più bella.
- Te ne faccio sentire una anche io. → Sì! Scambiamoci qualche canzone.
- Non ho molta voglia di ascoltare musica adesso. → Tranquilla, te la mando per dopo.
Ricordo: Una canzone in comune (se condivisa).

## C13 — side_pepe_burnt_cake
Casa/messaggi, cucina, giorno 1+.
- Pepe: Ho fatto una torta.
Pepe mostra una fotografia.
- Pepe: Non fare commenti.
La torta è completamente nera.
- Pepe: La ricetta diceva quaranta minuti.
- Pepe: Nessuno aveva specificato che non dovessi addormentarmi.
Scelte → Pepe:
- Sembra un reperto archeologico. → È una ricetta antica.
- Magari dentro è ancora buona. → Apprezzo il tuo ottimismo.
- Proviamo a farne un'altra? → Va bene. Stavolta mettiamo una sveglia.
Ricordo: La torta fossile.

## C14 — side_pepe_bad_joke
Bar/parco, walk, giorno 2+.
- Pepe: Eccoti. Pensavo avessi messo radici sul divano.
Pepe ride.
- Pepe: Ultimamente non ti si vede mai.
Scelte → Pepe:
- Il divano è un ottimo posto. → Su questo siamo d'accordo.
- Non mi piace molto quando fai queste battute. → Ah. Scusa, non volevo offenderti.
- Detto da uno che dorme tutto il pomeriggio... → Touché.
- Non sono affari tuoi. → Va bene, lasciamo perdere.
Possibile chiarimento futuro; non aggiungere un 44° evento in questa fase.

## C15 — side_pepe_movie
Casa/messaggi, cinema, giorno 1+.
- Pepe: Ieri ho visto un film.
- Pepe: Per tutto il film ero convinto che ci fossero due protagonisti.
- Pepe: Poi ho scoperto che uno dei due esisteva solo nella testa dell'altro.
- Pepe: Bellissimo film. Non ho capito niente.
Scelte → Pepe:
- Come si chiama? Voglio vederlo. → Te lo manderei, ma la prima regola è non parlarne.
- Quindi lo consigli? → Assolutamente. Credo.
- Preferisco i film più semplici. → Comprensibile. Anche io, dopo ieri.
Ricordo: Due protagonisti. Forse.

## C16 — side_pepe_vulnerability
Bar/parco, giorno 4+, fiducia medio-alta. Pepe è insolitamente silenzioso.
- Pepe: Posso chiederti una cosa?
- Pepe: Secondo te sono antipatico?
- Pepe: Ogni tanto mi accorgo che faccio una battuta e gli altri smettono di parlare.
- Pepe: Non sempre capisco quando esagero.
Scelte → Pepe:
- A volte sei un po' brusco, ma mi piace stare con te. → Mmm. Apprezzo la sincerità.
- Potresti chiedere agli altri come la prendono. → Già. Meglio che tirare a indovinare.
- Non penso che tu sia antipatico. → Grazie. Mi serviva sentirlo.
- Dipende dalla battuta. → Risposta onesta. Ci sta.
Conclusione: Pepe: Comunque, se racconti a Pip questa conversazione, negherò tutto.
Ricordo: Una conversazione inaspettata.

## D01 — daily_pip_invitation
Messaggi/parco; cooldown 8 azioni. Varianti Pip:
- Ho portato il pallone al parco. Ti va di fare due tiri?
- Oggi c'è proprio una bella giornata. Facciamo un giro?
- Ho trovato un gioco cooperativo! Sulla copertina sembrava facile.
Scelte → Pip:
- Volentieri! → Grande! Andiamo!
- Solo per un pochino. → Affare fatto.
- Oggi passo. → Va bene, alla prossima!
- Oggi non ho molte energie. (batteria bassa) → Allora riposati. Ci rifacciamo un'altra volta.

## D02 — daily_nocciola_discovery
Parco/messaggi; cooldown 12. Varianti Nocciola:
- Lo sapevi che alcuni alberi possono vivere per migliaia di anni? Chissà quanto sembrerebbe breve una nostra giornata, per loro.
- Ho trovato un sasso che sembra una patata. Non so perché, ma l'ho portato a casa.
- Oggi ho fatto una strada diversa dal solito. Non ho scoperto niente di particolare, però è stato piacevole.
Scelte:
- Raccontami di più. → Nocciola continua a raccontare.
- Che cosa curiosa. → Nocciola: Vero? Mi ha fatto sorridere.
- Anche a me è successa una cosa simile. → Nocciola: Davvero? Racconta!

## D03 — daily_luna_checkin
Messaggi/bar; cooldown 12.
Luna: Ciao, {name}! Come va oggi?
- Oggi sto proprio bene. → Che bello! Mi fa piacere.
- Sono un po' stanca. → Giornata intensa?
- Non è una gran giornata. → Mi dispiace. Ti va di parlarne?
- Non saprei nemmeno io. → Capita anche a me.
- Preferirei parlare di altro. → Va bene! Ti ho raccontato cosa ha combinato Pip?
Se sceglie di parlare: Luna: Non so se posso esserti utile, però ti ascolto volentieri.
Scelte: Mi basta questo, grazie. / Magari facciamo qualcosa insieme. / In realtà preferisco stare un po' da sola.

## D04 — daily_pepe_smalltalk
Bar/parco/messaggi; cooldown 8. Varianti Pepe:
- Oggi avevo una lista di cose da fare. Poi ho aggiunto alla lista "fare una lista". Almeno una cosa l'ho completata.
- Pip dice che dovrei uscire di più. Sono uscito per venire qui a lamentarmene.
- Ho comprato un libro su come smettere di procrastinare. Prima o poi lo leggo.
Scelte → Pepe:
- Sei un genio. → Finalmente qualcuno lo riconosce.
- Non cambierai mai. → Lo considero un complimento.
- E quindi oggi che fai? → Non roviniamo il momento con domande difficili.

## D05 — daily_group_cafe
Bar; tutti; cooldown 12. Introduzione comune: Pip: Eccoti! Stavamo discutendo di una questione importantissima. Pepe: No, non lo stavamo facendo.
### A — Uovo o gallina
- Pip: È nato prima l'uovo o la gallina?
- Nocciola: Beh, dipende da cosa intendiamo per uovo.
- Luna: Non potremmo semplicemente cercarlo su internet?
- Pepe: Non privare Pip del suo unico pensiero della giornata.
Scelte:
- L'uovo. → Nocciola: Anche secondo me.
- La gallina. → Pip: Finalmente qualcuno che mi capisce!
- Prima è nato il dinosauro. → Pepe: Abbiamo un nuovo concorrente.
- Preferisco ascoltarvi. → Luna: Allora siamo in due.
### B — Ananas
- Pip: L'ananas sulla pizza è accettabile?
- Luna: A me non dispiace.
- Pepe: Non ti riconosco più.
- Nocciola: Non credo di averla mai assaggiata.
Scelte:
- Assolutamente sì. → Luna: Grazie!
- Assolutamente no. → Pepe: Una persona di cultura.
- Ognuno mangi quello che vuole. → Nocciola: Mi sembra ragionevole.
- Preferisco non schierarmi. → Pepe: Una scelta diplomatica.
- Preferisco ascoltarvi. → narrazione: La discussione continua ancora per un po'.
### C — Superpotere
- Pip: Qual è il superpotere più inutile?
- Luna: Diventare invisibili, ma soltanto quando nessuno ti guarda.
- Nocciola: Saper parlare con i sassi.
- Pepe: Teletrasportarsi esattamente dove ci si trova già.
Scelte:
- Volare a due centimetri da terra. → Pip: Aspetta, sarebbe comunque bellissimo!
- Respirare sott'acqua, ma solo fuori dall'acqua. → Pepe: Impressionante.
- Prevedere il passato. → Nocciola: Ci ho messo un attimo a capirla.
- Quello di Pepe vince. → Pepe: Come previsto.
- Preferisco ascoltarvi. → narrazione: Gli altri continuano a inventare superpoteri.
### D — Verde acqua
- Pip: Il verde acqua esiste?
- Luna: Certo che esiste!
- Pepe: L'acqua è trasparente.
- Nocciola: Credo che si riferisca al colore, Pepe.
- Pip: Ma è verde o è azzurro?
- Luna: Verde acqua!
- Pip: Non hai risposto alla domanda.
Scelte:
- È verde. → Pip: Lo sapevo!
- È azzurro. → Luna: Ma come azzurro?!
- È verde acqua. → Pepe: Non ne usciremo mai.
- Il verde acqua non esiste. → Pepe: Finalmente possiamo cambiare argomento.
- Preferisco ascoltarvi. → narrazione: La discussione prosegue tra sfumature di verde e azzurro.
**Nessuna conclusione comune obbligatoria.** Ogni ramo termina con la propria reazione. Ricordo unico: Questioni di fondamentale importanza.

## D06 — daily_group_photo
Piazza/parco; tutti; cooldown 20. Luna tira fuori il telefono.
- Luna: Aspettate! Facciamo una foto tutti insieme.
- Pip: Sì!
- Pepe: Perché?
- Luna: Perché mi va.
- Nocciola: Dove mi metto?
Scelte:
- Facciamo una foto normale. → Pip si mette in posa con un entusiasmo eccessivo.
- Facciamo tutti una faccia buffa. → Pepe fa esattamente la stessa faccia di sempre.
- Preferisco scattarvela io. → Luna consegna il telefono alla rana.
- Non mi va di fare foto oggi. → Luna: Va bene! Nessun problema.
Se foto: Luna: Questa la tengo. Ricordo Una foto insieme. Illustrazione futura, non richiesta ora.

## D07 — daily_group_disagreement
Piazza/messaggi; tutti; cooldown 16.
- Pip: Andiamo al parco?
- Pepe: Io preferirei stare al bar.
- Luna: A me va bene tutto.
- Nocciola: In realtà volevo fare un giro da solo.
- Pip: Ma non possiamo fare qualcosa tutti insieme?
- Pip: Tu che dici?
Scelte:
- Io andrei al parco. → Pip propone di incontrare gli altri più tardi.
- Preferisco il bar. → Pepe: Ottima decisione.
- Anche io vorrei fare un giro per conto mio. → Nocciola: Allora buona passeggiata!
- Possiamo anche fare cose diverse, no? → Luna: In effetti possiamo vederci dopo.
Il gruppo si divide senza tensioni. Pip: Va bene, allora ci sentiamo più tardi!

## D08 — daily_home_hobby
Casa, hobby, nessun NPC; cooldown 8. Testo per attività:
- Musica: La rana mette una delle sue canzoni preferite. Finisce per ascoltare tutto l'album.
- Lettura: Ancora un capitolo. E poi un altro. Il tempo passa senza che la rana se ne accorga.
- Videogiochi: Dopo diversi tentativi, la rana riesce finalmente a superare quel livello.
- Natura: La rana si dedica alle sue piantine, controllando con attenzione ogni nuova foglia.
- Cucina: Dalla cucina arriva un buon profumo. La rana assaggia il risultato con soddisfazione.
- Arte: Il disegno prende una direzione completamente diversa da quella prevista. Non è necessariamente un male.
- Sport: La rana si dedica a qualche esercizio, seguendo il proprio ritmo.
- Cinema: La rana sceglie un film, si sistema comodamente e si lascia trasportare dalla storia.
Scelte: Continuo ancora un po'. / Per oggi mi basta così.

## D09 — daily_window_reflection
Casa, quiet_time; cooldown 8. Descrizione per momento:
- Mattina: Il villaggio si sta lentamente svegliando.
- Mezzogiorno: La luce del sole attraversa la stanza.
- Pomeriggio: Qualche abitante passa lungo la strada.
- Sera: Una dopo l'altra, si accendono le luci delle case.
Pensieri: batteria bassa: Oggi mi sembra di aver bisogno di un po' di tranquillità. Batteria alta: Chissà cosa stanno facendo gli altri. Serenità bassa: Ci sono giornate in cui anche le cose semplici sembrano più complicate. Serenità alta: Si sta bene, qui.
Scelte: rimanere alla finestra / terminare la pausa.

## D10 — daily_unfinished_plans
Casa, rest, evening; cooldown 16.
Pensieri: Oggi avevo in mente un sacco di cose. Alla fine ne ho fatte soltanto alcune.
Scelte → pensiero:
- Sono soddisfatta di quello che ho fatto. → È stata una buona giornata.
- Avrei voluto fare qualcosa in più. → Magari domani.
- Avevo bisogno di riposare. → Mi serviva proprio.
- Non ho ancora capito come mi sento. → Ci penserò un'altra volta.

## D11 — daily_max_plant
Parco, dopo C05; cooldown 12. Crescita virtuale indipendente dalle visite. Se non nominata, Nocciola propone Max alla prima visita successiva.
- Piccola: Max è ancora piccolo. Sembra avere una foglia in più rispetto all'ultima volta.
- Crescita: Max è cresciuto parecchio. Nocciola: Guarda! Sta diventando grande. Continuo a non sapere che pianta sia, comunque.
- Fioritura: Tra le foglie di Max è comparso un piccolo fiore. Nocciola: Max ha fatto un fiore! Dobbiamo assolutamente dirlo agli altri.
Scelte: osservare / innaffiare / mandare foto a Nocciola / continuare la passeggiata. Non può morire. Ricordo alla fioritura osservata: Il primo fiore di Max. Sprite dedicati futuri.

## D12 — daily_village_messages
Messaggi; NPC variabile; cooldown 4. Varianti:
- Pip: Ho appena visto una nuvola a forma di pallone. Secondo me è un segno.
- Nocciola: Ho fatto troppi biscotti. Se ne vuoi qualcuno fammi sapere.
- Luna: Ho trovato una canzone che secondo me ti piacerebbe!
- Pepe: Comunicazione importante: oggi non ho comunicazioni importanti.
- Pip: Ho comprato un frisbee. L'ho già perso.
- Pip: Buongiorno! Sì, lo so che è pomeriggio. (afternoon)
- Nocciola: Oggi Max sembra particolarmente in forma. (max_named)
- Nocciola: Ho finalmente capito come atterrare con quella navicella. (A05 gioco)
- Luna: Il cielo oggi ha dei colori bellissimi. Hai guardato fuori?
- Luna: Mi è tornata in mente una cosa divertente che abbiamo fatto insieme. (almeno un evento condiviso)
- Pepe: Ho appena fatto un pisolino dopo il mio pisolino.
- Pepe: Oggi Pip non ha organizzato niente. Inizio a preoccuparmi.
Scelte: risposta breve / reazione / chiudere. Nessuna penalità.
