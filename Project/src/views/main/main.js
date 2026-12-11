import { AbstractView } from '../../common/view.js';
import onChange from 'on-change';
import { Header } from '../../components/header/header.js';
import { Search } from '../../components/search/search.js';
import { CardList } from '../../components/card-list/card-list.js';
import {
  SEARCH_ANIME_QUERY,
  anilistRequest,
} from '../../services/anilist-api.js';
import { Pagination } from '../../components/pagination/pagination.js';

export class MainView extends AbstractView {
  requestId = 0;
  abortController = null;
  state = {
    list: [],
    loading: false,
    error: null,
    searchQuery: '',
    currentPage: 1,
    perPage: 9,
    hasNextPage: false,
  };

  constructor(appState) {
    super();
    this.appState = appState;
    this.appState = onChange(this.appState, this.appStateHook.bind(this));
    this.state = onChange(this.state, this.stateHook.bind(this));
    this.setTitle('Anime search');
  }

  destroy() {
    this.requestId++;
    this.abortController?.abort();
    this.abortController = null;
    onChange.unsubscribe(this.appState);
    onChange.unsubscribe(this.state);
  }

  appStateHook(path) {
    if (path === 'favorites') {
      this.render();
    }
  }

  async stateHook(path) {
    if (path === 'searchQuery') {
      if (this.state.currentPage !== 1) {
        this.state.currentPage = 1;
      } else {
        await this.loadCurrentPage();
      }
      return;
    }

    if (path === 'currentPage') {
      await this.loadCurrentPage();
      return;
    }

    if (
      path === 'list' ||
      path === 'loading' ||
      path === 'error' ||
      path === 'hasNextPage'
    ) {
      this.render();
    }
  }

  async loadCurrentPage() {
    const requestId = ++this.requestId;

    this.abortController?.abort();
    this.abortController = null;

    const query = this.state.searchQuery.trim();
    if (query.length < 2) {
      this.state.list = [];
      this.state.hasNextPage = false;
      this.state.error = null;
      this.state.loading = false;
      return;
    }

    const controller = new AbortController();
    this.abortController = controller;

    this.state.loading = true;
    this.state.error = null;

    try {
      const data = await anilistRequest(
        SEARCH_ANIME_QUERY,
        {
          search: query,
          page: this.state.currentPage,
          perPage: this.state.perPage,
        },
        controller.signal
      );

      if (requestId !== this.requestId) {
        return;
      }

      this.state.list = data.Page.media;
      this.state.hasNextPage = data.Page.pageInfo.hasNextPage;
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      if (requestId !== this.requestId) {
        return;
      }
      console.error('Error loading anime:', error);
      this.state.error = error.message;
      this.state.list = [];
      this.state.hasNextPage = false;
    } finally {
      if (requestId === this.requestId) {
        this.state.loading = false;
        this.abortController = null;
      }
    }
  }

  render() {
    const main = document.createElement('div');
    main.innerHTML = `
      <h1>Anime search</h1>
    `;
    main.append(new Search(this.state).render());
    main.append(new CardList(this.appState, this.state).render());
    if (this.state.searchQuery.trim() && this.state.list.length) {
      main.append(new Pagination(this.state).render());
    }
    this.app.innerHTML = '';
    this.app.append(main);
    this.renderHeader();
  }

  renderHeader() {
    const header = new Header(this.appState).render();
    this.app.prepend(header);
  }
}
