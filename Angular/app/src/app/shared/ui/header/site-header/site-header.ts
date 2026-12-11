<header class="topbar">
  <div class="page-width topbar-inner">
    <a class="brand" routerLink="/" aria-label="JLT MANGA, accueil">
      <span class="brand-mark" aria-hidden="true">JLT</span>
      <span>MANGA</span>
    </a>

    <nav aria-label="Navigation principale">
      <a [routerLink]="routes.CATALOGUE">Catalogue</a>
      <a [routerLink]="routes.A_PARAITRE">À paraître</a>
      <a [routerLink]="routes.COFFRETS">Coffrets</a>
    </nav>

    <div class="user-area">
      @if (isLoggedIn()) {
        <a class="account" [routerLink]="routes.AUTHENTICATED" [attr.aria-label]="'Mon compte (' + displayName() + ')'">
          <span class="avatar" aria-hidden="true">{{ initial() }}</span>
          <span class="account-name">{{ displayName() }}</span>
        </a>
      } @else {
        <a class="account" [routerLink]="routes.PUBLIC">Se connecter <span aria-hidden="true">→</span></a>
      }
    </div>
  </div>
</header>
