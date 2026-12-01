import Link from "next/link";
import MaterialIcon from "@/components/MaterialIcon";
import {
  AnimatedSidebar,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarHeader,
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
  AnimatedSidebarRail,
  AnimatedSidebarTrigger,
} from "@/components/motion/animated-sidebar";
import SeletorSistema from "@/components/SeletorSistema";
import { obterDicionarioPainel } from "@/lib/sistema-locale";
import { TEMAS, lerTema } from "@/lib/yomadesk/tema";
import { definirTema } from "@/lib/yomadesk/tema-actions";
import { logout } from "@/app/yomapanel/actions";
import { bancoConfigurado, tabelaNaoExiste } from "@/lib/yomadesk/db";
import { visaoGeral } from "@/lib/yomadesk/queries";
import YomaDeskNav from "./YomaDeskNav";
import { version as versaoApp } from "../../../package.json";

// Contagens reais pros badges da sidebar — nunca números fictícios. Se o banco não
// estiver configurado ainda ou faltarem as tabelas, os badges somem (undefined).
async function contagens() {
  if (!bancoConfigurado) return {};
  try {
    const { totalClientes, faturasEmAberto } = await visaoGeral();
    return { clientes: totalClientes, faturas: faturasEmAberto.length };
  } catch (erro) {
    if (!tabelaNaoExiste(erro)) throw erro;
    return {};
  }
}

