# TamaFroggy – Vita da rana

Vertical slice giocabile di un gioco narrativo sulla vita quotidiana di una rana nel villaggio. Gli sprite dei personaggi, gli sfondi di Casa e Parco e il branding sono definitivi; le altre ambientazioni e le icone dell'interfaccia sono provvisorie.

Richiede Node.js 22 o 24 e npm. Eseguire `npm install`, `npm run dev`, quindi aprire l'indirizzo mostrato da Vite. L'interfaccia giocabile è disponibile anche nella build statica in `dist`, con percorsi relativi per GitHub Pages. La console di debug è disponibile soltanto sul server di sviluppo aggiungendo `?debug` all'indirizzo. Nessun servizio o dato remoto è utilizzato dal gioco.

`npm run test`, `npm run typecheck` e `npm run build` verificano il progetto. Per i test browser avviare il server e lanciare `node tests/ui-smoke.mjs` e `node tests/menu-pwa.mjs`; richiede Chrome installato (specificare il percorso in `CHROME_PATH` se necessario). Il test usa un profilo temporaneo.

L'inizio di una nuova partita e l'importazione sostituiscono il salvataggio solo dopo conferma. Se il salvataggio è corrotto o incompatibile, l'autosalvataggio rimane bloccato; esportarlo prima di sostituirlo. Se lo spazio o l'accesso a localStorage non sono disponibili, la console segnala l'errore e la sessione resta in memoria.

La fase 3 comprende l'arco dei primi sette giorni, i quattro finali della festa, i crediti e gli eventi della modalità libera. I personaggi, le scene e le varianti narrative sono documentati in `docs/`. I crediti attribuiscono ideazione, game design, sviluppo e grafica a Michele Biena e riportano il suo profilo GitHub. La citazione riporta l'attribuzione concordata a DELTARUNE; verificarne la fonte originale prima della pubblicazione. I contenuti restano da sottoporre a playtesting narrativo.

Le battute completate dalle scene sintetiche e le decisioni di bilanciamento sono elencate in [PHASE_3_COMPLETIONS.md](docs/PHASE_3_COMPLETIONS.md).

Le icone dell'interfaccia usano disegni SVG provvisori. I PNG pixel art opzionali possono essere aggiunti nei percorsi indicati in [ASSET_GUIDELINES.md](docs/ASSET_GUIDELINES.md), senza modificare la logica della UI.

## Pubblicazione su GitHub Pages

Il repository è [MicheleBiena/tamafroggy](https://github.com/MicheleBiena/tamafroggy) e l'indirizzo pubblico previsto è [michelebiena.github.io/tamafroggy/](https://michelebiena.github.io/tamafroggy/). Il workflow `.github/workflows/deploy.yml` esegue test, typecheck e build a ogni push su `main` o avvio manuale; solo se tutti riescono pubblica `dist` su GitHub Pages. Nelle impostazioni del repository, in **Settings → Pages → Build and deployment**, selezionare **GitHub Actions** come sorgente. Eventuali regole di protezione dell'ambiente `github-pages` possono richiedere approvazione.

Per preparare `dist` localmente con la base `/tamafroggy/` su Windows o altri sistemi:

```sh
npm run build:pages
```

La build standard usa la base relativa (`./`) per lo sviluppo e altri hosting. Per una base diversa impostare `TAMAFROGGY_BASE` prima di `npm run build`; per esempio in PowerShell:

```powershell
$env:TAMAFROGGY_BASE = '/altra-sottocartella/'
npm run build
```

Il manifest usa URL relativi alla propria posizione per avvio, scope e icone; favicon, logo e asset usano la base Vite. La navigazione avviene nello stato dell'applicazione senza route da configurare sul server. I salvataggi sono in localStorage e appartengono all'origine: quelli su localhost o su un altro dominio non vengono trasferiti automaticamente; usare esportazione e importazione. Lo scope dell'app installata resta limitato alla sottocartella. Il manifest predispone l'installazione, senza service worker ne funzionamento offline; l'installazione effettiva dipende da browser e dispositivo e va verificata in pubblicazione.

## Attribuzioni

Le attribuzioni di grafica, font e dipendenze sono documentate in [ATTRIBUTIONS.md](docs/ATTRIBUTIONS.md).
