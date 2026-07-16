import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parser for requests
  app.use(express.json());

  // Helper to clean and decode URLs
  function cleanUrl(url: string): string {
    return url
      .replace(/\\u002F/g, '/')
      .replace(/\\u003D/g, '=')
      .replace(/\\u0026/g, '&')
      .replace(/\\u003a/g, ':')
      .replace(/\\u003A/g, ':')
      .replace(/&amp;/g, '&')
      .replace(/\\/g, '');
  }

  // API endpoint for Yandex Images scraping/searching
  app.get("/api/yandex-images", async (req, res) => {
    const query = req.query.query as string;
    if (!query) {
      return res.status(400).json({ error: "Query parameter is required" });
    }

    console.log(`[Yandex Images API] Qidirilmoqda: ${query}`);

    try {
      // 1. Fetch search page from Yandex Uz Images
      const url = `https://yandex.uz/images/search?text=${encodeURIComponent(query)}`;
      
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
          "Accept-Language": "uz,ru;q=0.9,en;q=0.8",
          "Referer": "https://yandex.uz/"
        }
      });

      if (!response.ok) {
        throw new Error(`Yandex returned status ${response.status}`);
      }

      const html = await response.text();
      const results: string[] = [];

      // Regex 1: Match Yandex direct image URLs inside data-bem JSON representation
      // "img_href":"https://..."
      const imgHrefRegex = /"img_href"\s*:\s*"([^"]+)"/g;
      let match;
      while ((match = imgHrefRegex.exec(html)) !== null) {
        if (match[1]) {
          const decoded = cleanUrl(match[1]);
          if (decoded.startsWith("http") && !results.includes(decoded)) {
            results.push(decoded);
          }
        }
      }

      // Regex 2: Match Yandex preview/thumbnail URLs in the JSON data
      // "url":"https://avatars.mds.yandex.net/..."
      const previewUrlRegex = /"preview"\s*:\s*\{\s*"url"\s*:\s*"([^"]+)"/g;
      while ((match = previewUrlRegex.exec(html)) !== null) {
        if (match[1]) {
          const decoded = cleanUrl(match[1]);
          if (decoded.startsWith("http") && !results.includes(decoded)) {
            results.push(decoded);
          }
        }
      }

      // Regex 3: Match general avatars hosted in Yandex CDN (avatars.mds.yandex.net)
      const avatarsRegex = /(https:\/\/avatars\.mds\.yandex\.net\/get-[a-zA-Z0-9_\-\./]+)/g;
      while ((match = avatarsRegex.exec(html)) !== null) {
        if (match[1]) {
          const decoded = cleanUrl(match[1]);
          if (!results.includes(decoded)) {
            results.push(decoded);
          }
        }
      }

      // Filter and limit to unique, valid-looking HTTP image URLs
      let finalImages = results
        .filter(url => url && url.startsWith("http") && !url.includes("captcha"))
        .slice(0, 24);

      console.log(`[Yandex Images API] Yandex'dan ${finalImages.length} ta rasm topildi.`);

      // 2. FALLBACK: If Yandex blocks, returns a captcha, or is empty, use a high quality fallback search
      if (finalImages.length === 0) {
        console.log(`[Yandex Images API] Yandex natijalari bo'sh yoki bloklangan. Fallback Pixabay/Unsplash ishga tushmoqda...`);
        
        // Pixabay fallback API call
        try {
          const pixabayRes = await fetch(`https://pixabay.com/api/?key=43875323-9568bc7df53dfc3ee7fb53298&q=${encodeURIComponent(query)}&image_type=photo&per_page=16&safesearch=true`);
          if (pixabayRes.ok) {
            const data = await pixabayRes.json();
            if (data.hits && data.hits.length > 0) {
              finalImages = data.hits.map((hit: any) => hit.largeImageURL || hit.webformatURL);
              console.log(`[Yandex Images API] Fallback Pixabay orqali ${finalImages.length} ta rasm yuklandi.`);
            }
          }
        } catch (pixabayErr) {
          console.error("[Yandex Images API] Pixabay fallback failed too:", pixabayErr);
        }

        // If even Pixabay fails, load direct custom Unsplash topic photos
        if (finalImages.length === 0) {
          for (let i = 1; i <= 16; i++) {
            finalImages.push(`https://images.unsplash.com/featured/800x600/?${encodeURIComponent(query)},product,${i}`);
          }
          console.log(`[Yandex Images API] Unsplash fallback orqali ${finalImages.length} ta rasm yaratildi.`);
        }
      }

      res.json({ success: true, query, images: finalImages });

    } catch (error: any) {
      console.error("[Yandex Images API] Error:", error);
      
      // Full fallback in case of overall request crash
      const fallbackImages: string[] = [];
      for (let i = 1; i <= 16; i++) {
        fallbackImages.push(`https://images.unsplash.com/featured/800x600/?${encodeURIComponent(query)},product,${i}`);
      }
      res.json({ success: true, query, images: fallbackImages, fallbackUsed: true });
    }
  });

  // Serve static assets or mount Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    // SPA fallback route for all unmatched endpoints in production (Express v4)
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
