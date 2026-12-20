# Final Caserta – istruzioni per Claude

JRPG natalizio per browser (JavaScript puro, canvas 2D, nessun build) regalato da Luca a 11 amici. Chi finisce il gioco sceglie uno di 11 forzieri e riceve una chiave Steam. Pubblicato su GitHub Pages: https://finalcaserta.bluemoon.moe (CNAME).

## Regole che non si discutono

- **Le chiavi Steam stanno solo nel database** (tabella `finalcaserta`). Mai nel codice, nei commit, nelle immagini, nei log o nelle risposte. Prima di ogni commit: `grep` per il formato `XXXXX-XXXXX-XXXXX` deve dare zero risultati.
- **Mai finire il gioco o aprire un forziere con l'account di un amico**: consuma una chiave vera e non si può riassegnare dal gioco. Per provare si usa solo l'account **Luca** (vedi sotto) o la pagina di test con dati finti.
- **Supabase** (progetto `bluemoon-server`, id `nzrmvrdbgdetdwfovmls`): non cambiare schema, RLS, funzioni `fc_*`, regola dei PIN, logica dei premi o regola di vittoria senza una richiesta esplicita di Luca. Prova le modifiche SQL dentro una transazione annullata (blocco `DO` che finisce con `raise exception`).
- Non cambiare trama, personaggi, finale o bilanciamento senza richiesta. Testi del gioco in italiano.
- Una chiave riscattata non si rigioca; un giocatore con forziere preso non può ricominciare.

## Server (Supabase)

- Tabelle: `finalcaserta` (chest_no, steam_key, game_title, claimed_by, claimed_at) e `finalcaserta_players` (id, display_name, pin_hash, save_data, run_started_at, boss_defeated_at, redeemed_chest…).
- Funzioni chiamate dal gioco: `fc_roster`, `fc_login`, `fc_save`, `fc_reset`, `fc_start_run`, `fc_boss_defeated`, `fc_chests`, `fc_claim`, `fc_my_reward`. `fc_chests` non rivela titoli né chiavi.
- PIN: lo sceglie il giocatore al primo accesso (4–8 cifre, bcrypt). 5 errori = blocco di 10 minuti.
- Anti-imbroglio: `fc_boss_defeated` richiede almeno 8 minuti dall'inizio partita (tranne Luca).
- **Account di prova `luca`**: compare nel gioco solo aprendo `?prova`. `fc_claim` per lui restituisce un titolo a caso e il codice finto `NESSUNA-CHIAVE-ACCOUNT-DI-PROVA` senza toccare nessuna tabella; nessun minimo di 8 minuti.

## Struttura

```
index.html          pagina; #reward = riquadro del premio (copertina, codice, Attiva su Steam, Copia)
css/style.css       layout, comandi touch, riquadro del premio
js/engine.js        motore: canvas 480x270 (FC.W/FC.H), scene, input, finestre, scossa/hit-stop (FC.feedback)
js/font.js          font bitmap FF4 con accenti
js/data.js          D.PLAYERS (11 amici + Luca con ?prova), D.HEROES (eroe fisso per amico), classi, nemici, oggetti
js/state.js         stato G, salvataggi (FC.snapshot, FC.migrateSave con versione e validazione)
js/api.js           chiamate RPC a Supabase (chiave publishable)
js/intro.js         prologo illustrato, titolo, identità, PIN, nome leggendario, classe
js/story.js         regia: dialoghi con ritratto, narratore, voci, fumetti (FC.emote), bande (FC.cine), cartelli (FC.chapter)
js/maps.js          mappe, eventi e copione dei 6 capitoli
js/field.js         esplorazione, menu di pausa, opzioni
js/battle.js        battaglia ATB (scena 240x135 a 2x)
js/treasure.js      stanza dei forzieri, premio (copertine in assets/games/), epilogo
js/wide.js          titolo e fondali di battaglia disegnati in codice
js/rtp.js, rtp_defs.js   tile OpenRTP, oggetti, luci
js/memoria.js       sprite Memoria (campo e battaglia), riserva
js/fc16.js          grafica 16 bit SNES: mappe dipinte (assets/fc16/maps), oggetti, eroi/compagni/PNG, fondali, mostri piccoli; KEEP = oggetti restati sprite, FIX = correzioni di collisione
tools/pixel/        script Python per portare le immagini generate a vera pixel art (vedi assets/fc16/MANIFEST.md)
js/audio.js         audio WebAudio sintetizzato, bus, ducking, voci
assets/             tile, personaggi, mostri, effetti, copertine dei giochi
```

Scene "legacy" (`legacy=true`) sono composte a 256x224 e centrate. Ordine di caricamento in `js/main.js`.

## Come provare

- Server locale: `python3 -m http.server 8765` nella cartella del progetto.
- Pagina di test (dati finti, mai chiavi vere): generala con
  ```
  sed 's#<script src="js/main.js"></script>#<script src="test/mock.js"></script><script src="test/statehook.js"></script><script src="js/main.js"></script>#' index.html > test.html
  ```
  `test/` e `test.html` non vanno mai pubblicati (se mancano nel repo, ricreali: `mock.js` sostituisce `FC.API` con un database in memoria; `statehook.js` espone `window.render_game_to_text()` per i playtest).
- Sul sito vero si prova solo con `https://finalcaserta.bluemoon.moe/?prova` e l'account Luca. Guida speedrun: https://claude.ai/artifact/Aqv1q2GLaLq3oZa2sJtkEz
- Dopo una modifica: gioca il percorso con input veri (tastiera e tocchi) su computer 1024x600 e telefono in verticale e orizzontale; controlla errori in console e testi fuori dalle finestre.

## Eroi fissi (D.HEROES)

Con la grafica 16 bit l'eroe di ogni amico è `F16.HERO` in `js/fc16.js` (foglio `assets/fc16/chars/heroNN_*.png` generato dalla sua foto); quelli sotto restano come riserva.

giuseppe Actor1:0 · emanuele Actor1:0 capelli neri · alessandro Actor1:4 · andrii Actor1:4 biondo · ivan Evil1:6 · mauroloner Actor1:5 · giovanni Actor1:7 · pasquale Actor1:2 · raff People1:0 · matteo People1:1 · raffaele Actor3:7 · luca Actor1:5. Niente ricolorazioni automatiche oltre a queste due varianti verificate.

## Pubblicazione

Commit su `main` e push: GitHub Pages pubblica da solo. Messaggi di commit in italiano. Prima del push: nessuna chiave nel repo, nessun file di test.

## Crediti

Grafica 16 bit generata con GPT Image (assets/fc16/MANIFEST.md), OpenRTP (CC0), Memoria di SeraphCircle, SC Pixel Animation, font FF4. Lore: Lore Bible di Luca (Christmas Edition).
