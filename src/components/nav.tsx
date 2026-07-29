"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Gavel,
  Home,
  ListTodo,
  Scale,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

const items: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: "/", label: "Painel", icon: Home },
  { href: "/audiencias", label: "Audiências", icon: Gavel },
  { href: "/pendencias", label: "Pendências", icon: ListTodo },
  { href: "/processos", label: "Processos", icon: Scale },
  { href: "/prazos", label: "Prazos", icon: CalendarDays },
  { href: "/aniversariantes", label: "Aniversários", icon: Users },
  { href: "/inspiracao", label: "Inspiração", icon: Sparkles },
];

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação principal" className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 text-[0.78rem] font-medium tracking-wide transition",
              active
                ? "bg-gold/15 text-gold ring-1 ring-inset ring-gold/40"
                : "text-quiet hover:bg-panel-soft hover:text-paper",
            )}
          >
            <Icon size={16} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
