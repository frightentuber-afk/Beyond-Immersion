async (page) => {
  await page.setViewportSize({ width: 1080, height: 1920 });
  await page.waitForSelector('h1');
  await page.evaluate(() => document.fonts.ready);

  const ok = await page.evaluate(async () => {
    const logoEl = document.querySelector('header img');
    const logo = logoEl ? logoEl.src : '';
    const cardEls = Array.from(document.querySelectorAll('main article')).slice(0, 4);
    const cards = cardEls.map((card) => {
      const img = card.querySelector('img');
      const title = card.querySelector('h3')?.textContent?.trim() || '';
      return {
        src: img ? img.src : '',
        title: title.replace(/\s+Anime\s+(Hoodie|Sweatshirt)$/i, ''),
        kind: /Sweatshirt/i.test(title) ? 'Crewneck Sweatshirt' : '400 GSM Hoodie',
      };
    });

    const preload = (src) =>
      new Promise((resolve) => {
        if (!src) return resolve(false);
        const im = new Image();
        im.onload = () => resolve(im.naturalWidth > 0);
        im.onerror = () => resolve(false);
        im.src = src;
      });

    await Promise.all([preload(logo), ...cards.map((c) => preload(c.src))]);

    const wrap = document.createElement('div');
    wrap.id = 'tt-retail-poster';
    wrap.style.cssText = `
      position: fixed;
      inset: 0;
      width: 1080px;
      height: 1920px;
      background: radial-gradient(circle at 85% 12%, rgba(255, 30, 45, 0.24), transparent 44%),
                  radial-gradient(circle at 12% 86%, rgba(255, 30, 45, 0.16), transparent 46%),
                  #09090B;
      color: #F2F4F8;
      font-family: 'Outfit', 'DM Sans', sans-serif;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 58px 54px 52px;
      z-index: 999999;
      box-sizing: border-box;
    `;

    const cardHtml = (c) => `
      <div style="background:#111114;border:2px solid #27272A;border-radius:14px;overflow:hidden;box-shadow:0 18px 42px rgba(0,0,0,0.6);">
        <div style="background:#0C0C0E;padding:10px;">
          <img src="${c.src}" style="width:100%;height:310px;object-fit:contain;display:block;border-radius:8px;" />
        </div>
        <div style="padding:16px 20px;display:flex;align-items:center;justify-content:space-between;border-top:2px solid #27272A;">
          <div>
            <div style="font-size:16px;font-weight:700;color:#A1A1AA;text-transform:uppercase;letter-spacing:0.08em;">${c.kind}</div>
            <div style="margin-top:3px;font-size:24px;font-weight:800;color:#FFFFFF;">${c.title}</div>
          </div>
          <div style="font-size:30px;font-weight:900;color:#FF1E2D;">$50</div>
        </div>
      </div>
    `;

    wrap.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #27272A;padding-bottom:28px;">
        <div style="display:flex;align-items:center;gap:20px;">
          <div style="width:80px;height:80px;background:#F2F4F8;border-radius:10px;padding:8px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,0.45);">
            <img src="${logo}" style="width:100%;height:100%;object-fit:contain;" />
          </div>
          <div>
            <div style="font-size:30px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FFFFFF;">Beyond Immersion</div>
            <div style="margin-top:4px;font-size:20px;letter-spacing:0.14em;text-transform:uppercase;color:#A1A1AA;">beyondimmersion.com</div>
          </div>
        </div>
        <div style="background:#FF1E2D;color:#FFFFFF;font-size:20px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;padding:14px 24px;border-radius:8px;box-shadow:0 0 28px rgba(255,30,45,0.4);">
          New Drops Live
        </div>
      </div>

      <div style="margin-top:18px;">
        <div style="font-size:22px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#FF1E2D;">
          Skip Wholesale Minimums
        </div>
        <div style="margin-top:14px;font-size:82px;font-weight:900;line-height:0.98;letter-spacing:-0.03em;color:#FFFFFF;">
          Not Buying in Bulk?<br/>
          <span style="color:#FF1E2D;">Grab Just One.</span>
        </div>
        <div style="margin-top:20px;font-size:29px;line-height:1.4;color:#C8CCD4;max-width:940px;">
          No MOQ needed. Pick up a single 400 GSM anime hoodie or crewneck sweatshirt in our <strong style="color:#FFFFFF;">Retail Section</strong> — <strong style="color:#FFFFFF;">$50 flat</strong> with free shipping.
        </div>
      </div>

      <div style="margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:20px;">
        ${cards.slice(0, 4).map(cardHtml).join('')}
      </div>

      <div style="margin-top:22px;background:#111114;border:2px solid #27272A;border-left:8px solid #FF1E2D;border-radius:12px;padding:24px 30px;display:flex;align-items:center;justify-content:space-between;">
        <div>
          <div style="font-size:20px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#FF1E2D;">
            Retail Collection · S – 2XL
          </div>
          <div style="margin-top:5px;font-size:30px;font-weight:800;color:#FFFFFF;">
            Black · Navy · Cream · White
          </div>
        </div>
        <div style="background:#FF1E2D;color:#FFFFFF;font-size:24px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:20px 30px;border-radius:8px;box-shadow:0 0 30px rgba(255,30,45,0.45);">
          Shop Retail →
        </div>
      </div>

      <div style="margin-top:16px;display:flex;align-items:center;justify-content:space-between;font-size:20px;font-weight:600;color:#A1A1AA;letter-spacing:0.1em;text-transform:uppercase;">
        <span>✓ Free Shipping Included</span>
        <span>✓ Single-Piece Orders</span>
      </div>
    `;

    document.body.appendChild(wrap);

    const imgs = Array.from(wrap.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.addEventListener('load', res, { once: true });
              img.addEventListener('error', res, { once: true });
            })
      )
    );
    return imgs.every((img) => img.naturalWidth > 0);
  });

  await page.waitForTimeout(200);
  await page.screenshot({ path: '.aistudio/artifacts/computer_use/beyond_immersion_retail_post.png' });
  await page.evaluate(() => document.getElementById('tt-retail-poster')?.remove());
  return { allImagesLoaded: ok };
}
