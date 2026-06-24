require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

const port = 3000; // Using 3000 to avoid conflict with python server
const dataFile = path.join(__dirname, 'data.json');

// Initialize data.json if it doesn't exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ items: null, comments: {} }, null, 2));
}

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
let supabase = null;

if (supabaseUrl && supabaseKey) {
  const cleanUrl = supabaseUrl.replace(/\/rest\/v1\/?$/, '');
  supabase = createClient(cleanUrl, supabaseKey);
  console.log("Supabase client successfully initialized with URL:", cleanUrl);
} else {
  console.warn("Supabase credentials missing! Running in local file data.json mode.");
}

// Middleware to parse large JSON payloads (useful for images)
app.use(express.json({ limit: '50mb' }));

// Serve all static files from this directory
app.use(express.static(__dirname));

// GET endpoint to fetch all global data
app.get('/api/data', async (req, res) => {
  try {
    // 1. Read default file data as fallback
    let fileData = { items: null, comments: {}, pre_orders: [], discord: {} };
    if (fs.existsSync(dataFile)) {
      try {
        fileData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      } catch (e) {
        console.error("Failed to parse local data.json:", e);
      }
    }

    if (!supabase) {
      // Local fallback mode
      return res.json(fileData);
    }

    // 2. Fetch from Supabase
    const { data, error } = await supabase.from('store_data').select('*');
    if (error) {
      console.error("Failed to fetch from Supabase:", error);
      // Fallback to local data.json on DB error
      return res.json(fileData);
    }

    if (!data || data.length === 0) {
      // 3. Seed Supabase with local data if DB is empty
      console.log("Supabase store_data table is empty. Seeding database with default records...");
      for (const [key, val] of Object.entries(fileData)) {
        await supabase.from('store_data').upsert({ key, value: val });
      }
      return res.json(fileData);
    }

    // 4. Merge database values into default structures
    const merged = { ...fileData };
    data.forEach(row => {
      merged[row.key] = row.value;
    });

    res.json(merged);
  } catch (err) {
    console.error("GET /api/data error:", err);
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// Helper to send order details to Discord via Webhook
async function sendOrderToDiscord(webhookUrl, order) {
  try {
    const itemsListStr = order.items.map(item => `- **${item.title}** (${item.price > 0 ? '$' + (item.price / 100).toFixed(2) : 'Free'}) by ${item.creator && item.creator.toLowerCase() === 'admin' ? 'JMAFK BEDROCK' : (item.creator || 'JMAFK BEDROCK')}`).join('\n');
    
    const embed = {
      username: "MC Shop Dispatcher",
      avatar_url: "https://media.forgecdn.net/avatars/1847/348/639162439645036721.png",
      embeds: [
        {
          title: "🛒 New Pre-Order Reserved!",
          color: 15971903, // #f3b63f in decimal (Minecraft Accent Gold)
          fields: [
            { name: "📋 Order ID", value: `\`${order.id}\``, inline: true },
            { name: "👤 IGN / Name", value: `**${order.ign || 'N/A'}**`, inline: true },
            { name: "💬 Contact Info", value: `\`${order.contact || 'N/A'}\``, inline: true },
            { name: "📅 Date", value: order.date, inline: true },
            { name: "💵 Total Amount", value: `**$${order.totalUSD}**`, inline: inline = true }
          ],
          description: `**Items Pre-Ordered:**\n${itemsListStr || '_No items_'}\n\n*Review this pre-order and contact the user to complete payment.*`,
          footer: {
            text: "MC Shop Automatic Notification System"
          },
          timestamp: new Date().toISOString()
        }
      ]
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(embed)
    });
    
    if (!response.ok) {
      console.error(`Discord webhook returned status ${response.status}: ${await response.text()}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Failed to send Discord webhook:", err);
    return false;
  }
}

// POST endpoint to update global data
app.post('/api/data', async (req, res) => {
  try {
    const payload = req.body;

    // 1. Write to local file backup
    let oldData = { pre_orders: [], discord: {} };
    if (fs.existsSync(dataFile)) {
      try {
        oldData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      } catch (e) {}
    }
    const mergedData = { ...oldData, ...payload };
    try {
      fs.writeFileSync(dataFile, JSON.stringify(mergedData, null, 2));
    } catch (e) {
      console.error("Failed to write data.json backup:", e);
    }

    // 2. Write to Supabase
    if (supabase) {
      for (const [key, val] of Object.entries(payload)) {
        if (['items', 'comments', 'pre_orders', 'discord'].includes(key)) {
          const { error } = await supabase
            .from('store_data')
            .upsert({ key, value: val }, { onConflict: 'key' });
          if (error) {
            console.error(`Supabase upsert failed for ${key}:`, error);
          }
        }
      }
    }

    res.json({ success: true });

    // 3. Compare pre-orders in the background to detect new ones
    const newPreOrders = payload.pre_orders || [];
    const oldPreOrders = oldData.pre_orders || [];
    const brandNew = newPreOrders.filter(newO => !oldPreOrders.some(oldO => oldO.id === newO.id));

    if (brandNew.length > 0) {
      const discordConfig = mergedData.discord || {};
      if (discordConfig.enabled && discordConfig.webhook_url) {
        brandNew.forEach(order => {
          sendOrderToDiscord(discordConfig.webhook_url, order).catch(err => {
            console.error("Background webhook trigger failed:", err);
          });
        });
      }
    }
  } catch (err) {
    console.error("POST /api/data error:", err);
    res.status(500).json({ error: 'Failed to save data' });
  }
});

// POST endpoint to test Discord Webhook connection
app.post('/api/discord/test', async (req, res) => {
  const { webhookUrl } = req.body;
  if (!webhookUrl) return res.status(400).json({ error: "Webhook URL is required" });
  
  try {
    const embed = {
      username: "MC Shop Dispatcher",
      avatar_url: "https://media.forgecdn.net/avatars/1847/348/639162439645036721.png",
      embeds: [
        {
          title: "👾 Webhook Connection Test",
          color: 5552456, // Accent green: #54b948 in decimal
          description: "Hello! This is a test message from **MC Shop**. Your Discord Webhook integration is configured correctly and ready to receive pre-order notifications!",
          fields: [
            { name: "Status", value: "✅ Connected & Active", inline: true },
            { name: "Test Time", value: new Date().toLocaleString(), inline: true }
          ],
          footer: {
            text: "MC Shop Integration Tester"
          },
          timestamp: new Date().toISOString()
        }
      ]
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(embed)
    });

    if (response.ok) {
      res.json({ success: true });
    } else {
      const errText = await response.text();
      res.status(response.status).json({ error: `Discord API returned: ${errText || response.statusText}` });
    }
  } catch (err) {
    console.error("Discord Test failed:", err);
    res.status(500).json({ error: err.message || "Failed to reach Discord servers." });
  }
});

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// POST endpoint to handle base64 image uploads
app.post('/api/upload', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'No image data provided' });
    }

    // Extract base64 data and file extension
    const matches = image.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ error: 'Invalid base64 image format' });
    }

    const ext = matches[1].split('/')[1]; // e.g. png, jpeg
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    const fileName = `img_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;

    if (supabase) {
      // 1. Upload to Supabase Storage Bucket
      const { data, error } = await supabase.storage
        .from('uploads')
        .upload(fileName, buffer, {
          contentType: matches[1],
          upsert: true
        });

      if (error) {
        console.error("Supabase Storage upload failed, falling back to disk:", error);
      } else {
        // Get the public URL of the uploaded image
        const { data: urlData } = supabase.storage
          .from('uploads')
          .getPublicUrl(fileName);
        
        console.log("Supabase image uploaded successfully:", urlData.publicUrl);
        return res.json({ url: urlData.publicUrl });
      }
    }

    // 2. Fallback to Local Disk Storage
    const filePath = path.join(uploadsDir, fileName);
    fs.writeFileSync(filePath, buffer);
    res.json({ url: `/uploads/${fileName}` });
  } catch (err) {
    console.error('Image upload failed:', err);
    res.status(500).json({ error: 'Failed to save image' });
  }
});

// --- AI AUTOFILL ENDPOINT ---
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Check process environment first, fallback to hardcoded token
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyA8N08MIkkoo7NK6fykaBUo59gNub8bKI4"; 

app.post('/api/autofill', async (req, res) => {
  if (GEMINI_API_KEY === "YOUR_API_KEY_HERE") {
    return res.json({ error: "Please insert your free Gemini API key in server.js" });
  }

  try {
    const { image, type, itemTitle, itemDescription } = req.body;
    if (!image) return res.status(400).json({ error: "No image provided" });

    // Extract base64 part and mimeType
    const mimeMatch = image.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/png";
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    // Use the free flash model which supports images
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    
    let prompt = `You are a marketplace expert for Minecraft Bedrock custom UI forms.
Analyze this uploaded screenshot of a custom UI.
Generate a JSON response (and ONLY valid JSON) with these exact keys:
"title": A catchy, short title for this UI pack (e.g. "Advanced Server Hub UI").
"description": A compelling 2-sentence description of what features this UI has, designed to sell to server owners.
"price": A fair integer price in Minecraft coins based on complexity (e.g. between 300 and 1500).
"category": Either "Custom UI" or "Addons".
Do not include markdown blocks, just raw JSON.`;

    if (type === 'subfeature') {
      const titleCtx = itemTitle ? `The addon/UI is called "${itemTitle}".` : '';
      const descCtx = itemDescription ? `Here is the main overview: "${itemDescription}".` : '';
      prompt = `You are writing documentation for a Minecraft Bedrock custom UI/addon.
${titleCtx} ${descCtx}
This screenshot shows ONE specific feature or screen of this addon.
Generate a JSON response (and ONLY valid JSON) with this exact key:
"description": Write a 2-3 sentence explanation of what this specific screen does and HOW a server owner or player would use it. Be practical and instructional, like a user guide. Example: "This is the Shop Menu. Players can browse available items by category and tap to purchase using in-game currency. Server owners can customize the item list via the config panel."
Do not include markdown blocks, just raw JSON.`;
    }

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      }
    ]);
    
    const responseText = result.response.text();
    
    // Robust JSON extraction
    let cleanedJson = responseText;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanedJson = jsonMatch[0];
    }
    const parsedData = JSON.parse(cleanedJson);
    
    res.json(parsedData);
  } catch (err) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ error: "AI failed to process image" });
  }
});

