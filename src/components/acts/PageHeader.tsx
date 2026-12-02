import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
const logo = "/__l5e/assets-v1/2ffda937-3d9a-4ae1-8cb4-ea7448814ad2/actes-logo-white.png";
const logoBlack = "/__l5e/assets-v1/e6daaf54-3df9-4bd9-ad4b-bc588277dec7/actes-logo-black.png";
import { InstallButton } from "@/components/acts/InstallButton";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, image, children, compact, dense = false }: { title: string; subtitle?: string; image?: string; children?: ReactNode; compact?: boolean; dense?: boolean }) {
  return (
    <header className={cn("relative overflow-hidden pt-safe", dense ? "pb-3" : compact ? "pb-5" : "pb-8")}>
      {image ? (
        <>
          <img src={image} alt="" width={1280} height={832} className="absolute inset-0 h-full w-full object-cover opacity-70" />
          <div className="bg-hero-fade absolute inset-0" />
        </>
      ) : (
        <div className="bg-ambient absolute inset-0" />
      )}
      <div className="pointer-events-none absolute -top-20 left-[4%] h-56 w-1.5 rotate-[35deg] bg-gradient-red opacity-80" />
      <div className={cn("relative mx-auto", dense ? "max-w-3xl px-4" : "max-w-xl px-5")}>
        <div className={cn("flex items-center justify-between", dense ? "pt-2" : "pt-4")}>
          <img src={logo} alt="ACTES أكتس لأنظمة الطاقة وحلولها" width={505} height={218} className="h-10 w-auto logo-dark" /><img src={logoBlack} alt="ACTES أكتس لأنظمة الطاقة وحلولها" width={505} height={218} className="h-10 w-auto logo-light" />
          <div className="flex items-center gap-2">
            <InstallButton />
            <Link to="/" aria-label="الرئيسية" className={cn("flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium", dense ? "rounded-md border border-border bg-card" : "glass rounded-full")}>
              الرئيسية
              <ArrowRight className="h-4 w-4 rotate-180" />
            </Link>
          </div>
        </div>
        <div className={cn("animate-rise", dense ? "mt-3" : compact ? "mt-5" : "mt-10")}>
          <h1 className={cn("font-bold leading-tight", dense ? "text-xl" : "text-[1.7rem]")}>{title}</h1>
          {subtitle && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
