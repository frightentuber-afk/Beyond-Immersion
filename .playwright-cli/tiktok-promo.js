async (page) => {
  await page.setViewportSize({ width: 450, height: 800 });
  await page.waitForSelector('h1');
  await page.evaluate(() => document.fonts.ready);
  // Prevent SwiftShader software-compositor lockup on full-screen backdrop-blur modals during screencast capture
  await page.addStyleTag({
    content: '* { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
  });
  await page.waitForTimeout(250);

  await page.screencast.start({
    path: '.aistudio/artifacts/computer_use/beyond_immersion_tiktok.webm',
    size: { width: 450, height: 800 },
    fps: 30,
  });

  const setBanner = async (tag, headline, sub, pos = 'top') => {
    const posCss =
      pos === 'bottom'
        ? 'bottom: 14px;'
        : pos === 'very-top'
          ? 'top: 12px;'
          : 'top: 70px;';
    return page.screencast.showOverlay(`
      <div style="
        position: fixed;
        ${posCss}
        left: 12px;
        right: 12px;
        padding: 10px 13px;
        background: rgba(9, 9, 11, 0.94);
        border: 1.5px solid #FF1E2D;
        border-radius: 8px;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.75);
        font-family: 'Outfit', 'DM Sans', sans-serif;
        color: #F2F4F8;
        pointer-events: none;
        z-index: 99999;
      ">
        <div style="font-size: 10px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #FF1E2D;">
          ${tag}
        </div>
        <div style="margin-top: 2px; font-size: 15px; font-weight: 800; line-height: 1.15; letter-spacing: -0.01em; color: #FFFFFF;">
          ${headline}
        </div>
        <div style="margin-top: 2px; font-size: 11px; color: #C8CCD4;">
          ${sub}
        </div>
      </div>
    `);
  };

  // Scene 1: Hero Hook (0.0s - 2.2s)
  let banner = await setBanner(
    'Custom Streetwear Storefront',
    'Want Your Own Website Like This?',
    'Dark luxury + Neon Red UI · Built & live on your domain',
    'top'
  );
  await page.waitForTimeout(2100);

  // Scene 2: Retail Drops Scroll (2.2s - 5.0s)
  await banner.dispose();
  banner = await setBanner(
    'Retail Storefront · $50 Flat',
    'Anime Drops + Live Filters',
    'Front & back studio views · Hover-to-zoom · Free shipping',
    'top'
  );
  await page.getByRole('button', { name: 'Shop Now' }).click({ force: true });
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'smooth' }));
  await page.waitForTimeout(1600);

  // Scene 3: Quick View Modal -> Navy -> Add to Bag (5.0s - 8.5s)
  await banner.dispose();
  banner = await setBanner(
    'Interactive Quick View',
    'Pick Color, Size & Add to Bag',
    'Instant mobile shopping experience built to convert',
    'very-top'
  );
  await page.getByRole('button', { name: 'Quick view Shadow Ronin Anime Hoodie' }).click({ force: true });
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'Color Navy' }).click({ force: true });
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const mc = document.querySelector('[role="dialog"] > div');
    if (mc) mc.scrollTop = mc.scrollHeight;
  });
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: /Add to Bag/i }).click({ force: true });
  await page.waitForTimeout(900);

  // Scene 4: Bag Drawer -> Proceed to Checkout (8.5s - 11.7s)
  await banner.dispose();
  banner = await setBanner(
    'Automated Checkout Flow',
    'Order Emails Straight to Store',
    'Slide-over bag with formatted email confirmation',
    'very-top'
  );
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click({ force: true });
  await page.waitForTimeout(2100);
  await page.getByRole('button', { name: 'Close shopping bag' }).click({ force: true });
  await page.waitForTimeout(400);

  // Scene 5: Bulk Apparel Closing CTA (11.7s - 15.2s)
  await banner.dispose();
  banner = await setBanner(
    'Built-In Wholesale Portal',
    'Get Your Own Website Like This',
    'Retail + Bulk Tiers + Custom Quotes · DM to launch yours',
    'bottom'
  );
  await page.getByRole('button', { name: 'Open navigation menu' }).click({ force: true });
  await page.waitForTimeout(550);
  await page.getByRole('button', { name: 'Bulk Apparel' }).click({ force: true });
  await page.waitForTimeout(950);
  await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'smooth' }));
  await page.waitForTimeout(2100);

  await banner.dispose();
  await page.screencast.stop();
}
