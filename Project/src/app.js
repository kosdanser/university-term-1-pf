import { DetailsView } from './views/details/details.js';
import { FavoritesView } from './views/favorites/favorites.js';
import { MainView } from './views/main/main.js';

class App {
  routes = [
    { path: '', view: MainView },
    { path: '#favorites', view: FavoritesView },
    { path: '#anime', view: DetailsView },
  ];
  appState = {
    favorites: [],
  };

  constructor() {
    window.addEventListener('hashchange', this.route.bind(this));
    this.route();
  }

  route() {
    if (this.currentView) {
      this.currentView.destroy();
    }

    const detailsMatch = location.hash.match(/^#anime\/(\d+)$/);
    let view;

    if (detailsMatch) {
      view = new DetailsView(this.appState, Number(detailsMatch[1]));
    } else {
      const route = this.routes.find((r) => r.path === location.hash);

      view = new (route?.view || MainView)(this.appState);
    }

    this.currentView = view;
    this.currentView.render();
  }
}

new App();
