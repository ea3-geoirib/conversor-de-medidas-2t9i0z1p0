import { useEffect } from 'react'
import { AreasConverterSection } from '@/components/AreasConverterSection'
import { LengthConverterSection } from '@/components/LengthConverterSection'
import { AreaSumSection } from '@/components/AreaSumSection'
import { CoordinatesConverterSection } from '@/components/CoordinatesConverterSection'
import { ShareButtons } from '@/components/ShareButtons'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Ruler, Sparkles, MapPin, MoveHorizontal } from 'lucide-react'

export default function Index() {
  useEffect(() => {
    document.title = 'Conversor de Medidas | Áreas Agrárias e Coordenadas'
  }, [])

  return (
    <div className="min-h-dvh flex flex-col bg-gradient-to-b from-background via-background to-muted/20">
      {/* Header elegante e compacto */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="container max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <Ruler className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg tracking-tight block text-foreground leading-tight">
                Conversor de Medidas
              </span>
              <span className="text-[11px] sm:text-xs text-muted-foreground block leading-tight">
                Padrão Interior Paulista & Coordenadas
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <div className="flex-1 container max-w-4xl mx-auto px-3.5 sm:px-4 py-5 sm:py-8 space-y-6 sm:space-y-8">
        {/* Título de boas-vindas / Hero leve */}
        <section className="space-y-1.5 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Conversor de Áreas e Coordenadas
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            Cálculo bidirecional em tempo real para medidas rurais paulistas e conversão flexível de
            coordenadas geográficas para DMS (3 casas) e decimal (7 casas).
          </p>
        </section>

        {/* 1) SEÇÃO ÁREAS */}
        <section aria-label="Seção de Conversão de Áreas">
          <AreasConverterSection />
        </section>

        {/* 2) SEÇÃO COMPRIMENTO */}
        <section aria-label="Seção de Conversão de Comprimentos">
          <LengthConverterSection />
        </section>

        {/* 3) SEÇÃO SOMA DE ÁREAS */}
        <section aria-label="Seção de Soma de Áreas">
          <AreaSumSection />
        </section>

        {/* Divisor suave */}
        <div className="relative py-2" aria-hidden="true">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/60" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-3 text-muted-foreground font-medium flex items-center gap-1.5">
              <MoveHorizontal className="h-3.5 w-3.5 text-sky-500" />
              Georreferenciamento
            </span>
          </div>
        </div>

        {/* 2) SEÇÃO COORDENADAS */}
        <section aria-label="Seção de Conversão de Coordenadas">
          <CoordinatesConverterSection />
        </section>
      </div>

      {/* Rodapé limpo e informativo */}
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground mt-8 bg-muted/10">
        <div className="container max-w-4xl mx-auto px-4 space-y-1">
          <p className="font-medium text-foreground/80">
            Conversor de Medidas — Interior Paulista & Coordenadas
          </p>
          <p>
            Cálculos locais sem armazenamento • Alqueire paulista (24.200 m²) • Celamim (1.512,5 m²)
            • Precisão decimal de 7 casas
          </p>
          <div className="pt-2">
            <ShareButtons />
          </div>
        </div>
      </footer>
    </div>
  )
}
