import { test, expect, Page } from '@playwright/test'
import { HomePage } from '../pages/home-page';
import { TopMenuPage } from '../pages/top-menu-page';
import { SearchPage } from '../pages/search-page';
import {
    BatchInfo,
    Configuration,
    EyesRunner,
    ClassicRunner,
    VisualGridRunner,
    BrowserType,
    DeviceName,
    ScreenOrientation,
    Eyes,
    Target
} from '@applitools/eyes-playwright';
import { config } from 'process';

const URL = 'https://playwright.dev/';
let homePage: HomePage;
let topMenuPage: TopMenuPage;
let searchPage: SearchPage;
const pageUrl = /.*intro/;
const pageUrlTwo = /.*class-locator/;

// Applitools
// export const USE_ULTRAFAST_GRID: boolean = true;
export const USE_ULTRAFAST_GRID: boolean = true;
export let Batch: BatchInfo;
export let Config: Configuration;
export let Runner: EyesRunner;
let eyes: Eyes;
// end of Applitools


test.beforeAll(async () => {

    if (USE_ULTRAFAST_GRID) {
        Runner = new VisualGridRunner({ testConcurrency: 1 });
    } else {
        Runner = new ClassicRunner();
    }

    const runnerName = (USE_ULTRAFAST_GRID) ? 'Ultrafast Grid' : 'Classic Runner';
    Batch = new BatchInfo({ name: 'Playwright website - ${runnerName}' });

    Config = new Configuration();
    // config.setApikey("<your-api-key>")

    Config.setBatch(Batch);
    if (USE_ULTRAFAST_GRID) {
        Config.addBrowser(800, 600, BrowserType.CHROME);
        Config.addBrowser(1600, 1200, BrowserType.FIREFOX);
        Config.addBrowser(1024, 768, BrowserType.SAFARI);
        Config.addDeviceEmulation(DeviceName.iPhone_11, ScreenOrientation.PORTRAIT);
        Config.addDeviceEmulation(DeviceName.Nexus_10, ScreenOrientation.LANDSCAPE)
    }
})

test.beforeEach(async ({ page }) => {
    // Applitools
    eyes = new Eyes(Runner, Config);
    await eyes.open(
        page,
        'Playwright',
        test.info().title,
        { width: 1024, height: 768 }
    );
    // end of applitools

    await page.goto(URL);
    homePage = new HomePage(page);
})

test.afterEach(async () => {
    await eyes.close();
})

test.afterAll(async () => {
    // forces Playwright to wait synchronously for all visual checkpoints to complete
    const results = await Runner.getAllTestResults();
    console.log('Visual test results', results);
})

async function clickGetStarted(page: Page) {
    await homePage.clickGetStarted();
    topMenuPage = new TopMenuPage(page);
}

test.describe('Playwright Website', () => {

    test('has title', async () => {
        await homePage.assertPageTitle();
        await eyes.check('Home Page', Target.window().fully());
    })

    test('get started link', async ({ page }) => {
        //act
        await clickGetStarted(page);
        //assert
        await topMenuPage.assertPageUrl(pageUrl);
        // Layout: Check only the layout and ignore actual text and graphics
        await eyes.check('Get Started page', Target.window().fully().layout());
    })

    test('check Java page', async ({ page }) => {
        //This test is broken up into steps. First part navigates to the page, the second part confirms it is the correct page
        await test.step('Act', async () => {
            await clickGetStarted(page);
            await topMenuPage.hoverNode();
            await topMenuPage.clickJava();
        })

        await test.step('Assert', async () => {
            await topMenuPage.assertPageUrl(pageUrl);
            await topMenuPage.assertNodeDescriptionNotVisible();
            await topMenuPage.assertJavaDescriptionVisible();
            // Ignore colours: Similar to the strict match level but ignores changes in colour
            await eyes.check('Java page', Target.window().fully().ignoreColors());
        })
    })

    test('search button function', async ({ page }) => {
        searchPage = new SearchPage(page);
        await searchPage.clickSearchLink();
        await searchPage.enterSearchText();
        await searchPage.getSearchResult();
        await searchPage.assertPageUrl(pageUrlTwo);

    })
})