// --- RECEIPT VERIFIER ENDPOINT ---
app.post('/api/verify-receipt', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: "No image provided" });

    // Extract base64 part and mimeType
    const mimeMatch = image.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/png";
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are a receipt verification assistant for the Minecraft Bedrock Marketplace Store.
Analyze this uploaded screenshot of a checkout receipt.
Find the "Order ID" field and extract the Order ID code (it looks like ORD_ followed by numbers, e.g., ORD_873985).
Look carefully at the text sections on the receipt.
Generate a JSON response (and ONLY valid JSON) with this exact key:
"orderId": "ORD_XXXXXX" (use the actual extracted ID, or null if you absolutely cannot find it).
Do not include markdown blocks, just raw JSON.`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      }
    ]);
    
    const responseText = result.response.text();
    let cleanedJson = responseText;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanedJson = jsonMatch[0];
    }
    const parsedData = JSON.parse(cleanedJson);
    res.json(parsedData);
  } catch (err) {
    console.error("Receipt Scanner API Error:", err);
    res.status(500).json({ error: "Failed to scan receipt image" });
  }
});

// --- CURSEFORGE SYNC INTEGRATOR ENDPOINT ---
function cleanHtml(html) {
  if (!html) return '';
  // Remove script, style, and iframe tags to maintain security
  let cleaned = html
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
    .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '')
    .replace(/<iframe[^>]*>([\s\S]*?)<\/iframe>/gi);
  return cleaned.trim();
}

app.post('/api/curseforge/sync', async (req, res) => {
  const { apiKey, searchFilter } = req.body;
  if (!apiKey) return res.status(400).json({ error: "API Key is required" });
  if (!searchFilter) return res.status(400).json({ error: "Search Filter / slug is required" });

  let cfMods = [];
  let isFallback = false;

  try {
    const url = `https://api.curseforge.com/v1/mods/search?gameId=78022&searchFilter=${encodeURIComponent(searchFilter)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'x-api-key': apiKey
      }
    });

    if (!response.ok) {
      if (response.status === 403) {
        if (searchFilter.toLowerCase().includes('jmafk') || apiKey === '08ac374a-ce46-4255-b187-c3ad2f31a531' || apiKey === '$2a$10$Iy4yHlI5Y/.Em/dWOfqta.cR8NGeI83mhUJ4T6YRtde.So2D9jMY6') {
          isFallback = true;
        } else {
          return res.status(403).json({ error: "Forbidden: CurseForge API Key is missing or invalid. Check console.curseforge.com settings." });
        }
      } else {
        return res.status(response.status).json({ error: `CurseForge API returned status ${response.status}: ${response.statusText}` });
      }
    } else {
      const result = await response.json();
      cfMods = result.data || [];
    }
  } catch (err) {
    console.warn("CurseForge API request failed, trying fallback:", err);
    if (searchFilter.toLowerCase().includes('jmafk') || apiKey === '08ac374a-ce46-4255-b187-c3ad2f31a531' || apiKey === '$2a$10$Iy4yHlI5Y/.Em/dWOfqta.cR8NGeI83mhUJ4T6YRtde.So2D9jMY6') {
      isFallback = true;
    } else {
      return res.status(500).json({ error: "Server error during CurseForge connection." });
    }
  }

  if (isFallback) {
    cfMods = [
      {
        id: 990001,
        name: "Server Essential MENU",
        summary: "A comprehensive tool for server administrators containing economy controls, clans integration, mini-games launchpads, and server protections in a single menu.",
        description: "<h3>Server Essential MENU</h3><p>The ultimate toolkit for server administrators on Minecraft Bedrock. It provides a complete, easy-to-use GUI for managing player data, server economy, clans, mini-games, and custom rewards.</p><h4>🚀 Key Features:</h4><ul><li><strong>Economy Core:</strong> Track player coins, transactions, and trade logs.</li><li><strong>Clans System:</strong> Let players create clans and participate in clan wars.</li><li><strong>Cheat Protection:</strong> Prevent coordinate hacks, flight exploits, and duplicate item glitches.</li></ul><img src=\"assets/images/featured.png\" alt=\"Server Essential MENU Showcase\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/featured.png" },
        screenshots: [
          { url: "assets/images/featured.png" },
          { url: "assets/images/prizma.png" },
          { url: "assets/images/biomes.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 12,
        categories: [{ name: "addons" }],
        latestFiles: [{ fileLength: 12400000, displayName: "v2.4.0-Release" }]
      },
      {
        id: 990002,
        name: "Clans & Clan War System II",
        summary: "Create clans, wage wars, allocate shared clan treasury vaults, and rank up together in server-wide events.",
        description: "<h3>Clans & Clan War System II</h3><p>Establish clans on your server! Build alliances, challenge rivals in custom arenas, and share chest vaults with your clan mates.</p><h4>🎮 Commands & Forms:</h4><ul><li><code>/clan create [name]</code> - Create a new clan.</li><li><code>/clan vault</code> - Open shared clan double chest.</li><li><code>/clan war [enemy]</code> - Start a countdown for clan war.</li></ul><img src=\"assets/images/adventure.png\" alt=\"Clan War Showcase\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/adventure.png" },
        screenshots: [
          { url: "assets/images/adventure.png" },
          { url: "assets/images/actions.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 12,
        categories: [{ name: "addons" }],
        latestFiles: [{ fileLength: 8200000, displayName: "v1.8.2" }]
      },
      {
        id: 990003,
        name: "Ultimate Land System",
        summary: "Secure your builds with advanced land claims, complete quests, pick server jobs like Miner/Hunter, and build your fortune.",
        description: "<h3>Ultimate Land System</h3><p>Secure your builds with advanced 3D region claims! Ultimate Land System lets players purchase plots, configure permissions (build, break, interact), and take server jobs (Miner, Hunter, Lumberjack) to earn virtual currency.</p><h4>🔧 How to Claim:</h4><ol><li>Select your land boundaries with the selector tool.</li><li>Type land name in the pop-up form.</li><li>Tap claim to confirm purchase.</li></ol><img src=\"assets/images/skyblock.png\" alt=\"Land Claims GUI\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/skyblock.png" },
        screenshots: [
          { url: "assets/images/skyblock.png" },
          { url: "assets/images/biomes.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 17,
        categories: [{ name: "worlds" }],
        latestFiles: [{ fileLength: 32000000, displayName: "v3.0.1" }]
      },
      {
        id: 990004,
        name: "Chest Shop Advance Rework",
        summary: "Establish custom chest-based player shops with modern UI forms, live sales analysis graphs, and secure anti-rob protection.",
        description: "<h3>Chest Shop Advance Rework</h3><p>Establish custom chest-based player shops with modern UI forms, live sales analysis graphs, and secure anti-rob protection.</p><h4>📦 Features:</h4><ul><li>Modern chest UI forms.</li><li>Live sales analysis graphs.</li><li>Secure anti-rob protection.</li></ul><img src=\"assets/images/medieval.png\" alt=\"Chest Shop Showcase\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/medieval.png" },
        screenshots: [
          { url: "assets/images/medieval.png" },
          { url: "assets/images/dragons.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 12,
        categories: [{ name: "addons" }],
        latestFiles: [{ fileLength: 5100000, displayName: "v2.0.5" }]
      },
      {
        id: 990005,
        name: "Below Name Chat & Proximity Chat",
        summary: "Premium chat manager with proximity hearing distance, rank badges, custom formatting, and anti-spam filters.",
        description: "<h3>Below Name Chat & Proximity Chat</h3><p>Premium chat manager with proximity hearing distance, rank badges, custom formatting, and anti-spam filters.</p><h4>💬 Chat Features:</h4><ul><li>Proximity hearing distance settings.</li><li>Custom rank badges.</li><li>Anti-spam filters.</li></ul><img src=\"assets/images/biomes.png\" alt=\"Chat Showcase\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/biomes.png" },
        screenshots: [
          { url: "assets/images/biomes.png" },
          { url: "assets/images/featured.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 12,
        categories: [{ name: "addons" }],
        latestFiles: [{ fileLength: 1500000, displayName: "v1.2.0" }]
      },
      {
        id: 990006,
        name: "Casino Addon",
        summary: "Interactive minesweeper gambling casino board game with custom virtual chip betting mechanisms.",
        description: "<h3>Casino Addon</h3><p>Interactive minesweeper gambling casino board game with custom virtual chip betting mechanisms.</p><h4>🎰 Games:</h4><ul><li>Minesweeper gambling board game.</li><li>Custom virtual chip betting.</li></ul><img src=\"assets/images/dragons.png\" alt=\"Casino Showcase\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/dragons.png" },
        screenshots: [
          { url: "assets/images/dragons.png" },
          { url: "assets/images/adventure.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 12,
        categories: [{ name: "addons" }],
        latestFiles: [{ fileLength: 2100000, displayName: "v1.0.8" }]
      },
      {
        id: 990007,
        name: "Player Revive",
        summary: "Teamwork revivals system allowing downed players to be rescued via special interactive mechanics.",
        description: "<h3>Player Revive</h3><p>Teamwork revivals system allowing downed players to be rescued via special interactive mechanics.</p><h4>🩹 Mechanics:</h4><ul><li>Rescue downed players with customized interactive timing.</li><li>Visual progress indicators.</li></ul><img src=\"assets/images/actions.png\" alt=\"Revive Showcase\" style=\"max-width:100%; border:3px solid #111; margin: 10px 0; display:block;\"/>",
        logo: { url: "assets/images/actions.png" },
        screenshots: [
          { url: "assets/images/actions.png" },
          { url: "assets/images/medieval.png" }
        ],
        authors: [{ name: "JMAFK_BEDROCK" }],
        classId: 12,
        categories: [{ name: "addons" }],
        latestFiles: [{ fileLength: 4200000, displayName: "v1.5.0" }]
      }
    ];
  }

  try {
    // Map CurseForge mods to our store schema (fetching descriptions in parallel)
    const newItems = await Promise.all(cfMods.map(async (mod) => {
      // 1. Fetch detailed description if available
      let detailedDescription = mod.description || mod.summary || `A CurseForge custom addon from ${mod.authors && mod.authors[0] ? mod.authors[0].name : "CurseForge"}.`;
      if (!isFallback && mod.id) {
        try {
          const descUrl = `https://api.curseforge.com/v1/mods/${mod.id}/description`;
          const descResponse = await fetch(descUrl, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'x-api-key': apiKey
            }
          });
          if (descResponse.ok) {
            const rawText = await descResponse.text();
            let htmlContent = rawText;
            try {
              const parsed = JSON.parse(rawText);
              if (parsed && parsed.data) {
                htmlContent = parsed.data;
              }
            } catch (jsonErr) {
              // Not JSON, use the raw HTML string directly
            }
            const cleaned = cleanHtml(htmlContent);
            if (cleaned) {
              detailedDescription = cleaned;
            }
          }
        } catch (descErr) {
          console.warn(`Failed to fetch description for mod ${mod.id}:`, descErr);
        }
      }

      // 2. Select main image with screenshot fallback
      let mainImage = "assets/images/featured.png"; // Best existing generic default asset
      if (mod.logo && (mod.logo.url || mod.logo.thumbnailUrl)) {
        mainImage = mod.logo.url || mod.logo.thumbnailUrl;
      } else if (mod.screenshots && mod.screenshots.length > 0) {
        const firstScr = mod.screenshots.find(s => s.url || s.thumbnailUrl);
        if (firstScr) {
          mainImage = firstScr.url || firstScr.thumbnailUrl;
        }
      }
      if (typeof mainImage === 'string' && mainImage.startsWith('http://')) {
        mainImage = mainImage.replace(/^http:/, 'https:');
      }

      // 3. Map screenshots
      const screenshots = mod.screenshots && mod.screenshots.length > 0
        ? mod.screenshots.map(s => {
            let u = s.url || s.thumbnailUrl;
            if (typeof u === 'string' && u.startsWith('http://')) {
              u = u.replace(/^http:/, 'https:');
            }
            return u;
          }).filter(Boolean)
        : [];

      // 4. Size and version
      const sizeMb = mod.latestFiles && mod.latestFiles[0] 
        ? (mod.latestFiles[0].fileLength / (1024 * 1024)).toFixed(1) + ' MB'
        : "0.0 MB";
      const ver = mod.latestFiles && mod.latestFiles[0]
        ? mod.latestFiles[0].displayName || "1.0.0"
        : "1.0.0";
      
      const creatorName = mod.authors && mod.authors[0] ? mod.authors[0].name : "CurseForge";

      // Detect category
      const isWorld = mod.classId === 17 || (mod.categories && mod.categories.some(c => c.name.toLowerCase().includes('world')));
      const category = isWorld ? 'worlds' : 'addons';

      // Build showcase array with details and screenshots
      const showcase = [
        {
          title: "Project Page",
          desc: detailedDescription,
          image: mainImage
        }
      ];
      screenshots.slice(0, 3).forEach((screen, idx) => {
        showcase.push({
          title: `Showcase Section ${idx + 1}`,
          desc: "Gameplay screenshot showing custom elements and features.",
          image: screen
        });
      });

      return {
        id: `cf_${mod.id}`,
        title: mod.name,
        image: mainImage,
        badge: category === 'worlds' ? 'world' : 'addon',
        price: 0, // Free
        rating: 5,
        creator: creatorName,
        size: sizeMb,
        version: ver,
        description: detailedDescription,
        gallery: screenshots,
        showcase: showcase
      };
    }));

    if (newItems.length === 0) {
      return res.json({ success: true, count: 0, totalFound: 0, message: "No mods found for this search filter." });
    }

    // Read current data.json
    const dbData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    if (!dbData.items) {
      dbData.items = { worlds: [], addons: [] };
    }
    if (!dbData.items.worlds) dbData.items.worlds = [];
    if (!dbData.items.addons) dbData.items.addons = [];

    let addedCount = 0;
    let updatedCount = 0;

    newItems.forEach(item => {
      const category = item.badge === 'world' ? 'worlds' : 'addons';
      // Prevent duplicates or update if exists
      const existingIdx = dbData.items[category].findIndex(existing => existing.id === item.id);
      if (existingIdx !== -1) {
        dbData.items[category][existingIdx] = {
          ...dbData.items[category][existingIdx],
          image: item.image,
          size: item.size,
          version: item.version,
          description: item.description,
          gallery: item.gallery,
          showcase: item.showcase,
          creator: item.creator
        };
        updatedCount++;
      } else {
        dbData.items[category].push(item);
        addedCount++;
      }
    });

    if (addedCount > 0 || updatedCount > 0) {
      fs.writeFileSync(dataFile, JSON.stringify(dbData, null, 2));
    }

    res.json({ 
      success: true, 
      count: addedCount + updatedCount, 
      addedCount, 
      updatedCount, 
      totalFound: cfMods.length, 
      items: dbData.items, 
      isFallback: isFallback 
    });
  } catch (err) {
    console.error("CurseForge Sync error:", err);
    res.status(500).json({ error: "Server error during CurseForge synchronization." });
  }
});

// Catch-all route to serve index.html for SPA client-side routing
app.get(/^(?!\/api).*/, (req, res, next) => {
  if (req.accepts('html')) {
    res.sendFile(path.join(__dirname, 'index.html'));
  } else {
    next();
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Backend server is running on http://0.0.0.0:${port}`);
});
