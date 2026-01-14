import { BaseScraper, ScrapedProduct, ScraperConfig } from './base';

export class JDScraper extends BaseScraper {
  async scrape(config: ScraperConfig): Promise<ScrapedProduct> {
    try {
      if (!this.page) await this.init();

      await this.page!.goto(config.url, { waitUntil: 'domcontentloaded', timeout: config.timeout || 30000 });
      await this.waitForLoad();

      // Wait for dynamic content
      await this.page!.waitForTimeout(2000);

      // Check stock status
      const stockElement = await this.page!.$('#store-prompt, .store-selector .out-of-stock');
      const stockText = stockElement ? await stockElement.innerText() : '';
      const inStock = !stockText.includes('无货') &&
                      !stockText.includes('缺货') &&
                      !stockText.includes('暂不销售');

      // Also check the buy button
      const buyBtn = await this.page!.$('#btn-buy, #InitCartUrl');
      const buyBtnDisabled = buyBtn ? await buyBtn.getAttribute('class') : '';
      const canBuy = buyBtnDisabled ? !buyBtnDisabled.includes('disabled') : false;

      // Get price
      let price: number | undefined;
      const priceElement = await this.page!.$('.p-price .price, .price.J-p-');
      if (priceElement) {
        const priceText = await priceElement.innerText();
        price = this.parsePrice(priceText);
      }

      // Get title
      let title: string | undefined;
      const titleElement = await this.page!.$('.sku-name, .itemInfo-wrap .sku-name');
      if (titleElement) {
        title = (await titleElement.innerText()).trim();
      }

      return { inStock: inStock && canBuy, price, title };
    } catch (error) {
      return {
        inStock: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
