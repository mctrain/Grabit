import { BaseScraper, ScrapedProduct, ScraperConfig } from './base';

export class CustomScraper extends BaseScraper {
  async scrape(config: ScraperConfig): Promise<ScrapedProduct> {
    try {
      if (!config.selector) {
        return {
          inStock: false,
          error: '自定义爬虫需要提供 CSS 选择器',
        };
      }

      if (!this.page) await this.init();

      await this.page!.goto(config.url, { waitUntil: 'domcontentloaded', timeout: config.timeout || 30000 });
      await this.waitForLoad();

      // Wait for dynamic content
      await this.page!.waitForTimeout(2000);

      // Use custom selector to find the element
      const targetElement = await this.page!.$(config.selector);

      if (!targetElement) {
        return {
          inStock: false,
          error: `未找到选择器: ${config.selector}`,
        };
      }

      // Get element text and check for stock indicators
      const text = await targetElement.innerText();
      const textLower = text.toLowerCase();

      // Common out-of-stock phrases
      const outOfStockPhrases = [
        'out of stock',
        'sold out',
        'unavailable',
        'not available',
        '无货',
        '缺货',
        '暂时缺货',
        '已售罄',
        '暂不销售',
        '售罄',
      ];

      const inStock = !outOfStockPhrases.some((phrase) => textLower.includes(phrase));

      // Try to extract price from the text
      const priceMatch = text.match(/[\$¥€£]?\s*[\d,]+\.?\d*/);
      const price = priceMatch ? this.parsePrice(priceMatch[0]) : undefined;

      return { inStock, price };
    } catch (error) {
      return {
        inStock: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
