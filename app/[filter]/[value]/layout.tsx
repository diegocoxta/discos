import Container from "@/components/Container";
import SiteHeader from "@/components/SiteHeader";
import Library from "@/components/Library";
import Footer from "@/components/Footer";

import { getFolders } from "@/lib/discogs";

export default async function FilterLayoutPage({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ filter: string; value: string }>;
}>) {
  const { filter, value } = await params;
  const folders = await getFolders();

  return (
    <Container>
      <SiteHeader />
      <Library folders={folders.folders} current={`/${filter}/${value}`}>
        {children}
      </Library>
      <Footer />
    </Container>
  );
}
