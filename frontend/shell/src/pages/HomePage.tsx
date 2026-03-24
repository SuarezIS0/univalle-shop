import { Link } from 'react-router-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import '../styles/home.css'

export function HomePage() {
  useScrollReveal()

  return (
    <div className="page-home">
      {/* ——— HERO ——— */}
      <section className="hero">
        <div className="hero__content">
          <div className="reveal">
            <div className="hero__eyebrow">
              Solo @correounivalle.edu.co
            </div>
            <h1 className="hero__title">
              La tienda oficial de la comunidad <em>Univalle</em>
            </h1>
            <p className="hero__lead">
              Productos institucionales, pedidos trazables y una experiencia
              de compra diseñada exclusivamente para estudiantes, docentes y
              administrativos de la Universidad del Valle.
            </p>
            <div className="hero__cta">
              <Link to="/tienda" className="btn-primary btn-primary--xl">
                Explorar tienda →
              </Link>
              <Link to="/registro" className="btn-ghost btn-ghost--xl">
                Crear cuenta
              </Link>
            </div>
            <div className="hero__stats">
              <div>
                <div className="hero__stat-value">24/7</div>
                <div className="hero__stat-label">Catálogo en línea</div>
              </div>
              <div>
                <div className="hero__stat-value">100%</div>
                <div className="hero__stat-label">Comunidad Univalle</div>
              </div>
              <div>
                <div className="hero__stat-value">4</div>
                <div className="hero__stat-label">Microservicios</div>
              </div>
            </div>
          </div>

          <div className="hero__visual reveal" style={{ transitionDelay: '0.12s' }}>
            <img
              className="hero__img"
              src="https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1200&auto=format&fit=crop"
              alt="Campus universitario"
            />
            <div className="glass hero__float">
              <span className="hero__float-dot" />
              Catálogo activo · 4 microservicios
            </div>
          </div>
        </div>
      </section>

      <hr className="section-divider container" />

      {/* ——— CATEGORÍAS ——— */}
      <section className="section-dark">
        <div className="container">
          <div className="section-label reveal">Explorar por categoría</div>
          <h2 className="section-title reveal">Categorías</h2>
          <p className="section-subtitle section-subtitle--muted-dark reveal">
            Todo lo que necesitas para tu vida universitaria.
          </p>
        </div>
        <div className="cat-grid">
          {[
            ['Ropa institucional', 'Sudaderas, camisetas, chaquetas'],
            ['Accesorios', 'Gorras, tulas, mugs, termos'],
            ['Papelería', 'Agendas, cuadernos, kits'],
            ['Tecnología', 'USB, audífonos, cargadores'],
            ['Libros', 'Textos y guías académicas'],
            ['Especiales', 'Edición limitada'],
          ].map(([name, sub], i) => (
            <Link
              key={name}
              to="/tienda"
              className="cat-item reveal"
              style={{ transitionDelay: `${i * 0.06}s`, textDecoration: 'none' }}
            >
              <h3 className="cat-item__name">{name}</h3>
              <span className="cat-item__count">{sub}</span>
            </Link>
          ))}
        </div>
      </section>

      <hr className="section-divider container" />

      {/* ——— FEATURES ——— */}
      <section className="section-dark">
        <div className="container">
          <div className="section-label reveal" style={{ textAlign: 'center', justifyContent: 'center' }}>
            ¿Por qué UniShop?
          </div>
          <h2 className="section-title section-title--center reveal">
            Lo que nos hace únicos
          </h2>
          <p className="section-subtitle section-subtitle--muted-dark section-subtitle--center reveal">
            Arquitectura moderna detrás de una interfaz directa.
          </p>
        </div>
        <div className="glass-grid">
          {[
            ['🔒', 'Acceso verificado', 'Solo personas vinculadas a la Universidad del Valle.'],
            ['🛒', 'Compra integrada', 'Carrito, pedidos y pagos en un flujo claro y rápido.'],
            ['📦', 'Historial completo', 'Revisa tus pedidos, estados y detalles desde tu cuenta.'],
            ['⚡', 'Microservicios', 'Users, catalog, orders y payments como servicios independientes.'],
            ['🌐', 'API Gateway', 'Un solo punto de entrada. Sin CORS, sin puertos múltiples.'],
            ['💳', 'Pagos integrados', 'Servicio de pagos conectado al flujo de pedidos.'],
          ].map(([icon, title, desc], i) => (
            <div
              key={title}
              className="glass-card reveal"
              style={{ transitionDelay: `${i * 0.06}s` }}
            >
              <div className="glass-card__icon" aria-hidden>{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ——— CTA ——— */}
      <section className="cta-section">
        <div className="cta-card glass reveal">
          <h2>¿Listo para explorar la tienda?</h2>
          <p>
            Regístrate con tu correo institucional y accede al catálogo
            completo de productos Univalle.
          </p>
          <div className="cta-btn-group">
            <Link to="/registro" className="btn-primary btn-primary--xl">
              Crear cuenta
            </Link>
            <Link to="/iniciar-sesion" className="btn-ghost btn-ghost--xl">
              Iniciar sesión
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
