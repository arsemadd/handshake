import { createClient } from "@/lib/supabase/server"

const AppRootLayout = async ({ children }: { children: React.ReactNode }) => {
  const supabase = await createClient()
  await supabase.auth.getUser()
  return children
}

export default AppRootLayout
