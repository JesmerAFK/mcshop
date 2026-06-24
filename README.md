# 🏪 MC Shop — Minecraft Marketplace UI

A faithful web recreation of the **Minecraft Bedrock Edition Marketplace** interface, built with vanilla HTML, CSS, and JavaScript.

---

## 🎯 Project Goal

Recreate the look and feel of the Minecraft Bedrock Marketplace as a standalone web page, capturing:
- The **dark stone-textured background**
- The **pixelated Minecraft aesthetic** mixed with clean modern UI
- **Interactive card grid** with hover effects
- **Horizontally scrolling browse rows**
- **Category filtering tabs**
- **Search functionality**

---

## 📸 Reference

Based on the Minecraft Bedrock Marketplace UI:

| Element | Implementation |
|---|---|
| **Top Nav Bar** | Back button, "Marketplace" title, My Library, Minecoin counter, search bar |
| **Left Sidebar** | Icon-based vertical tab bar (Home, Trending, New, Favorites, Creator) |
| **Marketplace Pass Banner** | Dark banner with gold "MARKETPLACE PASS" branding |
| **Featured Section** | Large hero card (left) + 4 smaller cards grid (right) |
| **Category Tabs** | Worlds, Skin Packs, Add-Ons, New — white tab buttons |
| **Browse Rows** | Horizontally scrollable card rows ("Popular Worlds", "Top Add-Ons") |
| **Item Cards** | Image, badge overlay, title, creator, rating stars, Minecoin price |

---

## 🗂️ Project Structure

```
mcshop/
├── index.html          # Main HTML page
├── index.css           # All styles (design tokens, layout, components, responsive)
├── app.js              # Application logic (data, rendering, interactions)
├── README.md           # This file
└── assets/
    └── images/
        ├── stone_bg.png    # Tileable dark stone background texture
        ├── coin.png        # Minecoin icon
        ├── featured.png    # Featured hero card image
        ├── biomes.png      # Item thumbnail
        ├── actions.png     # Item thumbnail
        ├── adventure.png   # Item thumbnail
        ├── prizma.png      # Item thumbnail
        ├── skyblock.png    # Item thumbnail
        ├── medieval.png    # Item thumbnail
        └── dragons.png     # Item thumbnail
```

---

## 🎨 Design Analysis

### Background & Texture
- **Primary**: Dark `#1a1a1a` base
- **Stone texture overlay**: Tileable pixel-art stone brick at 15% opacity, `image-rendering: pixelated`
- **Panels/Cards**: Semi-transparent dark gray with subtle borders (`#4a4a4a`)

### Typography
- **Pixel font**: `VT323` (Google Fonts) for titles, banners, and section headers
- **UI font**: `Inter` for body text, card titles, and metadata

### Color Palette
- **Gold accent**: `#f5a623` (Minecoin color, hover borders, pass branding)
- **Green badge**: `#4caf50` (Add-On labels)
- **Red badge**: `#e74c3c` (New labels)
- **Blue badge**: `#42a5f5` (World labels)
- **Star rating**: `#ffd700`

### UI Patterns
- **Card hover**: Gold border glow + subtle lift (`translateY(-2px)`)
- **3px borders**: Thick panel borders matching Minecraft UI style
- **Gradient overlays**: On card images for text legibility
- **Sticky top nav**: Always visible with dark backdrop

---

## ✅ Current Features

- [x] Top navigation with search, library, and coin display
- [x] Sidebar with icon-based tabs
- [x] Marketplace Pass subscription banner
- [x] Featured hero card with overlay info
- [x] 4-card small grid beside featured
- [x] Category filter tabs (Worlds, Skins, Add-Ons, New)
- [x] Horizontally scrollable browse rows
- [x] Search filtering across all cards
- [x] Hover animations and micro-interactions
- [x] Responsive layout (desktop, tablet, mobile)
- [x] Placeholder images generated for all items

---

## 🚀 How to Run

Simply open `index.html` in any modern browser:

```bash
# Or use a local server
npx serve .
```

No build step required — pure vanilla HTML/CSS/JS.

---

## 🛠️ Future Enhancements

- [ ] Item detail modal on card click
- [ ] Cart / purchase flow
- [ ] Animated page transitions between categories
- [ ] Dynamic data loading (JSON API)
- [ ] Skin preview 3D viewer
- [ ] User accounts and wishlists
- [ ] Minecoin purchase simulation

---

## 📝 License

For personal/educational use. Minecraft is a trademark of Mojang Studios / Microsoft.
