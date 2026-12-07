const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const url = process.argv[2];
  const browser = await puppeteer.launch({ headless: false, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox', '--user-data-dir=C:/Users/Infer/AppData/Local/Google/Chrome/User Data'] });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  // find link with text "Скачать"
  const dlUrl = await page.evaluate(() => {
    const a = Array.from(document.querySelectorAll('a')).find(a => a.textContent.includes('Скачать'));
    return a ? a.href : null;
  });
  if (!dlUrl) { console.log('NO_LINK'); await browser.close(); process.exit(1); }
  console.log('FOUND', dlUrl);
  const client = await page.target().createCDPSession();
  await client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: 'C:/Users/Infer/AppData/Local/Temp/torsearch' });
  // emulate click
  await page.evaluate((href) => {
    const a = Array.from(document.querySelectorAll('a')).find(a => a.href === href);
    if (a) a.click();
  }, dlUrl);
  await new Promise(r => setTimeout(r, 8000));
  await browser.close();
  console.log('DONE');
})();
