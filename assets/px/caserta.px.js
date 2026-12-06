// Final Caserta - oggetti moderni ridisegnati con pxl (luce da in alto a sinistra, rampe con ombre fredde e luci calde)
pal({ k: "#1a1426" })
shades("1234", "#3c4258")      // ghisa / ferro
shades("5678", "#3f8a4c")      // abete
shades("9abc", "#8a5a34")      // legno
shades("defg", "#e0602c")      // arancio cono
shades("hijm", "#c83a3a")      // rosso
shades("nopq", "#e6dcc0")      // bianco caldo
shades("rstu", "#ffcf58")      // luce calda
shades("vwxy", "#3b7f55")      // verde cassonetto
shades("ABCD", "#4b4b5a")      // asfalto
shades("EFGH", "#3d6fd8")      // blu strisce
shades("IJKL", "#9a9aa4")      // pietra del cordolo

// ---------- lampione casertano a due lanterne ----------
const lantern = (x) => [
  rect(x, 10, 5, 1, "1"), px(x + 2, 9, "2"),
  vline(x, 11, 5, "1"), vline(x + 4, 11, 5, "1"),
  rect(x + 1, 11, 3, 5, "s"), px(x + 1, 11, "u"), px(x + 1, 12, "t"),
  rect(x + 1, 16, 3, 1, "1"), px(x + 2, 17, "1"),
]
anim("lamp", { w: 14, h: 38, selout: "k", fps: 4 },
  rect(6, 6, 2, 29, "2"), vline(6, 6, 29, "3"),
  rect(6, 2, 2, 4, "2"), px(6, 1, "3"), px(7, 1, "2"), px(6, 2, "4"),
  hline(1, 8, 12, "2"), hline(1, 7, 2, "3"), hline(11, 7, 2, "2"), px(0, 7, "2"), px(13, 7, "1"),
  ...lantern(0), ...lantern(9),
  rect(5, 31, 4, 3, "2"), vline(5, 31, 3, "3"),
  rect(3, 34, 8, 4, "1"), hline(3, 34, 8, "2"), vline(3, 34, 4, "2"),
  frame(), frame(recolor({ s: "t" }, [0, 10, 14, 8]), recolor({ u: "s" }, [9, 10, 5, 8])))

// ---------- abete di Natale con luci ----------
anim("fir", { w: 22, h: 38, selout: "k", fps: 3 },
  poly([11, 4, 3, 14, 19, 14], "6"),
  poly([11, 9, 1, 23, 21, 23], "6"),
  poly([11, 15, 0, 33, 22, 33], "6"),
  // luce da sinistra: ramo illuminato a sinistra, ombra a destra
  light([0, 0, 9, 34], 1), shade([14, 0, 22, 34], 1),
  hline(5, 13, 13, "5"), hline(3, 22, 17, "5"), hline(1, 32, 21, "5"),
  // tronco e vaso
  rect(9, 33, 4, 2, "a"), vline(9, 33, 2, "b"),
  rect(6, 35, 10, 3, "i"), hline(6, 35, 10, "j"), vline(6, 35, 3, "j"),
  // stella
  px(11, 0, "u"), rect(10, 1, 3, 1, "t"), px(11, 2, "t"), px(9, 1, "s"), px(13, 1, "s"),
  // palline
  px(8, 11, "i"), px(14, 17, "F"), px(6, 20, "i"), px(16, 26, "i"), px(9, 28, "F"), px(4, 30, "t"),
  // lucine
  px(12, 8, "s"), px(10, 15, "s"), px(5, 18, "s"), px(15, 21, "s"), px(12, 24, "s"), px(7, 25, "s"), px(18, 29, "s"), px(13, 31, "s"),
  frame(), frame(recolor({ s: "r" }, [0, 0, 22, 20]), recolor({ r: "s" }, [0, 20, 22, 18])))

// ---------- bancarella del mercatino ----------
sprite("_bulb", "s")
anim("casetta", { w: 30, h: 30, selout: "k", fps: 3 },
  rect(0, 0, 30, 2, "a"), hline(0, 0, 30, "b"),
  (c) => { for (let x = 0; x < 30; x++) { const red = Math.floor(x / 3) % 2 === 0; c.vline(x, 2, 6, red ? "i" : "o"); if (x % 3 === 1) c.px(x, 8, red ? "i" : "o") } },
  shade([20, 2, 10, 7], 1),
  rect(3, 9, 24, 11, "9"), hline(3, 9, 24, "1"),
  rect(1, 9, 2, 19, "a"), vline(1, 9, 19, "b"), rect(27, 9, 2, 19, "a"), vline(28, 9, 19, "9"),
  rect(5, 16, 3, 4, "s"), px(5, 16, "t"), rect(9, 17, 4, 3, "o"), hline(9, 17, 4, "p"),
  circ(16, 18, 2, "i"), px(15, 17, "j"), rect(20, 16, 2, 4, "F"), rect(23, 17, 3, 3, "c"),
  rect(0, 20, 30, 8, "b"), hline(0, 20, 30, "c"), hline(0, 23, 30, "a"), hline(0, 26, 30, "a"),
  vline(0, 20, 8, "c"), shade([22, 20, 8, 8], 1),
  rect(0, 28, 30, 2, "9"),
  (c) => { for (let x = 2; x < 29; x += 4) c.px(x, 10, ["s", "F", "i"][(x / 4) % 3 | 0]) },
  frame(), frame(recolor({ s: "F", F: "i", i: "s" }, [0, 10, 30, 1])))

