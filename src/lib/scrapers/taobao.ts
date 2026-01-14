import { BaseScraper, ScrapedProduct, ScraperConfig } from './base';

export class TaobaoScraper extends BaseScraper {
  async scrape(config: ScraperConfig): Promise<ScrapedProduct> {
    try {
      if (!this.page) await this.init();

      await this.page!.goto(config.url, { waitUntil: 'domcontentloaded', timeout: config.timeout || 30000 });
      await this.waitForLoad();

      // Wait for dynamic content
      await this.page!.waitForTimeout(3000);

      // Check for login wall (Taobao often requires login)
      const loginWall = await this.page!.$('.login-box, .J_LoginBox');
      if (loginWall) {
        return {
          inStock: false,
          error: '需要登录才能查看商品信息',
        };
      }

      // Check stock status
      const soldOutElement = await this.page!.$('.tb-sold-out, .sold-out');
      const inStock = !soldOutElement;

      // Get price
      let price: number | undefined;
      const priceElement = await this.page!.$('.tb-rmb-num, .tm-price, .price-now');
      if (priceElement) {
        const priceText = await priceElement.innerText();
        price = this.parsePrice(priceText);
      }

      // Get title
      let title: string | undefined;
      const titleElement = await this.page!.$('.tb-main-title, .tb-detail-hd h1');
      if (titleElement) {
        title = (await titleElement.innerText()).trim();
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
