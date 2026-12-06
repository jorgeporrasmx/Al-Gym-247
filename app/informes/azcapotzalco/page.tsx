import type { Metadata } from 'next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { AzcapInformationForm } from '@/components/azcap-information-form'

export const metadata: Metadata = {
  title: 'Solicita informes | Al Gym Azcapotzalco',
  description: 'Deja tus datos para recibir informes de Al Gym Azcapotzalco.',
  alternates: { canonical: '/informes/azcapotzalco' },
  robots: { index: false, follow: true },
}

export default function InformationPage() {
  return <div className="flex min-h-screen flex-col bg-gray-50">
    <Header />
    <main className="container mx-auto grid max-w-5xl flex-1 gap-9 px-4 py-12 md:grid-cols-2 md:gap-14 md:py-20">
      <div className="md:pt-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Al Gym Azcapotzalco</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight text-gray-900 md:text-5xl">Da el primer paso, a tu ritmo</h1>
        <p className="mt-6 text-lg leading-relaxed text-gray-600">Cuéntanos cómo contactarte. Nuestro equipo te ayudará con la información que necesitas para empezar.</p>
        <a href="/ubicaciones/azcapotzalco" className="mt-7 inline-block font-semibold text-gray-700 underline underline-offset-4">Ver ubicación y servicios</a>
      </div>
      <AzcapInformationForm />
    </main>
    <Footer />
  </div>
}
