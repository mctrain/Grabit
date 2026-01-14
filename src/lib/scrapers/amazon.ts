import { BaseScraper, ScrapedProduct, ScraperConfig } from './base';

export class AmazonScraper extends BaseScraper {
  async scrape(config: ScraperConfig): Promise<ScrapedProduct> {
    try {
      if (!this.page) await this.init();

      await this.page!.goto(config.url, { waitUntil: 'domcontentloaded', timeout: config.timeout || 30000 });
      await this.waitForLoad();

      // Check for availability
      const availability = await this.page!.$('#availability');
      const availabilityText = availability ? await availability.innerText() : '';
      const inStock = availabilityText.toLowerCase().includes('in stock') ||
                      availabilityText.includes('有货') ||
                      !availabilityText.toLowerCase().includes('unavailable');

      // Get price
      let price: number | undefined;
      const priceElement = await this.page!.$('.a-price .a-offscreen, #priceblock_ourprice, #priceblock_dealprice');
      if (priceElement) {
        const priceText = await priceElement.innerText();
        price = this.parsePrice(priceText);
      }

      // Get title
      let title: string | undefined;
      const titleElement = await this.page!.$('#productTitle');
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