// ---------- cono, transenna, cassonetto, buca, insegna ----------
sprite("cone", { w: 14, h: 14, selout: "k" },
  poly([7, 0, 2, 11, 12, 11], "e"), light([0, 0, 6, 12], 1), shade([9, 0, 5, 12], 1),
  clip([0, 4, 14, 2], poly([7, 0, 2, 11, 12, 11], "o")), clip([0, 8, 14, 2], poly([7, 0, 2, 11, 12, 11], "o")),
  rect(1, 11, 12, 2, "d"), hline(1, 11, 12, "e"), px(7, 0, "f"))
sprite("barrier", { w: 14, h: 14, selout: "k" },
  rect(0, 3, 14, 4, "o"),
  (c) => { for (let x = -4; x < 14; x += 4) { c.line(x, 6, x + 3, 3, "i"); c.line(x + 1, 6, x + 4, 3, "i") } },
  hline(0, 3, 14, "p"), hline(0, 6, 14, "n"),
  rect(2, 7, 2, 6, "2"), vline(2, 7, 6, "3"), rect(10, 7, 2, 6, "2"), vline(10, 7, 6, "3"),
  hline(0, 13, 6, "1"), hline(8, 13, 6, "1"))
sprite("dumpster", { w: 30, h: 22, selout: "k" },
  poly([1, 4, 29, 4, 27, 19, 3, 19], "w"), light([0, 4, 10, 16], 1), shade([20, 4, 10, 16], 1),
  (c) => { for (let x = 6; x < 26; x += 5) c.vline(x, 6, 12, "v") },
  rect(0, 1, 30, 3, "v"), hline(0, 1, 30, "w"), rect(12, 2, 6, 1, "1"),
  rect(4, 19, 3, 3, "1"), rect(23, 19, 3, 3, "1"))
sprite("pothole", { w: 14, h: 10 },
  ellipse(7, 5, 6, 4, "B"), ellipse(7, 5, 5, 3, "A"), ellipse(7, 6, 3, 2, "k"),
  hline(2, 2, 3, "C"), px(1, 3, "C"), line(12, 3, 14, 1, "A"), line(0, 7, 2, 9, "A"))
sprite("sign", { w: 14, h: 18, selout: "k" },
  rect(1, 0, 2, 18, "a"), vline(1, 0, 18, "b"), hline(1, 2, 12, "a"),
  vline(5, 3, 2, "1"), vline(11, 3, 2, "1"),
  rect(4, 5, 9, 6, "b"), hline(4, 5, 9, "c"), vline(4, 5, 6, "c"), shade([10, 5, 3, 6], 1),
  hline(6, 7, 5, "9"), hline(6, 9, 4, "9"))
// ---------- luminarie (filo con lampadine) ----------
anim("luminarie", { w: 64, h: 12, fps: 3 },
  wire(0, 1, 63, 1, 6, "1", { hang: "_bulb", every: 5 }),
  rect(0, 0, 2, 3, "2"), rect(62, 0, 2, 3, "2"),
  frame(), frame(recolor({ s: "r" })))

// ---------- tile della città moderna (16x16, senza contorno) ----------
sprite("_grit1", "CC")
sprite("_grit2", "A\nA")
sprite("_grit3", "AA")
const asph = () => [rect(0, 0, 16, 16, "B"), scatter("_grit*", 1, 1, 14, 14, 6, { rflip: "xy", seed: 4 })]
sprite("asphalt", { w: 16, h: 16 }, ...asph())
sprite("park", { w: 16, h: 16 }, ...asph(), rect(0, 0, 2, 16, "F"), vline(0, 0, 16, "G"))
sprite("parkT", { w: 16, h: 16 }, ...asph(), rect(0, 0, 16, 2, "F"), hline(0, 0, 16, "G"))
sprite("cross", { w: 16, h: 16 }, ...asph(), rect(1, 0, 3, 16, "o"), rect(9, 0, 3, 16, "o"), vline(1, 0, 16, "p"), vline(9, 0, 16, "p"))
sprite("curb", { w: 16, h: 16 },
  rect(0, 0, 16, 16, "K"), hline(0, 0, 16, "L"), hline(0, 15, 16, "I"),
  vline(7, 1, 14, "J"), vline(15, 1, 14, "J"), px(0, 1, "L"), px(8, 1, "L"))

sheet("pxprops", ["lamp", "fir", "casetta", "luminarie", "cone", "barrier", "dumpster", "pothole", "sign", "asphalt", "park", "parkT", "cross", "curb"], { pad: 1 })
