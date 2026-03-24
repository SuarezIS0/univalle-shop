# Guía de estilos (CSS separado)

Los estilos **no** viven dentro de los componentes `.tsx`. Cada pantalla o bloque importa sus hojas desde `src/styles/`.

## Archivos

| Archivo | Uso |
|--------|-----|
| `src/styles/variables.css` | Colores, tipografía, espaciados, gradientes. **Empieza aquí** si otra IA o diseñador cambia el look. |
| `src/styles/motion.css` | Animaciones suaves (hero, logo); respeta `prefers-reduced-motion`. |
| `src/styles/layout.css` | Cabecera, pie, navegación, botones globales del shell. |
| `src/styles/home.css` | Página de inicio (`HomePage`). |
| `src/styles/auth.css` | Login y registro (`LoginPage`, `RegisterPage`). Incluye alertas reutilizables. |
| `src/styles/catalog.css` | Tienda / catálogo (`CatalogPage`). |
| `src/styles/cart.css` | Carrito (`CartPage`). |
| `src/styles/dashboard.css` | Cuenta: layout lateral + resumen (`AccountLayout`, `DashboardPage`). |
| `src/styles/orders.css` | Historial de pedidos (`OrdersPage`). |
| `src/index.css` | Reset + fuentes (**DM Sans** + **Syne** en títulos) + `variables.css` + `motion.css`. |

## Páginas (TSX)

- `src/pages/HomePage.tsx` → `home.css`
- `src/pages/LoginPage.tsx` / `RegisterPage.tsx` → `auth.css`
- `src/pages/CatalogPage.tsx` → `auth.css` + `catalog.css` (alertas + grid)
- `src/pages/CartPage.tsx` → `auth.css` + `cart.css`
- `src/components/AccountLayout.tsx` / `src/pages/DashboardPage.tsx` → `dashboard.css`
- `src/pages/OrdersPage.tsx` → `dashboard.css` + `orders.css`
- `src/components/AppLayout.tsx` → `layout.css`

Para cambiar solo el diseño: edita los `.css` correspondientes; la lógica en `.tsx` puede quedar igual.
