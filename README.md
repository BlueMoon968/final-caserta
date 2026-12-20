# Final Caserta: The Age of Dissestus (Christmas Edition)

JRPG natalizio in stile 16 bit (ispirato ai Final Fantasy dell'era SNES) ambientato a **Casertan**, capitale di Terra Laboris.
È un regalo di Luca per gli amici: chi arriva alla fine sceglie uno degli 11 forzieri e ottiene una Steam Key.

- **Durata**: 20-35 minuti (percorso diretto circa 20-25).
- **Funziona nel browser**, da computer (tastiera) e da telefono (tasti a schermo).
- **Nessuna build**: HTML + JavaScript puro, si pubblica così com'è su GitHub Pages.

## Comandi

| Azione | Tastiera | Telefono |
|---|---|---|
| Muoversi | Frecce / WASD | Croce direzionale |
| Conferma / parla | Z, Invio, Spazio | A |
| Annulla / corri (tenendolo premuto) | X, Esc | B |
| Menu | C o M | MENU |

## Pubblicazione su GitHub Pages (finalcaserta.bluemoon.moe)

1. Crea un repository (es. `final-caserta`) e carica **tutto il contenuto di questa cartella** nella radice (devono esserci `index.html`, `CNAME` e `.nojekyll`).
2. Su GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, ramo `main`, cartella `/ (root)`.
3. Il file `CNAME` contiene già `finalcaserta.bluemoon.moe`. Nel DNS di `bluemoon.moe` crea un record:
   `CNAME  finalcaserta  →  <tuo-utente>.github.io`
4. Quando GitHub ha verificato il dominio, attiva **Enforce HTTPS**.

Non servono segreti né variabili d'ambiente: la chiave in `js/config.js` è la chiave *publishable* di Supabase, pensata per stare nel browser. I codici Steam **non** sono leggibili dal browser (vedi sotto).

## Supabase (progetto `bluemoon-server`)

Struttura creata:

- `finalcaserta` – gli 11 forzieri: `chest_no`, `steam_key`, `game_title`, `claimed_by`, `claimed_at`.
- `finalcaserta_players` – gli 11 amici: PIN (cifrato con bcrypt), salvataggio, inizio partita, boss sconfitto, forziere riscattato.

Le tabelle hanno RLS attiva e nessun permesso diretto per `anon`: il gioco usa solo le funzioni `fc_*` (login con PIN, salvataggio, reset, stato forzieri senza codici, riscatto). Il riscatto è **atomico** (lock sulla riga), un giocatore può riscattare **una sola volta**, un forziere può essere aperto **una sola volta**, e richiamare il riscatto restituisce sempre lo stesso premio. Il server accetta la vittoria finale solo se sono passati almeno 8 minuti dall'inizio della partita.

### Come funziona il PIN

Al primo accesso ogni amico sceglie il proprio PIN (4-8 cifre). Da quel momento serve per continuare la partita e vedere il premio. Dopo 5 tentativi sbagliati l'identità resta bloccata per 10 minuti. Consiglio: manda il link agli amici dicendo di entrare subito, così nessuno "occupa" il nome di un altro.

### Caricare le Steam Key (quando le avrai)

Dal SQL Editor di Supabase:

```sql
update public.finalcaserta set steam_key = 'AAAAA-BBBBB-CCCCC', game_title = 'Nome del gioco' where chest_no = 1;
update public.finalcaserta set steam_key = 'DDDDD-EEEEE-FFFFF', game_title = 'Altro gioco'    where chest_no = 2;
-- ... fino al forziere 11
```

Finché un forziere non ha la chiave, chi lo apre riceve un messaggio ("le Chiavi non sono ancora state caricate"): il forziere resta chiuso e il giocatore può riprovare più tardi senza rigiocare.

### Query utili

```sql
-- Chi ha riscattato cosa
select c.chest_no, c.game_title, p.display_name, c.claimed_at
from public.finalcaserta c left join public.finalcaserta_players p on p.id = c.claimed_by
order by c.chest_no;

-- Stato dei giocatori
select id, pin_hash is not null as ha_pin, save_updated_at, run_started_at, boss_defeated_at, redeemed_chest
from public.finalcaserta_players order by id;

-- Un amico ha dimenticato il PIN: azzeralo (al prossimo accesso ne sceglie uno nuovo; il salvataggio resta)
update public.finalcaserta_players set pin_hash = null, failed_attempts = 0, locked_until = null where id = 'matteo';

-- Annullare un riscatto (solo in caso di errori)
update public.finalcaserta set claimed_by = null, claimed_at = null where chest_no = 5;
update public.finalcaserta_players set redeemed_chest = null, redeemed_at = null where id = 'matteo';
```

Lo schema completo è in `supabase-schema.sql` (già applicato: non serve rieseguirlo).

### Provare il gioco prima di caricare le chiavi

Finché i forzieri non hanno una chiave, aprirne uno non consuma nulla: Lukhà dice che il forziere è ancora vuoto e il salvataggio resta. Per vedere anche la schermata del premio, metti un codice finto in un forziere, gioca fino in fondo e poi ripulisci tutto:

```sql
-- 1) prima del test: un codice finto nel forziere 11
update public.finalcaserta set steam_key = 'TEST-TEST-TEST', game_title = 'Gioco di prova' where chest_no = 11;

-- 2) dopo il test: svuota il forziere e azzera COMPLETAMENTE il giocatore usato (PIN, salvataggio, finale, riscatto)
update public.finalcaserta set steam_key = null, game_title = null, claimed_by = null, claimed_at = null where chest_no = 11;
update public.finalcaserta_players set pin_hash = null, failed_attempts = 0, locked_until = null, accepted_gay = null,
  save_data = null, save_updated_at = null, run_started_at = null, boss_defeated_at = null,
  redeemed_chest = null, redeemed_at = null
where id = 'giuseppe';  -- l'identità usata per il test
```

## Giocare da telefono

- Si apre dal browser del telefono, in verticale (schermo sopra, comandi sotto) o in orizzontale (croce a sinistra, tasti a destra).
- Croce: si può far scorrere il dito senza staccarlo. A conferma/parla, B annulla (tenuto premuto + croce = corsa), MENU apre il menu.
- Su Android c'è il tasto ⛶ per lo schermo intero. Su iPhone: Condividi → "Aggiungi alla schermata Home" per giocare a tutto schermo come un'app.
- Nella schermata del premio, "Copia il codice" apre un riquadro con il codice selezionabile e il pulsante Copia.
- I suggerimenti dei comandi nei dialoghi si adattano: da telefono dicono A/B/MENU, da PC Z/X/C.

## Struttura

```
index.html          pagina del gioco
CNAME, .nojekyll    configurazione GitHub Pages
css/style.css       layout e controlli touch (verticale/orizzontale)
manifest.webmanifest  installazione su Home (icone in assets/icon-*.png)
assets/rm/          grafica Pixel Remaster (atlanti PNG + world.json/chars.json)
assets/sc/*.png     boss originali SpriteCook (usati solo come riserva)
assets/favicon.png  icona del sito
js/remaster.js      carica gli atlanti Remaster e sostituisce la grafica procedurale
js/config.js        URL e chiave publishable di Supabase
js/engine.js        canvas 480x270, input, finestre, dialoghi
js/font.js          font bitmap originale con le accentate
js/audio.js         sintetizzatore e colonna sonora originale
js/gfx_*.js         sprite a strati, tile, mostri (pixel art disegnata in codice)
js/data.js          classi, abilità, oggetti, nemici, compagni, nomi
js/battle.js        battaglie ATB in stile FF (modalità attesa)
js/field.js         esplorazione e menu di pausa
js/maps.js          mappe, NPC, storia (capitoli I-VI)
js/intro.js         prologo illustrato, titolo, identità, PIN, nome, classe
js/story.js         regia: dialoghi con ritratto, narratore, voci, fumetti, bande, cartelli dei capitoli
js/treasure.js      tesoro, riscatto e premio
js/state.js         stato, statistiche, salvataggi, API Supabase
```

## Contenuti

- 11 identità, ognuna con il proprio nome leggendario "Gay" (accettarlo dà +10% a tutte le statistiche e il suffisso "Gay" alla classe; rifiutarlo... Lukhà se lo ricorda).
- 6 classi (Cavaliere, Dragone, Monaco, Mago Nero, Mago Bianco, Ladro), ognuna con abilità e una Suprema.
- Ogni amico ha il suo eroe fisso (`D.HEROES` in `js/data.js`): niente personalizzazione, niente glitch.
- 8 compagni segreti (ne compaiono 4 per partita, massimo 2 nel gruppo), reclutabili con dialoghi, quiz e mini-prove.
- Casertan esplorabile, taverna, Giardini della Flora (facoltativi, con il Krampus dell'anno scorso), la Grande Reggia con Scalone dei Leoni, Sala di Astrea, Cappella Palatina e Sala del Trono.
- Boss: ZTL-01, Krampus delle Proroghe, Leoni di Marmo, Golem delle Pratiche Perdute, Dissestus e Dissestus Omega (serve il Pass di Giuvann).
- Salvataggio su Supabase (Monumento, Van Vitell, fontana prima del trono, o dal menu), reset dalla schermata iniziale.

## Grafica Pixel Remaster

Il pacchetto grafico è stato integrato senza toccare storia, dialoghi, bilanciamento, collisioni, Supabase, PIN o logica dei premi. Canvas 256x224 e font bitmap restano invariati.

- `js/remaster.js` carica gli atlanti di `assets/rm/` prima dell'avvio e sostituisce tile, oggetti di scena, mostri, boss, sfondi di battaglia, finestre (cornice oro a 9 sezioni), cursore, luna, icone di stato, barre ATB ed effetti. Se un file non si carica, il gioco torna da solo alla vecchia grafica disegnata in codice.
- Gli eroi usano i corpi del pacchetto (4 abiti per classe, carnagione ricolorata in tempo reale) con teste nuove componibili: 7 acconciature, 9 colori, 5 carnagioni, barba, accessori.
- Nuova voce accessorio **Copricapo di classe** (predefinita): mostra lo sprite originale del pacchetto con l'elmo/cappello della classe. Cambiando capelli, colore o barba si passa da soli alla testa personalizzata.
- Compagni e NPC civili ridisegnati nello stile del pacchetto; gli NPC mantengono i colori e gli accessori di prima (elmo, cuoco, velo).
- Schermata titolo, scelta classe, personalizzazione, premio finale e controlli touch rifiniti con lo stesso stile.
- Gli atlanti sono generati da una pipeline Python esterna (non inclusa): per modificarli basta sostituire i PNG mantenendo le stesse coordinate di `world.json`/`chars.json`.

Limiti noti: la posa "in ginocchio" dei compagni è ricavata dalla posa accovacciata; alcune pose di attacco/magia hanno l'effetto già disegnato nello sprite; i corpi degli NPC derivano dai modelli di classe; alcuni oggetti di scena (ring, palco, cantiere, orologio, statuina) sono rielaborazioni dei vecchi.

## Grafica OpenRTP e personaggi Memoria

- **Tile delle mappe:** [OpenRTP Tiles](https://finalbossblues.itch.io/openrtp-tiles) di finalbossblues, licenza CC0. I chipset sono in `assets/rtp/` (`ext`, `int`, `dun`, `wld`); `extra.png` contiene facciate, finestre e tetti composti a partire da quei tile. `js/rtp.js` gestisce gli autotile in stile RPG Maker 2000 (bordi calcolati) e disegna ogni mappa una volta al caricamento; `js/rtp_defs.js` dice quale pezzo usa ogni tile del gioco. Asfalto, strisce blu, attraversamenti e alcuni oggetti moderni restano quelli del pacchetto Remaster.
- **Personaggi:** set "Memoria" di SeraphCircle (fogli in `assets/chars/`, pose di battaglia in `assets/chars/sv/`). `js/memoria.js` sceglie lo sprite per eroe, compagni e PNG e ricolora capelli, pelle e abito usando `assets/chars/groups.json`.
- **Effetti di battaglia:** "SC Pixel Animation - Essentials" di SeraphCircle (`assets/fx/`).
- **Licenza SeraphCircle:** uso consentito nei giochi, anche commerciali; vietato ridistribuire i file come pacchetto di asset a sé stante.
- **Personalizzazione:** con i nuovi sprite si sceglie aspetto (dove la classe ha più varianti), colore dei capelli (se non coperti da cappello o elmo), carnagione e colori dell'abito. Acconciatura, barba e accessori non esistono più, perché gli sprite sono disegnati interi.
- Se qualcosa non si carica, il gioco torna da solo alla grafica precedente.

## Schermo largo 480x270 (nitidezza)

- **Risoluzione:** il gioco disegna a 480x270 (16:9). Su un monitor 1080p l'ingrandimento è esattamente 4x, quindi i pixel sono perfetti.
- **Battaglia:** scena a 240x135 mostrata a 2x (eroi, mostri, sfondo ed effetti con la stessa densità di pixel), interfaccia a piena risoluzione. Gli sfondi sono pixel art composta con i tile OpenRTP (`js/wide.js`); i mostri sono rigenerati dagli originali in alta risoluzione alla misura della scena (`assets/bm/`).
- **Mappe:** città e bosco a 1x per la visione d'insieme, interni (mappe fino a 16 caselle di larghezza) a 2x.
- **Menu e schermate a finestre:** composti per 256x224 e centrati sullo schermo largo, con lo sfondo della Reggia o la mappa oscurata dietro (`legacy` nelle scene).
- **Telefono:** in orizzontale la scena si ridimensiona per stare tra la croce e i tasti, così nessun comando copre i personaggi (sui telefoni più stretti resta una lieve sovrapposizione semitrasparente); in verticale un avviso suggerisce di ruotare il telefono.

## Rifinitura (regole di Claude Code Game Studios e skill pxl)

- **Feel da JRPG:** il cursore di battaglia ricorda l'ultimo comando e l'ultima abilità di ogni eroe, anche tra una battaglia e l'altra. I danni escono ad arco dal bersaglio e i critici mostrano "Critico!". Le barre HP hanno una scia rossa che si svuota con un attimo di ritardo. Il bilancio di vittoria fa salire esperienza e Guil e, al passaggio di livello, mostra ogni statistica con il suo aumento. Dopo una sconfitta resta il "riprova" dall'inizio della battaglia.
- **Luce notturna:** Casertan e i Giardini della Flora sono di notte, con aloni caldi da lampioni, alberi di Natale, luminarie, bancarelle e finestre. È calcolata una volta per mappa (`FC.RTP.lightMap`).
- **Oggetti moderni disegnati con pxl:** lampione, abete con luci, bancarella, luminarie, cono, transenna, cassonetto, buca, insegna, asfalto, strisce blu, strisce pedonali e cordolo sono ridisegnati in pxl, con luce da in alto a sinistra, rampe con ombre fredde e luci calde e contorno selettivo. Il sorgente è `assets/px/caserta.px.js`; per ricompilarlo serve `node <pxl>/bin/pxl.js build caserta.px.js`, poi si copia `out/pxprops.png/.json` in `assets/px/`. Tutto supera il `pxl lint`, salvo pochi dettagli voluti.
- **Mostri puliti con il lint di pxl:** palette ridotta (18 colori per i nemici comuni, 28 per i boss) e pixel orfani a basso contrasto fusi nel colore vicino. Esempi: golem da 517 a 81 orfani, leoni da 442 a 28.
- **Fogli da battaglia ripuliti:** i campioni incompleti avevano scarabocchi rossi sopra le pose mancanti; ora sono rimossi e quelle pose ripiegano sull'attesa.

## Collaudo con le skill di sviluppo giochi

- **Playtest con input veri** (`web-game-playtest`): dal titolo al PIN, in città, nella prima battaglia fino alla vittoria e nel menu, su computer (1024x600) e telefono in verticale e in orizzontale (667, 844 e 932 px), solo con tasti e tocchi reali. Ha trovato: tasti persi durante la dissolvenza del titolo (ora la saltano), "Ricomincia da capo (cancella i dati)" fuori dalla finestra, tasto B sopra Auroria in orizzontale, manina del bersaglio troppo piccola. Tutto corretto.
- **Impatto dei colpi** (`game-feel`): scossa basata su un "trauma" che decade in tempo reale al posto del tremolio a scatti, breve fermo immagine (hit-stop) sui colpi forti con i tasti conservati per la ripresa, sagoma bianca e rinculo del bersaglio. Tre livelli: colpo normale, colpo pesante o finale, critico o colpo di grazia al boss.
- **Accessibilità:** in Opzioni ci sono "Scossa schermo" (No, Ridotta, Piena) e "Lampi" (Normali, Ridotti). L'inizio scontro non fa più 6 lampi in mezzo secondo ma due impulsi morbidi, entro il limite WCAG di 3 lampi al secondo.
- **Audio** (`audio-design`): bus dedicato per abbassare la musica sotto jingle e impatti forti senza toccare il volume scelto, piccole variazioni di intonazione e volume sui colpi ripetuti, un solo suono se due colpi arrivano nello stesso istante.
- **Salvataggi** (`save-systems`): ogni salvataggio porta versione e data; al caricamento viene migrato e validato (campi mancanti, mappe o compagni inesistenti, numeri impossibili). Un salvataggio di una versione più nuova non viene caricato né sovrascritto. Se la copia sul dispositivo è più recente di quella online (per esempio dopo un salvataggio offline), si riprende quella e la si rimanda al server. Schema e funzioni di Supabase sono invariati.
- **Numeri da RPG** (`rpg`): togliere e rimettere un equipaggiamento riporta le statistiche esattamente come prima. Cambiare equipaggiamento ora mantiene la proporzione di HP e MP, quindi non si può più curare togliendo e rimettendo la Ricevuta. La tabella dei colpi per abbattere i nemici rientra negli obiettivi, quindi il bilanciamento non è cambiato.

## Versione «professionale» (regia, illustrazioni, eroi fissi)

- **Eroi fissi:** la personalizzazione è stata tolta perché le ricolorazioni automatiche creavano glitch. Ogni amico ha un eroe scelto a mano tra i personaggi Memoria con tutte le pose di battaglia: Giuseppe (cavaliere col mantello rosso), Emanuele (lo stesso, capelli neri), Alessandro (condottiero), Andrii (lo stesso, biondo), Ivan (armatura con le corna), Mauroloner (mago), Giovanni (sacerdote in bianco), Pasquale (capelli rossi), Raff (capelli rosa), Matteo (sportivo), Raffaele (capelli lunghi). Le due varianti di capelli sono controllate fotogramma per fotogramma. Si cambiano in `D.HEROES`; i salvataggi vecchi passano da soli al nuovo eroe.
- **Dialoghi:** riquadro con ritratto (busto ricavato dallo sprite, quindi stesso stile), targhetta col nome, "voce" sonora diversa per personaggio, narratore in una fascia scura centrata, Lukhà con il suo ritratto della luna. Ritratti anche per Krampus, Dissestus e gli altri mostri che parlano.
- **Regia delle scene:** cartelli dei capitoli a tutto schermo, bande cinematografiche, fumetti di emozione (! ? ... nota, rabbia, cuore, goccia), PNG che entrano in scena, scosse e lampi sui momenti forti. Le scene principali sono riscritte con la stessa trama, gli stessi personaggi e le battute del Lore Bible, più battute dell'eroe, reazioni e ritmo.
- **Prologo illustrato:** sei quadri con dissolvenze (età d'oro della Reggia, il Cristallo, la buca della battuta sulle strade, l'ombra di Dissestus dietro la Reggia, i 42 milioni, la notte di Natale). A avanza, B salta.
- **Titolo:** illustrazione disegnata pixel per pixel della Reggia di notte sotto la neve, con il cantiere al posto della cupola mai costruita.
- **Battaglie:** fondali in prospettiva calcolata (città, varco ZTL con le strisce blu, bosco della Flora, saloni della Reggia, sala del trono) al posto dei pavimenti visti dall'alto.
- **Interni:** casa e taverna arredate con librerie, orologio a pendolo, tappeti, quadri, cibo sui tavoli, pianoforte.

## Grafica 16 bit in stile SNES

- **Mappe dipinte:** ogni mappa è un'unica immagine in stile Final Fantasy IV (terreno, edifici, arredi), generata con GPT Image partendo dal layout della mappa vera, così strade, porte e muri restano dove il gioco se li aspetta. Le mappe grandi (Casertan, Flora, Cannocchiale) sono fatte a pezzi sovrapposti e cucite senza giunture visibili.
- **Livelli:** restano sprite a parte solo gli oggetti che cambiano (albero di Piazza Dante spento/acceso, luminarie, transenna della ZTL, cristalli, stella, porte) e quelli dietro cui si passa (alberi, lampioni, statua, monumento), ordinati per profondità con i personaggi.
- **Collisioni:** quelle del motore (tile e oggetti) controllate casella per casella sopra i disegni. Corretto un vecchio errore per cui le collisioni degli oggetti finivano al doppio delle coordinate: alberi, tavoli e bancarelle ora bloccano davvero e spariscono i muri invisibili.
- **Personaggi:** gli eroi degli 11 amici sono disegnati dalle loro foto, con camminata in 4 direzioni e 12 pose di battaglia; nuovi anche compagni, PNG, mostri, boss, fondali di battaglia e titolo.
- La luce notturna è più leggera perché le mappe sono già dipinte di notte. Se un file non si carica, il gioco torna alla grafica di prima. Provenienza e procedimento: `assets/fc16/MANIFEST.md`, script in `tools/pixel/`.

## Premi

- Le 11 chiavi Steam sono nel database (tabella `finalcaserta`), distribuite a caso negli 11 forzieri. Non sono in questo repository; titolo e chiave arrivano solo a chi riscatta il forziere.
- Dopo l'animazione del forziere si apre da solo un riquadro con la copertina del gioco (`assets/games/`), il titolo, il codice, il pulsante **Attiva su Steam** (apre la pagina di attivazione di Steam con il codice già inserito) e **Copia**.

Buon Natale!
