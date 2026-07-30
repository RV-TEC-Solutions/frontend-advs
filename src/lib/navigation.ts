import {
  CalendarDays,
  Gavel,
  Home,
  Landmark,
  ListTodo,
  Scale,
  Sparkles,
  Users,
} from "lucide-react";

export const routes = [
  { href: "/", label: "Painel", section: "Painel", index: "01", icon: Home },
  {
    href: "/audiencias",
    label: "Audiências",
    section: "Audiências",
    index: "02",
    icon: Gavel,
  },
  {
    href: "/prazos",
    label: "Prazos",
    section: "Prazos",
    index: "03",
    icon: CalendarDays,
  },
  {
    href: "/pendencias",
    label: "Pendências",
    section: "Pendências",
    index: "04",
    icon: ListTodo,
  },
  {
    href: "/processos",
    label: "Processos",
    section: "Processos",
    index: "05",
    icon: Scale,
  },
  {
    href: "/aniversariantes",
    label: "Aniversários",
    section: "Aniversariantes",
    index: "06",
    icon: Users,
  },
  {
    href: "/inspiracao",
    label: "Inspiração",
    section: "Inspiração",
    index: "07",
    icon: Sparkles,
  },
  {
    href: "/institucional",
    label: "Institucional",
    section: "Missão & Valores",
    index: "08",
    icon: Landmark,
  },
] as const;

export type AppRoute = (typeof routes)[number];

export function getRouteByPath(pathname: string): AppRoute {
  return routes.find((route) => route.href === pathname) ?? routes[0];
}

export function getNextRoute(pathname: string): AppRoute {
  const current = routes.findIndex((route) => route.href === pathname);
  return routes[(current + 1 + routes.length) % routes.length];
}

export function getPreviousRoute(pathname: string): AppRoute {
  const current = routes.findIndex((route) => route.href === pathname);
  return routes[(current - 1 + routes.length) % routes.length];
}