export default async function YomaDeskLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, t }, badges, tema] = await Promise.all([obterDicionarioPainel(), contagens(), lerTema()]);

  return (
    <>
      {/* Ícones "Material Symbols" — identidade "YomaDesk / Swiss Enterprise" dos
          mockups do YomaDeskV2, carregada só aqui (não no site público). App Router
          deduplica e hoisteia pro <head>, persistindo entre navegações client-side
          dentro deste layout — o aviso do eslint é sobre o Pages Router, não se aplica. */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
      />
      {tema === "v3" && (
        <>
          <style>{`.yomadesk-v3.vidro{--color-background:transparent;--color-foreground:#ffffff;--color-muted-foreground:rgba(255,255,255,.7);--color-muted:rgba(255,255,255,.08);--color-border:rgba(255,255,255,.18);--color-carmesim:#ffffff;--color-ring:#ffffff}.yomadesk-v3 .yomadesk-bg{position:fixed;inset:0;z-index:-1;background:url(/img/studio-sala.jpg) center/cover no-repeat;filter:blur(14px) brightness(.75);transform:scale(1.08)}.yomadesk-v3 .yomadesk-panel{background:rgba(15,20,32,.42)!important;backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.22)!important;box-shadow:0 8px 32px rgba(0,0,0,.25)}.yomadesk-v3 nav a,.yomadesk-v3 nav button{border-radius:9999px!important}.yomadesk-v3 .yomadesk-card{background:rgba(15,20,32,.42);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.2);border-radius:24px;color:#fff}`}</style>
          <div className="yomadesk-bg" aria-hidden="true" />
        </>
      )}
      <AnimatedSidebarProvider
        className={`vidro ${tema === "v3" ? "yomadesk-v3 bg-transparent" : "bg-vidro"} ${tema === "v1" ? "[--color-carmesim:#A89355] [--color-carmesim-escuro:#8A7742] [--color-ring:#A89355]" : ""}`}
      >
        <AnimatedSidebar
          ariaLabel={t.yomadesk.marca}
          panelClassName={tema === "v1" ? "border-r border-white/10 bg-[#1E2D44] shadow-[3px_0_12px_rgba(44,62,93,0.18)] [--color-foreground:#ffffff] [--color-muted-foreground:rgba(255,255,255,0.6)] [--color-muted:rgba(255,255,255,0.08)] [--color-border:rgba(255,255,255,0.1)]" : tema === "v3" ? "yomadesk-panel m-3 rounded-[32px] !h-[calc(100vh-24px)]" : "border-r border-black/[0.08] bg-white/65 backdrop-blur-[16px]"}
        >
          <AnimatedSidebarHeader>
            <div className="flex items-center justify-between gap-2 px-2 py-1">
              <div className="flex items-center gap-2.5">
                <span className={tema === "v1" ? "flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#A89355] bg-[#F5F6F8] text-[12px] font-black text-[#1E2D44]" : "flex size-8 shrink-0 items-center justify-center rounded-lg bg-carmesim text-white shadow-sm"}>
                  {tema === "v1" ? "Y" : <MaterialIcon name="widgets" filled className="text-[18px]" />}
                </span>
                <span className="flex min-w-0 flex-col leading-none group-data-[state=collapsed]/sidebar:hidden">
                  <span className={tema === "v1" ? "truncate text-[11px] font-black uppercase leading-[1.1] tracking-tighter text-white" : "truncate text-sm font-semibold text-foreground"}>{t.yomadesk.marca}</span>
                  <span className={tema === "v1" ? "truncate text-[7px] font-bold uppercase leading-[1.6] tracking-[2px] text-white/30" : "truncate text-[11px] text-muted-foreground"}>{t.yomadesk.marcaSubtitulo}</span>
                  {tema === "v1" && <span className="truncate text-[7px] font-bold uppercase leading-[1.6] tracking-[2px] text-[#A89355]">v{versaoApp}</span>}
                </span>
              </div>
              <Link
                href="/selecionar"
                title={t.trocarArea}
                className="text-muted-foreground transition-colors hover:text-foreground group-data-[state=collapsed]/sidebar:hidden"
              >
                <MaterialIcon name="apps" className="text-[18px]" />
              </Link>
            </div>
            <SeletorSistema atual={locale} label={t.sistemaEm} />
          </AnimatedSidebarHeader>
          <AnimatedSidebarContent>
            <YomaDeskNav rotulos={t.yomadesk.menu} badges={badges} />
          </AnimatedSidebarContent>
          <AnimatedSidebarFooter>
            <div className="flex items-center gap-2.5 rounded-xl px-3 py-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#A89355]">
                <MaterialIcon name="person" className="text-[18px]" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-white group-data-[state=collapsed]/sidebar:hidden">
                {t.equipe}
              </span>
              <form action={logout}>
                <button
                  type="submit"
                  title={t.sair}
                  className="shrink-0 text-muted-foreground transition-colors hover:text-foreground group-data-[state=collapsed]/sidebar:hidden"
                >
                  <MaterialIcon name="logout" className="text-[18px]" />
                </button>
              </form>
            </div>
            <form action={definirTema} className="flex flex-wrap items-center gap-1 px-3 pb-2 group-data-[state=collapsed]/sidebar:hidden">
              <span className="mr-1 text-[10px] text-muted-foreground">{t.temaVisual}</span>
              {TEMAS.map((v) => (
                <button
                  key={v}
                  type="submit"
                  name="tema"
                  value={v}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${tema === v ? "bg-carmesim text-white" : "bg-black/5 text-muted-foreground hover:text-foreground"}`}
                >
                  {v}
                </button>
              ))}
            </form>
            <span className="block px-3 pb-1 text-[10px] text-muted-foreground/70 group-data-[state=collapsed]/sidebar:hidden">
              v{versaoApp}
            </span>
          </AnimatedSidebarFooter>
          <AnimatedSidebarRail />
        </AnimatedSidebar>
        <AnimatedSidebarInset className="bg-transparent">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4 md:hidden">
            <AnimatedSidebarTrigger>
              <MaterialIcon name="menu" className="text-[18px]" />
            </AnimatedSidebarTrigger>
            <span className="text-sm font-medium text-foreground">{t.yomadesk.marca}</span>
            <Link href="/selecionar" title={t.trocarArea} className="ml-auto text-muted-foreground transition-colors hover:text-foreground">
              <MaterialIcon name="apps" className="text-[18px]" />
            </Link>
          </header>
          {children}
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
    </>
  );
}
