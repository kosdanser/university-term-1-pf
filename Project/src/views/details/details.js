import { AbstractView } from '../../common/view.js';
import onChange from 'on-change';
import { Header } from '../../components/header/header.js';
import { DETAILS_QUERY, anilistRequest } from '../../services/anilist-api.js';
import { MangaDetailsCard } from '../../components/manga-details-card/manga-details-card.js';
import { MangaDescription } from '../../components/manga-description/manga-description.js';

export class DetailsView extends AbstractView {
  requestId = 0;
  abortController = null;
  state = {
    anime: null,
    loading: true,
    error: null,
  };

  constructor(appState, animeId) {
    super();
    this.appState = appState;
    this.animeId = animeId;
    this.appState = onChange(this.appState, this.appStateHook.bind(this));
    this.state = onChange(this.state, this.stateHook.bind(this));
    this.setTitle('Anime details');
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

  stateHook(path) {
    if (path === 'anime' || path === 'loading' || path === 'error') {
      this.render();
    }
  }

  async loadDetails() {
    const requestId = ++this.requestId;
    const controller = new AbortController();

    this.abortController?.abort();
    this.abortController = controller;

    try {
      const data = await anilistRequest(
        DETAILS_QUERY,
        {
          id: this.animeId,
        },
        controller.signal
      );
      if (requestId !== this.requestId) {
        return;
      }
      if (!data.Media) {
        throw new Error('Anime not found');
      }
      this.state.anime = data.Media;
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      if (requestId !== this.requestId) {
        return;
      }

      this.state.error = error.message;
    } finally {
      if (requestId === this.requestId) {
        this.state.loading = false;
        this.abortController = null;
      }
    }
  }

  render() {
    const main = document.createElement('main');
    main.classList.add('details');
    const title = this.state.anime
      ? this.state.anime.title?.english ||
        this.state.anime.title?.romaji ||
        this.state.anime.title?.native ||
        'Anime details'
      : 'Anime details';

    main.innerHTML = `
      <h1>${this.escapeHTML(title)}</h1>
    `;

    if (this.state.loading) {
      main.innerHTML += `<p>Loading...</p>`;
    } else if (this.state.error) {
      main.innerHTML += `<p class="details__error">${this.escapeHTML(this.state.error)}</p>`;
    } else if (this.state.anime) {
      main.append(
        new MangaDetailsCard(this.appState, this.state.anime).render()
      );
      main.append(new MangaDescription(this.state.anime).render());
    }

    this.app.innerHTML = '';
    this.app.append(main);
    this.renderHeader();

    if (
      !this.state.anime &&
      !this.state.error &&
      this.state.loading &&
      !this.abortController
    ) {
      this.loadDetails();
    }
  }

  renderHeader() {
    const header = new Header(this.appState).render();

    this.app.prepend(header);
  }

  escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      }[char];
    });
  }
}
