export default function AppHeader({ user, page, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#beranda" aria-label="HikeMate beranda">
          <span className="brand-mark" aria-hidden="true">▲</span>
          <span>HikeMate</span>
        </a>
        <nav className="nav-links account-nav" aria-label="Navigasi utama">
          <a href="#beranda">Beranda</a>
          <a href="#daftar-gunung">Daftar Gunung</a>
          {user && <a href="#tambah-gunung">Tambah Gunung</a>}
          {user ? (
            <>
              <span className="account-name">Masuk sebagai {user.name}</span>
              <button className="text-button" type="button" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <>
              <a href="#login" aria-current={page === "login" ? "page" : undefined}>Login</a>
              <a href="#register" aria-current={page === "register" ? "page" : undefined}>Register</a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
