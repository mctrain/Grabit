import { BaseScraper, ScrapedProduct, ScraperConfig } from './base';
import { AmazonScraper } from './amazon';
import { JDScraper } from './jd';
import { TaobaoScraper } from './taobao';
import { Insta360Scraper } from './insta360';
import { CustomScraper } from './custom';

export { BaseScraper, ScrapedProduct, ScraperConfig };

const scraperMap: Record<string, new () => BaseScraper> = {
  amazon: AmazonScraper,
  jd: JDScraper,
  taobao: TaobaoScraper,
  insta360: Insta360Scraper,
  pinduoduo: CustomScraper, // Will implement specific scraper later
  suning: CustomScraper,
  ebay: CustomScraper,
  bestbuy: CustomScraper,
  newegg: CustomScraper,
  custom: CustomScraper,
};

export function getScraper(siteType: string): BaseScraper {
  const ScraperClass = scraperMap[siteType] || CustomScraper;
  return new ScraperClass();
}

export async function checkStock(
  siteType: string,
  url: string,
  selector?: string,
  timeout?: number
): Promise<ScrapedProduct> {
  const scraper = getScraper(siteType);

  try {
    await scraper.init();
    const result = await scraper.scrape({ url, selector, timeout });
    return result;
  } finally {
    await scraper.close();
  }
}
