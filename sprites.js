/**
 * sprites.js — Pixel-art-inspired procedural offscreen sprite & tile generator
 * for G0441: Castle Curse.
 */
(function (global) {
  "use strict";

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  }

  /**
   * Draws a 16x16 pixel matrix scaled by 2 (32x32) using a char->color map.
   */
  function drawPixelGrid(rows, palette, scale = 2) {
    const h = rows.length;
    const w = rows[0].length;
    const { canvas, ctx } = makeCanvas(w * scale, h * scale);
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return canvas;
  }

  const Sprites = {
    cache: {},

    init() {
      if (this.cache.ready) return;
      this.buildTiles();
      this.buildPlayer();
      this.buildObjects();
      this.buildBlocker();
      this.buildDecorations();
      this.cache.ready = true;
    },

    buildTiles() {
      // Level 1: Warm Slate & Royal Violet Stone
      this.cache.l1FloorA = this.makeFloorTile("#231c38", "#2b2345", "#191329", "#372c56");
      this.cache.l1FloorB = this.makeFloorTile("#251e3b", "#2f264b", "#1a142b", "#3c305e");
      this.cache.l1Carpet = this.makeCarpetTile("#4e173a", "#6e2150", "#d9a441");
      this.cache.l1Wall = this.makeWallTile("#473b66", "#31274a", "#1e1730", "#61518a");
      this.cache.l1Pillar = this.makePillarTile("#5b4d82", "#3a2f59", "#d9a441");

      // Level 2: Deep Obsidian & Arcane Teal-Indigo Crypt
      this.cache.l2FloorA = this.makeFloorTile("#141a2b", "#1b243b", "#0d111d", "#24314f");
      this.cache.l2FloorB = this.makeFloorTile("#161d30", "#1f2944", "#0e1320", "#29395c");
      this.cache.l2Carpet = this.makeCarpetTile("#18344c", "#224a6b", "#7c3aed");
      this.cache.l2Wall = this.makeWallTile("#2a314d", "#1c2136", "#101321", "#3e4870");
      this.cache.l2Pillar = this.makePillarTile("#333d61", "#202740", "#38bdf8");
    },

    makeFloorTile(base, light, mortar, speck) {
      const { canvas, ctx } = makeCanvas(32, 32);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 32, 32);
      // Stone slab grid
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 15, 32, 2);
      ctx.fillRect(15, 0, 2, 16);
      ctx.fillRect(7, 16, 2, 16);
      ctx.fillRect(23, 16, 2, 16);
      // Subtle top highlights
      ctx.fillStyle = light;
      ctx.fillRect(2, 2, 11, 2);
      ctx.fillRect(18, 2, 12, 2);
      ctx.fillRect(10, 18, 11, 2);
      // Specks
      ctx.fillStyle = speck;
      ctx.fillRect(5, 8, 2, 2);
      ctx.fillRect(24, 24, 2, 2);
      return canvas;
    },

    makeCarpetTile(base, inner, trim) {
      const { canvas, ctx } = makeCanvas(32, 32);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = trim;
      ctx.fillRect(0, 0, 2, 32);
      ctx.fillRect(30, 0, 2, 32);
      ctx.fillStyle = inner;
      ctx.fillRect(6, 4, 20, 24);
      ctx.fillStyle = trim;
      ctx.fillRect(14, 14, 4, 4);
      return canvas;
    },

    makeWallTile(top, front, mortar, highlight) {
      const { canvas, ctx } = makeCanvas(32, 32);
      // Top ledge
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, 32, 14);
      ctx.fillStyle = highlight;
      ctx.fillRect(0, 0, 32, 3);
      // Brick front face
      ctx.fillStyle = front;
      ctx.fillRect(0, 14, 32, 18);
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 13, 32, 2);
      ctx.fillRect(0, 22, 32, 2);
      ctx.fillRect(15, 14, 2, 9);
      ctx.fillRect(7, 23, 2, 9);
      ctx.fillRect(23, 23, 2, 9);
      ctx.fillStyle = highlight;
      ctx.fillRect(2, 16, 10, 2);
      ctx.fillRect(18, 16, 10, 2);
      return canvas;
    },

    makePillarTile(body, dark, accent) {
      const { canvas, ctx } = makeCanvas(32, 32);
      ctx.fillStyle = "#0e0a1a";
      ctx.fillRect(2, 2, 28, 28);
      // Pedestal base
      ctx.fillStyle = dark;
      ctx.fillRect(4, 4, 24, 24);
      ctx.fillStyle = body;
      ctx.fillRect(6, 2, 20, 24);
      // Fluting & gold/arcane band
      ctx.fillStyle = accent;
      ctx.fillRect(6, 8, 20, 3);
      ctx.fillRect(12, 14, 8, 6);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(8, 3, 4, 20);
      return canvas;
    },

    buildPlayer() {
      // Bright high-contrast Fantasy Curse-Breaker Hero (16x16 -> 32x32)
      const pal = {
        k: "#100c1c", // dark outline
        g: "#fbbf24", // gold trim / crown
        y: "#fef08a", // bright gold highlight
        c: "#38bdf8", // arcane cyan glow
        b: "#2563eb", // royal cobalt armor/cloak
        d: "#1e3a8a", // deep cloak shadow
        s: "#fde68a", // face skin / visor light
        w: "#f8fafc", // ivory sash
        p: "#475569"  // boots
      };

      const down0 = [
        "......gggg......",
        "....ggyyyygg....",
        "...kbbbbbbbbk...",
        "...kbssssssbk...",
        "...kbskssksbk...",
        "...kggwccwggk...",
        "..kdbbbbbbbbdk..",
        "..kdwbggggbwdk..",
        "..kdwbbccbbwdk..",
        "..kdbbbbbbbbdk..",
        "...kddddddddk...",
        "...kbbk..kbbk...",
        "...kbbk..kbbk...",
        "...kppk..kppk...",
        "...kkkk..kkkk...",
        "................"
      ];

      const down1 = [
        "......gggg......",
        "....ggyyyygg....",
        "...kbbbbbbbbk...",
        "...kbssssssbk...",
        "...kbskssksbk...",
        "...kggwccwggk...",
        "..kdbbbbbbbbdk..",
        "..kdwbggggbwdk..",
        "..kdwbbccbbwdk..",
        "..kdbbbbbbbbdk..",
        "...kddddddddk...",
        "...kbbk..kbbk...",
        "..kppk....kbbk..",
        "..kkkk....kppk..",
        "..........kkkk..",
        "................"
      ];

      const up0 = [
        "......gggg......",
        "....ggyyyygg....",
        "...kddddddddk...",
        "...kdbbbbbbbdk..",
        "...kdbbbbbbbdk..",
        "...kggbbbbggk...",
        "..kdbbbbbbbbdk..",
        "..kdbbbggbbbdk..",
        "..kdbbbccbbbdk..",
        "..kddddddddddk..",
        "...kddddddddk...",
        "...kbbk..kbbk...",
        "...kbbk..kbbk...",
        "...kppk..kppk...",
        "...kkkk..kkkk...",
        "................"
      ];

      const up1 = [
        "......gggg......",
        "....ggyyyygg....",
        "...kddddddddk...",
        "...kdbbbbbbbdk..",
        "...kdbbbbbbbdk..",
        "...kggbbbbggk...",
        "..kdbbbbbbbbdk..",
        "..kdbbbggbbbdk..",
        "..kdbbbccbbbdk..",
        "..kddddddddddk..",
        "...kddddddddk...",
        "...kbbk..kbbk...",
        "..kppk....kbbk..",
        "..kkkk....kppk..",
        "..........kkkk..",
        "................"
      ];

      const right0 = [
        ".....gggg.......",
        "....ggyyyyg.....",
        "...kbbbbbbbk....",
        "...kbbbssssk....",
        "...kbbbskssk....",
        "...kggwccwgk....",
        "...kdbbbbbbwk...",
        "...kdwbggggck...",
        "...kdwbbbbbwk...",
        "...kddddddddk...",
        "....kddddddk....",
        "....kbbkkbbk....",
        "....kbbkkbbk....",
        "....kppkkppk....",
        "....kkkkkkkk....",
        "................"
      ];

      const right1 = [
        ".....gggg.......",
        "....ggyyyyg.....",
        "...kbbbbbbbk....",
        "...kbbbssssk....",
        "...kbbbskssk....",
        "...kggwccwgk....",
        "...kdbbbbbbwk...",
        "...kdwbggggck...",
        "...kdwbbbbbwk...",
        "...kddddddddk...",
        "....kddddddk....",
        "...kbbk..kbbk...",
        "..kppk....kbbk..",
        "..kkkk....kppk..",
        "..........kkkk..",
        "................"
      ];

      this.cache.player = {
        down: [drawPixelGrid(down0, pal), drawPixelGrid(down1, pal)],
        up: [drawPixelGrid(up0, pal), drawPixelGrid(up1, pal)],
        right: [drawPixelGrid(right0, pal), drawPixelGrid(right1, pal)],
        left: [
          this.flipHorizontal(drawPixelGrid(right0, pal)),
          this.flipHorizontal(drawPixelGrid(right1, pal))
        ]
      };
    },

    flipHorizontal(sourceCanvas) {
      const { canvas, ctx } = makeCanvas(sourceCanvas.width, sourceCanvas.height);
      ctx.translate(sourceCanvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sourceCanvas, 0, 0);
      return canvas;
    },

    buildObjects() {
      // 1. Ancient Crystal
      const crystalOff = {
        k: "#100c1c", s: "#475569", l: "#64748b",
        a: "#6d28d9", b: "#9333ea", c: "#c084fc"
      };
      const crystalOn = {
        k: "#100c1c", s: "#475569", l: "#94a3b8",
        a: "#0284c7", b: "#38bdf8", c: "#e0f2fe"
      };
      const crystalGrid = [
        ".......kk.......",
        "......kcck......",
        ".....kcbbck.....",
        "....kcbabbbk....",
        "....kcbabbbk....",
        "....kcaaaabk....",
        ".....kcaaak.....",
        "......kaak......",
        ".....kllllk.....",
        "....klsssslk....",
        "....kssssssk....",
        "....kssssssk....",
        "...kllssssllk...",
        "...kkkkkkkkkk...",
        "................",
        "................"
      ];

      // 2. Cursed Rune (stone monolith with glowing glyph)
      const runeOff = {
        k: "#100c1c", s: "#334155", l: "#475569",
        r: "#dc2626", g: "#f87171"
      };
      const runeOn = {
        k: "#100c1c", s: "#334155", l: "#64748b",
        r: "#f59e0b", g: "#fef08a"
      };
      const runeGrid = [
        "....kkkkkkkk....",
        "...kllllllllk...",
        "..klsssssssslk..",
        "..kssrrggrrssk..",
        "..kssrssssrssk..",
        "..ksssggrgsssk..",
        "..kssrssssrssk..",
        "..kssrrggrrssk..",
        "..kssssssssssk..",
        "..kssrrrrrrssk..",
        "..kssssssssssk..",
        "..kllllllllllk..",
        ".kllssssssssllk.",
        ".kkkkkkkkkkkkkk.",
        "................",
        "................"
      ];

      // 3. Mystic Orb (floating sphere on arcane cradle)
      const orbOff = {
        k: "#100c1c", z: "#78350f", b: "#b45309",
        o: "#312e81", m: "#6366f1", h: "#a5b4fc"
      };
      const orbOn = {
        k: "#100c1c", z: "#b45309", b: "#fbbf24",
        o: "#0369a1", m: "#22d3ee", h: "#ecfeff"
      };
      const orbGrid = [
        ".....kkkkkk.....",
        "...kkmmmmmmkk...",
        "..kmmhhhhmmmmk..",
        "..kmhhmmmmmmmk..",
        "..kmmmmmmmmmmk..",
        "..kmmoooooommk..",
        "...kkmooooomkk..",
        ".....kkkkkk.....",
        "....kbbbbbbk....",
        "...kbzzzzzzbk...",
        "....kzzzzzzk....",
        ".....kbbbbk.....",
        "...kkzzzzzzkk...",
        "...kkkkkkkkkk...",
        "................",
        "................"
      ];

      // 4. Sacred Relic (winged golden chalice/crown on altar)
      const relicOff = {
        k: "#100c1c", a: "#581c87", b: "#7e22ce",
        g: "#78716c", y: "#a8a29e", s: "#334155"
      };
      const relicOn = {
        k: "#100c1c", a: "#b45309", b: "#fbbf24",
        g: "#f59e0b", y: "#fef08a", s: "#475569"
      };
      const relicGrid = [
        "..kk........kk..",
        ".kggk.kkkk.kggk.",
        ".kgygkyyyykgygk.",
        "..kggkybbykggk..",
        "...kkkybbykkk...",
        ".....kgyygk.....",
        "......kggk......",
        ".....kggggk.....",
        "....kaaaaaak....",
        "...kssssssssk...",
        "...kssbbbbssk...",
        "...kssssssssk...",
        "..kssssssssssk..",
        "..kkkkkkkkkkkk..",
        "................",
        "................"
      ];

      this.cache.objects = {
        crystal: { off: drawPixelGrid(crystalGrid, crystalOff), on: drawPixelGrid(crystalGrid, crystalOn) },
        rune: { off: drawPixelGrid(runeGrid, runeOff), on: drawPixelGrid(runeGrid, runeOn) },
        orb: { off: drawPixelGrid(orbGrid, orbOff), on: drawPixelGrid(orbGrid, orbOn) },
        relic: { off: drawPixelGrid(relicGrid, relicOff), on: drawPixelGrid(relicGrid, relicOn) }
      };
    },

    buildBlocker() {
      const pal = {
        k: "#090412",
        p: "#7e22ce",
        v: "#a855f7",
        r: "#ef4444",
        y: "#fca5a5",
        d: "#3b0764"
      };
      const grid = [
        ".......kk.......",
        ".....kkrrkk.....",
        "....kprvvrrk....",
        "..kkppvvvvppkk..",
        ".kppddddddddppk.",
        ".krddyyyyyyddrk.",
        "kkpdykkyykydpkk.",
        "krpdykkyykydprk.",
        "kkpddddddddddpkk",
        ".krddppppppddrk.",
        ".kppddddddddppk.",
        "..kkppvvvvppkk..",
        "....kprvvrrk....",
        ".....kkrrkk.....",
        ".......kk.......",
        "................"
      ];
      this.cache.blocker = drawPixelGrid(grid, pal);
    },

    buildDecorations() {
      // Bookshelf / Tapestry / Brazier / Banner
      const shelfPal = {
        k: "#100c1c", w: "#5c3a21", d: "#3e2715",
        r: "#b91c1c", b: "#2563eb", g: "#d97706", p: "#7c3aed"
      };
      const shelfGrid = [
        "kkkkkkkkkkkkkkkk",
        "kwwwwwwwwwwwwwwk",
        "kwrrbbggppwrrbbk",
        "kwrrbbggppwrrbbk",
        "kddddddddddddddk",
        "kwggpprrbbwggppk",
        "kwggpprrbbwggppk",
        "kddddddddddddddk",
        "kwbbggrrppwbbggk",
        "kwbbggrrppwbbggk",
        "kwwwwwwwwwwwwwwk",
        "kddkddddddddkddk",
        "kddkddddddddkddk",
        "kkkkkkkkkkkkkkkk",
        "................",
        "................"
      ];
      this.cache.bookshelf = drawPixelGrid(shelfGrid, shelfPal);

      const bannerPal = {
        k: "#100c1c", g: "#f59e0b", r: "#7f1d1d", m: "#b91c1c", v: "#5b21b6"
      };
      const bannerGrid = [
        "..kkkkkkkkkkkk..",
        ".kggggggggggggk.",
        "...kmmmmmmmmk...",
        "...kmrrrrrrmk...",
        "...kmrrggrrmk...",
        "...kmrgvygrmk...",
        "...kmrrggrrmk...",
        "...kmrrrrrrmk...",
        "...kmmmmmmmmk...",
        "....kmmmmmmk....",
        ".....kmmmmk.....",
        "......kmmk......",
        ".......kk.......",
        "................",
        "................",
        "................"
      ];
      this.cache.banner = drawPixelGrid(bannerGrid, bannerPal);
    }
  };

  global.CastleSprites = Sprites;
})(window);
