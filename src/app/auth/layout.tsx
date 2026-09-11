import SiteNav from '@/components/SiteNav'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      {/* Navy blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] bg-blue-700/20 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-blue-900/25 rounded-full blur-[130px]" />
        <div className="absolute top-[35%] left-[45%] w-[25%] h-[30%] bg-blue-600/10 rounded-full blur-[100px]" />
      </div>

      <SiteNav back />

      <div className="relative z-10">{children}</div>
    </div>
  )
}
