import { test, expect, Page } from '@playwright/test'
import { HomePage } from '../pages/home-page';
import { TopMenuPage} from '../pages/top-menu-page';
import {SearchPage} from '../pages/search-page';

const URL = 'https://playwright.dev/';
let homePage: HomePage;
let topMenuPage: TopMenuPage;
let searchPage: SearchPage;
const pageUrl = /.*intro/;
const pageUrlTwo = /.*class-locator/;

test.beforeEach(async ({page}) => {
    await page.goto(URL);
    homePage = new HomePage(page);
})

async function clickGetStarted(page:Page){
    await homePage.clickGetStarted();
    topMenuPage = new TopMenuPage(page);
}

test.describe('Playwright Website', () => {

    test('has title', async () => {
        await homePage.assertPageTitle();
    })

    test('get started link', async ({page}) => {
        //act
        await clickGetStarted(page);
        //assert
        await topMenuPage.assertPageUrl(pageUrl);
    })

    test('check Java page', async ({page}) => {
        //This test is broken up into steps. First part navigates to the page, the second part confirms it is the correct page
        await test.step('Act', async ()=>{
            await clickGetStarted(page);
            await topMenuPage.hoverNode();
            await topMenuPage.clickJava();
        })

        await test.step('Assert', async () => {
            await topMenuPage.assertPageUrl(pageUrl);
            await topMenuPage.assertNodeDescriptionNotVisible();
            await topMenuPage.assertJavaDescriptionVisible();
        })
    })

    test.only('search button function', async ({page})=> {
        searchPage = new SearchPage(page);
        await searchPage.clickSearchLink();
        await searchPage.enterSearchText();
        await searchPage.getSearchResult();
        await searchPage.assertPageUrl(pageUrlTwo);

    })
})