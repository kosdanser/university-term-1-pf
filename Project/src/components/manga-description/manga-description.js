import { DivComponent } from '../../common/div-component.js';
import './manga-description.css';

export class MangaDescription extends DivComponent {
  constructor(anime) {
    super();
    this.anime = anime;
  }

  render() {
    this.el.classList.add('manga-description');

    const description =
      this.anime.description || 'Description is not available.';
    const tags = (this.anime.tags || []).filter((tag) => !tag.isMediaSpoiler);

    this.el.innerHTML = `
      <section class="manga-description__section">
        <h2>Description</h2>
        <p class="manga-description__text">
          ${this.escapeHTML(description).replace(/\n/g, '<br>')}
        </p>
      </section>
      <section class="manga-description__section">
        <h2>Tags</h2>
        <div class="manga-description__tags">
          ${
            tags.length
              ? tags
                  .map(
                    (tag) => `
                      <span class="manga-description__tag">
                        ${this.escapeHTML(tag.name)}
                      </span>
                    `
                  )
                  .join('')
              : '<span>No tags available</span>'
          }
        </div>
      </section>
    `;

    return this.el;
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
