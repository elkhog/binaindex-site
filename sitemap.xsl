<?xml version="1.0" encoding="UTF-8"?>
<!-- Shows sitemap.xml (index) and sitemap-*.xml (URL lists) as a readable page in the browser. Search engines ignore it. -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" exclude-result-prefixes="s xhtml">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="robots" content="noindex,follow"/>
<title>خريطة الموقع XML | مؤشر البناء — Bina Index</title>
<style>
:root{--ground:#F3F1EC;--surface:#fff;--ink:#1C1F23;--muted:#5B6068;--line:#E2DED6;--soft:#F7F5F1;--accent:#C2410C}
@media (prefers-color-scheme:dark){:root{--ground:#111315;--surface:#1A1D21;--ink:#ECE9E3;--muted:#B8B3AA;--line:#2D3137;--soft:#212429;--accent:#FB923C}}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:32px 20px 48px}
.brand{display:flex;align-items:center;gap:10px;margin:0 0 18px}
.brand b{font-size:22px}
.brand span{color:var(--muted);font-size:14px}
h1{font-size:28px;margin:0 0 8px}
.intro{color:var(--muted);margin:0 0 20px;max-width:760px}
.intro a{color:var(--accent)}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:hidden}
.meta{padding:12px 18px;border-bottom:1px solid var(--line);color:var(--muted);font-size:14px}
table{width:100%;border-collapse:collapse}
th{background:var(--soft);text-align:start;font-size:13px;color:var(--muted);font-weight:600;padding:10px 18px;border-bottom:1px solid var(--line)}
td{padding:10px 18px;border-bottom:1px solid var(--line);vertical-align:top}
tr:last-child td{border-bottom:0}
tr:hover td{background:var(--soft)}
td.url{direction:ltr;text-align:left;word-break:break-all}
td.url a{color:var(--ink);text-decoration:none}
td.url a:hover{color:var(--accent);text-decoration:underline}
td.date{white-space:nowrap;color:var(--muted);direction:ltr;text-align:right;font-size:14px}
td.n{color:var(--muted);width:56px}
.alt{display:block;font-size:12px;color:var(--muted)}
.back{display:inline-block;margin:0 0 14px;color:var(--accent);text-decoration:none;font-weight:600}
@media (max-width:640px){td.date{display:none}th.date{display:none}}
</style>
</head>
<body>
<div class="wrap">
<div class="brand"><b>مؤشر البناء</b><span>Bina Index</span></div>
<xsl:choose>
<xsl:when test="s:sitemapindex">
<h1>خريطة الموقع XML</h1>
<p class="intro">هذا فهرس خرائط الموقع المخصّص لمحركات البحث، مقسّم حسب الأقسام والدول. اضغط على أي خريطة لعرض روابطها.<br/>XML sitemap index for search engines, split by section and country. Learn more at <a href="https://www.sitemaps.org/" rel="noopener">sitemaps.org</a>.</p>
<div class="card">
<div class="meta">عدد الخرائط: <xsl:value-of select="count(s:sitemapindex/s:sitemap)"/></div>
<table>
<thead><tr><th>#</th><th>الخريطة (Sitemap)</th><th class="date">آخر تعديل (Last modified)</th></tr></thead>
<tbody>
<xsl:for-each select="s:sitemapindex/s:sitemap">
<tr>
<td class="n"><xsl:value-of select="position()"/></td>
<td class="url"><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
<td class="date"><xsl:value-of select="concat(substring(s:lastmod,1,10),' ',substring(s:lastmod,12,5))"/></td>
</tr>
</xsl:for-each>
</tbody>
</table>
</div>
</xsl:when>
<xsl:otherwise>
<a class="back" href="/sitemap.xml">→ فهرس خرائط الموقع (Sitemap index)</a>
<h1>خريطة الموقع XML</h1>
<p class="intro">روابط هذا القسم كما تقرؤها محركات البحث، مع النسخة الإنجليزية أو العربية المقابلة لكل صفحة.<br/>The URLs in this section as search engines read them, with each page's language alternate.</p>
<div class="card">
<div class="meta">عدد الروابط: <xsl:value-of select="count(s:urlset/s:url)"/></div>
<table>
<thead><tr><th>#</th><th>الرابط (URL)</th><th class="date">آخر تعديل (Last modified)</th></tr></thead>
<tbody>
<xsl:for-each select="s:urlset/s:url">
<tr>
<td class="n"><xsl:value-of select="position()"/></td>
<td class="url"><a href="{s:loc}"><xsl:value-of select="s:loc"/></a>
<xsl:for-each select="xhtml:link[@href != current()/s:loc]"><span class="alt"><xsl:value-of select="@hreflang"/>: <xsl:value-of select="@href"/></span></xsl:for-each>
</td>
<td class="date"><xsl:value-of select="concat(substring(s:lastmod,1,10),' ',substring(s:lastmod,12,5))"/></td>
</tr>
</xsl:for-each>
</tbody>
</table>
</div>
</xsl:otherwise>
</xsl:choose>
</div>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
