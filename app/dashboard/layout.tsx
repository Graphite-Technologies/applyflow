import { AppSidebar } from '@/components/layout/app-sidebar'
import { TopBar } from '@/components/layout/top-bar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppStoreProvider } from '@/lib/store'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppStoreProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0 bg-background">
          <TopBar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </AppStoreProvider>
  )
}
