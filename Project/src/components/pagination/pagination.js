import { DivComponent } from '../../common/div-component.js';
import './pagination.css';

export class Pagination extends DivComponent {
  constructor(state) {
    super();
    this.state = state;
  }

  render() {
    this.el.classList.add('pagination');
    this.el.innerHTML = `
      <button
        class="pagination__button"
        data-action="prev"
        ${this.state.currentPage === 1 ? 'disabled' : ''}>Previous</button>
      <span class="pagination__page">
        ${this.state.currentPage}
      </span>
      <button
        class="pagination__button"
        data-action="next"
        ${!this.state.hasNextPage ? 'disabled' : ''}>Next</button>
    `;

    this.el
      .querySelector('[data-action="prev"]')
      .addEventListener('click', () => {
        if (this.state.currentPage > 1) {
          this.state.currentPage--;
        }
      });

    this.el
      .querySelector('[data-action="next"]')
      .addEventListener('click', () => {
        if (this.state.hasNextPage) {
          this.state.currentPage++;
        }
      });

    return this.el;
  }
}
