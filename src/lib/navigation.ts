import {
  CalendarDays,
  Cake,
  FileClock,
  Gavel,
  Landmark,
  LayoutDashboard,
  Quote,
  Scale,
  Users,
} from "lucide-react";

export const routes = [
  { href: "/", label: "Painel", section: "Painel", index: "01", icon: LayoutDashboard },
  { href: "/audiencias", label: "Audiências", section: "Audiências", index: "02", icon: Gavel },
  { href: "/prazos", label: "Prazos", section: "Prazos", index: "03", icon: CalendarDays },
  { href: "/pendencias", label: "Pendências", section: "Pendências", index: "04", icon: FileClock },
  {
    href: "/responsaveis",
    label: "Responsáveis",
    section: "Responsáveis",
    index: "05",
    icon: Users,
  },
  { href: "/processos", label: "Processos", section: "Processos", index: "06", icon: Scale },
  {
    href: "/aniversariantes",
    label: "Felicitações",
    section: "Felicitações",
    index: "07",
    icon: Cake,
  },
  { href: "/inspiracao", label: "Inspiração", section: "Inspiração", index: "08", icon: Quote },
  {
    href: "/institucional",
    label: "Institucional",
    section: "Institucional",
    index: "09",
    icon: Landmark,
  },
] as const;

export type AppRoute = (typeof routes)[number];

export function getRouteByPath(pathname: string): AppRoute {
  const normalizedPath = pathname.startsWith("/processos/") ? "/processos" : pathname;
  return routes.find((route) => route.href === normalizedPath) ?? routes[0];
}

export function getNextRoute(pathname: string): AppRoute {
  const current = routes.findIndex((route) => route.href === getRouteByPath(pathname).href);
  return routes[(current + 1 + routes.length) % routes.length];
}

export function getPreviousRoute(pathname: string): AppRoute {
  const current = routes.findIndex((route) => route.href === getRouteByPath(pathname).href);
  return routes[(current - 1 + routes.length) % routes.length];
}

export const operationalRoutes = routes.filter((route) => route.href !== "/inspiracao");
