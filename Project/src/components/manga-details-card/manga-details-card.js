import { DivComponent } from '../../common/div-component.js';
import './manga-details-card.css';

export class MangaDetailsCard extends DivComponent {
  constructor(appState, anime) {
    super();
    this.appState = appState;
    this.anime = anime;
  }

  #addToFavorites() {
    this.appState.favorites.push(this.anime);
  }

  #deleteFromFavorites() {
    this.appState.favorites = this.appState.favorites.filter(
      (item) => item.id !== this.anime.id
    );
  }

  render() {
    this.el.classList.add('manga-details-card');

    const isFavorite = this.appState.favorites.some(
      (item) => item.id === this.anime.id
    );

    const title =
      this.anime.title?.english ||
      this.anime.title?.romaji ||
      this.anime.title?.native ||
      'Title is not specified';
    const cover =
      this.anime.coverImage?.extraLarge || this.anime.coverImage?.large;
    const studios =
      this.anime.studios?.nodes?.map((studio) => studio.name).join(', ') ||
      'Unknown';
    const genres = this.anime.genres?.join(', ') || 'Unknown';
    const year = this.anime.startDate?.year ?? 'Unknown';
    const episodes = this.anime.episodes ?? 'Unknown';

    this.el.innerHTML = `
      <div class="manga-details-card__image">
        ${
          cover
            ? `<img src="${cover}" alt="${title}" />`
            : '<div>No cover available</div>'
        }
      </div>
      <div class="manga-details-card__info">
        <div class="manga-details-card__item">
          <span>Studio:</span>
          ${studios}
        </div>
        <div class="manga-details-card__item">
          <span>Genres:</span>
          ${genres}
        </div>
        <div class="manga-details-card__item">
          <span>Release year:</span>
          ${year}
        </div>
        <div class="manga-details-card__item">
          <span>Episodes:</span>
          ${episodes}
        </div>
        <button class="manga-details-card__button">
          ${isFavorite ? 'Remove from favorites' : 'To favorites'}
        </button>
      </div>
    `;

    this.el.querySelector('button').addEventListener('click', () => {
      if (isFavorite) {
        this.#deleteFromFavorites();
      } else {
        this.#addToFavorites();
      }
    });

    return this.el;
  }
}
