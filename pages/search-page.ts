import { expect, Locator, Page } from '@playwright/test';

export class SearchPage {

    //Variables
    readonly page: Page;
    readonly getSearchLink: Locator;
    readonly getSearchBox: Locator;
    readonly searchText: string = 'Locator';
    readonly getSearchResultLink: Locator;
    //constructor

    constructor(page: Page) {
        this.page = page;
        this.getSearchLink = page.getByRole('button', { name: 'Search (Ctrl+K)' });
        this.getSearchBox = page.getByRole('searchbox', { name: 'Search' });
        this.getSearchResultLink = page.getByRole('link', { name: this.searchText, exact: true })
    }

    //Methods

    async clickSearchLink(){
        await this.getSearchLink.click();
    }

    async enterSearchText(){
        await this.getSearchBox.click();
        await this.getSearchBox.fill(this.searchText);
    }

    async getSearchResult(){
        await this.getSearchResultLink.click();
    }

    async assertPageUrl(pageUrl: RegExp) {
        await expect(this.page).toHaveURL(pageUrl);
    }

}

export default SearchPage;