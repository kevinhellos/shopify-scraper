const chalk = require("chalk");
const { fetch } = require("undici");
const fs = require("fs");
const path = require("path");

const productLimit = 250;
const outputFile = "products_json_full.json";

function timestamp() {
  return new Date().toISOString();;
}

// Request headers
const headers = {
  accept: 
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "accept-language": "en-US,en;q=0.9",
    "cache-control": "no-cache",
  pragma: 
    "no-cache",
    "upgrade-insecure-requests": "1",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

// Scraper
async function scrapeAllProducts(shopUrl) {
  let page = 1;
  let allProducts = [];

  while (true) {
    const url = `${shopUrl}/products.json?limit=${productLimit}&page=${page}`;
    console.log(`${timestamp()} > ${chalk.yellow(`Scraping page ${page}`)}`);

    const res = await fetch(url, { headers });

    if (!res.ok) {
      throw new Error(`Request failed on page ${page} (${res.status})`);
    }

    const data = await res.json();

    if (!data.products || data.products.length === 0) {
      console.log(`${timestamp()} > ${chalk.green(`Scraping completed`)}`);
      break;
    }

    allProducts.push(...data.products);
    console.log(`${timestamp()} > ${chalk.green(`Success scraping page ${page} - ${data.products.length} products`)}`);

    page++;
  }

  return allProducts;
}

// Main scraper
(async () => {
  try {
    const shopUrl = process.argv[2];

    if (!shopUrl) {
      console.error("Usage: node scrape.js <shop_url>");
      process.exit(1);
    }

    console.log(`${timestamp()} > Start scrape`);
    const products = await scrapeAllProducts(shopUrl);

    const outputFilePath = path.join(process.cwd(), outputFile);
    fs.writeFileSync(outputFilePath, JSON.stringify(products, null, 2), "utf8");

    console.log(`${timestamp()} > ${products.length} products saved to ${outputFile}`);
  } 
  catch (error) {
    console.log(`${timestamp()} > ${chalk.red(error.message)}`);
    process.exit(1);
  }
})();
