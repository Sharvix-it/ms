# Naya blog kaise daalein

Saare blogs ek hi file mein hain: `assets/js/blog-data.js`

## Steps
1. `assets/js/blog-data.js` kholo.
2. Pehle blog ka poora `{ ... }` block copy karo.
3. Aakhri `}` ke baad comma `,` lagao aur copy kiya hua block paste karo.
4. Values badlo:
   - `slug` – chhote letters, words ke beech `-` (har blog ka alag). Ye URL banta hai:
     `blog-detail.html?post=your-slug`
   - `title`, `excerpt` (card par 1–2 line), `metaDescription` (Google ke liye)
   - `category`, `tags`, `keywords`
   - `date` – `"YYYY-MM-DD"` format. Sabse nayi date wala blog sabse upar "Latest" mein aata hai.
   - `cover` – image ho to `"assets/images/blog/naam.jpg"`, nahi to `""` (corporate blue cover apne aap banega)
   - `content` – article HTML mein, do backticks `` ` `` ke beech.
     Har `<h2>` apne aap "On this page" menu mein aa jaata hai.
5. Save karo. Blog list aur detail page apne aap update ho jaate hain.

## Dhyan rakhein
- `content` ke andar backtick `` ` `` mat likhna.
- Blog images `assets/images/blog/` folder mein rakho.
- Upload karne ke baad browser mein **Ctrl + Shift + R** dabao.

## Blog ka apna page (SEO ke liye behtar)
Har blog `blog-detail.html?post=slug` par apne aap khul jaata hai.
Kisi blog ka alag page (jaise `ai-website-builder-vs-designer.html`) ho to:
- `blog-data.js` mein us blog par `url: "naam.html"` likho.
- Naye page ko `sitemap.xml` mein bhi jod do.
Is page mein Google ka title/description aur LinkedIn/WhatsApp share image pehle se lage hote hain.

## Website ka address
Share links aur sitemap mein `https://ms.primeznews.com` likha hai.
Website kisi aur address par live ho to in files mein address badal dena:
`sitemap.xml`, `robots.txt`, aur `ai-website-builder-vs-designer.html` (upar `<head>` mein).

## Automatic tools
- **Banner:** `python3 tools/blog-cover/make_cover.py ...` (details: `tools/blog-cover/README.md`)
- **Blog ka apna SEO page:** `python3 tools/blog-pages/make_post_page.py <slug>`
  Ye `<slug>.html` page, share image (`assets/images/blog/<slug>-og.jpg`), blog-data.js mein `url`
  aur sitemap.xml ka link, sab apne aap bana deta hai. Post edit karne ke baad dobara chala do.


## SEO publishing (important)
- Naye articles ke liye hamesha dedicated `<slug>.html` page generate karein; legacy `blog-detail.html?post=...` noindex hai.
- Generator title, canonical, indexable robots, author + article + breadcrumb schema, share image, sitemap aur **server-rendered blog listing** refresh karta hai. Content ke andar relevant service / original project links manually add karein.
- Post data mein coverWidth aur coverHeight de sakte hain, especially SVG cover ke liye. Published date genuine rakhein; dateModified sirf meaningful content revision par update karein.
- Publish se pehle `python3 tools/seo/audit.py` run karein. Targets: `tools/seo/KEYWORD-MAP.md`.

## Public-facing content and images
- Keep image presentation clean; do not include image-generation notes, production captions, editorial workflow labels or internal QA text in published pages or article bodies.
- Use accurate, natural ALT descriptions and do not imply that generic imagery depicts actual clients, staff, offices or specific properties. Preserve necessary image attribution and informative context.
- Keep genuine portfolio credits, educational examples, interactive preview labels and factual pricing qualifications where they help readers understand the content.
- Keep internal editorial and production notes in review materials, not on the public site.
