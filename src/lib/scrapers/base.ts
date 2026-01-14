import { chromium, Browser, Page } from 'playwright';

export interface ScrapedProduct {
  inStock: boolean;
  price?: number;
  title?: string;
  error?: string;
}

export interface ScraperConfig {
  url: string;
  selector?: string;
  timeout?: number;
}

export abstract class BaseScraper {
  protected browser: Browser | null = null;
  protected page: Page | null = null;

  async init(): Promise<void> {
    this.browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const context = await this.browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
    });
    this.page = await context.newPage();
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }

  abstract scrape(config: ScraperConfig): Promise<ScrapedProduct>;

  protected async waitForLoad(timeout: number = 10000): Promise<void> {
    if (!this.page) throw new Error('Page not initialized');
    await this.page.waitForLoadState('domcontentloaded', { timeout });
  }

  protected parsePrice(priceText: string): number | undefined {
    const cleaned = priceText.replace(/[^\d.,]/g, '').replace(',', '');
    const price = parseFloat(cleaned);
    return isNaN(price) ? undefined : price;
  }
}
