import { AbstractView } from '../../common/view.js';
import onChange from 'on-change';
import { Header } from '../../components/header/header.js';
import { Search } from '../../components/search/search.js';
import { CardList } from '../../components/card-list/card-list.js';

export class MainView extends AbstractView {
  state = {
    list: [],
    numFound: 0,
    loading: false,
    searchQuery: undefined,
    offset: 0,
  };
  constructor(appState) {
    super();
    this.appState = appState;
    this.appState = onChange(this.appState, this.appStateHook.bind(this));
    this.state = onChange(this.state, this.stateHook.bind(this));
    this.setTitle('Book search');
  }

  destroy() {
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
      const query = this.state.searchQuery.trim();

      if (query.length < 3) {
        this.state.list = [];
        this.state.loading = false;
        return;
      }

      this.state.loading = true;

      try {
        const data = await this.loadList(query, this.state.offset);

        this.state.numFound = data.numFound;
        this.state.list = data.docs;
      } catch (error) {
        console.error('Error loading books:', error);
        this.state.list = [];
      } finally {
        this.state.loading = false;
      }
    }

    if (path === 'list' || path === 'loading') {
      this.render();
    }
  }

  async loadList(q, offset) {
    const params = new URLSearchParams({
      q: q,
      offset: offset,
    });

    const res = await fetch(`https://openlibrary.org/search.json?${params}`);

    if (!res.ok) {
      const error = await res.text();
      console.error('Server response:', error);
      throw new Error(`HTTP error: ${res.status}`);
    }

    return res.json();
  }

  render() {
    const main = document.createElement('div');
    main.innerHTML = `
      <h1>${this.state.numFound} books found</h1>
    `;
    main.append(new Search(this.state).render());
    main.append(new CardList(this.appState, this.state).render());
    this.app.innerHTML = '';
    this.app.append(main);
    this.renderHeader();
  }

  renderHeader() {
    const header = new Header(this.appState).render();
    this.app.prepend(header);
  }
}
