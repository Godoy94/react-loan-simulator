import { NavLink, Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <div className="app">
      <header className="header">
        <div className="container header__inner">
          <NavLink to="/" className="brand">
            <span className="brand__logo" aria-hidden="true">
              ∑
            </span>
            <span>
              <span className="brand__title">SimulaFin</span>
              <br />
              <span className="brand__subtitle">Empréstimos e renegociação</span>
            </span>
          </NavLink>
          <nav className="nav" aria-label="Navegação principal">
            <NavLink to="/" end>
              Simulador
            </NavLink>
            <NavLink to="/comparacao">Price x SAC</NavLink>
            <NavLink to="/renegociacao">Renegociar dívida</NavLink>
          </nav>
        </div>
      </header>
      <Outlet />
      <footer className="footer">
        <div className="container">
          Simulação para fins educacionais. Os valores reais podem variar conforme tarifas, IOF e seguros cobrados pela instituição.
        </div>
      </footer>
    </div>
  )
}

interface PageHeroProps {
  title: string
  description: string
}

export function PageHero({ title, description }: PageHeroProps) {
  return (
    <section className="hero">
      <div className="container">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  )
}
