import { BaseScraper, ScrapedProduct, ScraperConfig } from './base';

export class Insta360Scraper extends BaseScraper {
  async scrape(config: ScraperConfig): Promise<ScrapedProduct> {
    try {
      if (!this.page) await this.init();

      await this.page!.goto(config.url, {
        waitUntil: 'networkidle',
        timeout: config.timeout || 30000,
      });
      await this.waitForLoad();

      // Wait for dynamic content to load (Insta360 uses heavy JS)
      await this.page!.waitForTimeout(5000);

      // Use custom selector if provided
      if (config.selector) {
        const customElement = await this.page!.$(config.selector);
        if (customElement) {
          const isVisible = await customElement.isVisible();
          return { inStock: isVisible };
        }
      }

      // Key insight: Insta360 shows "到货通知" (notify me) button when out of stock
      // and "加入购物车" (add to cart) when in stock
      // We need to check the MAIN product area (y < 1500) not the recommended products at bottom

      let inStock = false;

      // First, check for out-of-stock indicators: "到货通知" button in main area
      const notifyButtons = await this.page!.$$('button:has-text("到货通知")');
      let hasNotifyButtonInMainArea = false;

      for (const btn of notifyButtons) {
        const box = await btn.boundingBox();
        if (box && box.y < 1500) {
          const isVisible = await btn.isVisible();
          if (isVisible) {
            hasNotifyButtonInMainArea = true;
            break;
          }
        }
      }

      // If "到货通知" button exists in main area, product is OUT OF STOCK
      if (hasNotifyButtonInMainArea) {
        inStock = false;
      } else {
        // Check for "加入购物车" button in main product area (y < 1500)
        const cartButtons = await this.page!.$$('button:has-text("加入购物车")');

        for (const btn of cartButtons) {
          const box = await btn.boundingBox();
          // Only consider buttons in the main product area (not recommended products at bottom)
          if (box && box.y < 1500) {
            const isVisible = await btn.isVisible();
            const isDisabled = await btn.getAttribute('disabled');
            const classList = await btn.getAttribute('class') || '';

            if (isVisible && isDisabled === null && !classList.includes('disabled')) {
              inStock = true;
              break;
            }
          }
        }

        // Fallback: Try English button
        if (!inStock) {
          const cartButtonsEn = await this.page!.$$('button:has-text("Add to Cart")');
          for (const btn of cartButtonsEn) {
            const box = await btn.boundingBox();
            if (box && box.y < 1500) {
              const isVisible = await btn.isVisible();
              const isDisabled = await btn.getAttribute('disabled');
              if (isVisible && isDisabled === null) {
                inStock = true;
                break;
              }
            }
          }
        }
      }

      // Get title from page title
      let title: string | undefined;
      const pageTitle = await this.page!.title();
      if (pageTitle) {
        // Extract product name from title like "购买自由遥控手柄 - Insta360 商店"
        const match = pageTitle.match(/购买\s*(.+?)\s*-/);
        if (match) {
          title = match[1].trim();
        } else {
          title = pageTitle.split('-')[0].replace('购买', '').trim();
        }
      }

      // Fallback: Get h1 title
      if (!title || title.length < 2) {
        const h1 = await this.page!.$('h1');
        if (h1) {
          title = (await h1.innerText()).trim();
        }
      }

      // Get price - look for price with ¥ symbol in main area
      let price: number | undefined;
      const priceElements = await this.page!.$$('[class*="price"], [class*="Price"]');
      for (const el of priceElements) {
        const box = await el.boundingBox();
        if (box && box.y < 1500) {
          const text = await el.innerText().catch(() => '');
          if (text.includes('¥') || text.includes('￥')) {
            price = this.parsePrice(text);
            if (price && price > 10) break;
          }
        }
      }

      return { inStock, price, title };
    } catch (error) {
      return {
        inStock: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
