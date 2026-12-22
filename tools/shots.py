"""Retake the project screenshots in img/projects. Needs playwright and ImageMagick.

    python3 tools/shots.py            all of them
    python3 tools/shots.py tv scibowl just these

Living Manhattan only runs at home, so its picture is added by hand.
Look at the results before committing: these are live sites and can show people's names.
"""
import asyncio, subprocess, sys
from pathlib import Path
from playwright.async_api import async_playwright

OUT = Path(__file__).parent.parent / 'img/projects'
# id: (url, text to click first, height to keep). Draft Advisor is cut above the list of league members' picks.
SHOTS = {
    'nightlynet': ('https://nightlynet.87-99-136-82.sslip.io/#/lines/demo', None, 800),
    'think-aloud': ('https://think.87-99-136-82.sslip.io/demo/drill', None, 800),
    'tv': ('https://share.djiang.xyz/tv/demo.html', None, 800),
    'fantasy': ('https://fantasy.djiang.xyz/', None, 700),
    'scibowl': ('https://www.scibowl.live/', 'Finished', 800),
    'sharplab': ('https://sharplab.djiang.xyz/hq', None, 800),
}

async def shoot(browser, name):
    url, click, height = SHOTS[name]
    page = await browser.new_page(viewport={'width': 1280, 'height': 800})
    await page.goto(url, timeout=30000)
    await page.wait_for_timeout(6000)
    if click:
        await page.get_by_text(click).first.click()
        await page.wait_for_timeout(1500)
    png = OUT / f'{name}.png'
    await page.screenshot(path=png, clip={'x': 0, 'y': 0, 'width': 1280, 'height': height})
    subprocess.run(['magick', png, '-quality', '82', png.with_suffix('.webp')], check=True)
    png.unlink()
    print('saved', name)

async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(args=['--use-gl=swiftshader'])
        results = await asyncio.gather(*[shoot(browser, n) for n in sys.argv[1:] or SHOTS], return_exceptions=True)
        await browser.close()
    errors = [r for r in results if r]
    for e in errors: print('FAILED', e)
    sys.exit(bool(errors))

asyncio.run(main())
