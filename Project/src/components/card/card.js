import { DivComponent } from '../../common/div-component';
import './card.css';

export class Card extends DivComponent {
  constructor(appState, cardState) {
    super();
    this.appState = appState;
    this.cardState = cardState;
  }

  #addToFavorites() {
    this.appState.favorites.push(this.cardState);
  }

  #deleteFromFavorites() {
    this.appState.favorites = this.appState.favorites.filter(
      (anime) => anime.id !== this.cardState.id
    );
  }

  render() {
    this.el.classList.add('card');
    const existInFavorites = this.appState.favorites.find(
      (anime) => anime.id === this.cardState.id
    );

    const title =
      this.cardState.title.english ||
      this.cardState.title.romaji ||
      'Title is not specified';
    const cover = this.cardState.coverImage?.large;

    this.el.innerHTML = `
      <div class="card__image">
        ${cover ? `<img src="${cover}" alt="${title}" />` : '<div>No cover</div>'}
      </div>
      <div class="card__info">
        <div class="card__tag">
          ${this.cardState.genres?.[0] || 'Genres are not specified'}
        </div>
        <div class="card__name">
          ${title}
        </div>
        <div class="card__author">
          ${this.cardState.format || 'Format not specified'}
          ${
            this.cardState.episodes
              ? ` • ${this.cardState.episodes} episodes`
              : ''
          }
        </div>
        <div class="card__footer">
          <button class="button__add ${existInFavorites ? 'button__active' : ''}">
            <img src="${
              existInFavorites
                ? '/static/favorites.svg'
                : '/static/favorites-white.svg'
            }" />
          </button>
        </div>
      </div>
    `;

    this.el.querySelector('button').addEventListener('click', (event) => {
      event.stopPropagation();

      if (existInFavorites) {
        this.#deleteFromFavorites();
      } else {
        this.#addToFavorites();
      }
    });

    this.el.addEventListener('click', () => {
      location.hash = `#anime/${this.cardState.id}`;
    });

    return this.el;
  }
}
