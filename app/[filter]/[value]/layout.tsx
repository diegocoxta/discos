import Container from "@/components/Container";
import SiteHeader from "@/components/SiteHeader";
import Library from "@/components/Library";
import Footer from "@/components/Footer";

import { getFolders } from "@/lib/discogs";

export default async function FilterLayoutPage({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const folders = await getFolders();

  return (
    <Container>
      <SiteHeader />
      <Library folders={folders.folders}>{children}</Library>
      <Footer />
    </Container>
  );
}
