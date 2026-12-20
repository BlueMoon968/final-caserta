# Grafica 16 bit: provenienza

Tutti i file di questa cartella (e i mostri in `assets/bm/`) sono **generati con GPT Image** (generatore di immagini di ChatGPT) a partire da guide di layout ricavate dal gioco stesso, poi portati a vera pixel art con gli script di `tools/pixel/`. Nessun asset di terzi, nessun marchio, nessun testo nelle immagini.

Stile: SNES, sul modello di Final Fantasy IV (1991). Pixel quadrati senza sfumature, contorno scuro di 1 pixel, palette limitata (32-64 colori per immagine), notte d'inverno per gli esterni.

| Cartella | Cosa | Misura nativa | Come è fatta |
|---|---|---|---|
| `maps/` | 10 mappe intere (terreno, edifici, arredi fissi) | 16 px per casella (es. Casertan 640x608) | guida = render della mappa attuale senza oggetti mobili; mappe grandi in pezzi sovrapposti, cuciti con taglio a errore minimo (`stitch.py`); `pixelize.py` |
| `props/` | 17 oggetti che cambiano stato o coprono i personaggi | stesse misure dei vecchi | foglio guida con i vecchi oggetti al loro posto, ridisegnato in un colpo, ritagliato con `cutprops.py` + `defringe.py` |
| `chars/hero*`, `luca_*` | eroi degli 11 amici (dalle loro foto) + Luca | mappa 3x4 da 32 px, battaglia 3x4 da 48 px | modello di silhouette 3x4, poi `native.py`: ritrova la griglia di pixel del disegno generato (passo e tagli sui bordi reali) e campiona un colore per pixel, senza ridimensionare; `hero05_f` ripulito anche con GPT Image a 10x e campionato con `gridclean.py` |
| `chars/comp_*`, `chars/npc_*` | compagni e PNG | come sopra | fogli a coppie 6x4, divisi a metà |
| `bg/` | fondali di battaglia (240x135), titolo, prologo (`dusk` tramonto, `dark` Dissestus sulla Reggia) ed epilogo (`epilogue`), tutti 480x270 | | guida = fondale attuale (per prologo ed epilogo: il titolo), stessa composizione; `pixelize.py` a 480x270, 64 colori |
| `mini/` | mostri piccoli per la mappa | 22 px (nemici), boss alla misura di prima | riduzione a filtro box dei mostri di battaglia, contorno scuro |
| `../bm/` | mostri e boss di battaglia | nemici circa 64 px, boss circa 90 px | ridisegnati da GPT Image alla risoluzione finale (64x64 o 92x92 pixel ingranditi, pochi colori, contorno), poi `native.py` sulla loro griglia |

Le foto degli amici sono servite solo come riferimento per volti e capigliature: non sono nel repository.

Per la pagina Steam o simili: contenuto generato con IA prima della pubblicazione (non generato durante il gioco).
