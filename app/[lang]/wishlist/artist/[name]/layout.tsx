import Container from "@/components/Container";
import Library from "@/components/Library";

import { createWishlistArtistLink } from "@/lib/utils";

export default async function WishlistArtistLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ name: string }>;
}>) {
  const { name } = await params;

  return (
    <Container>
      <Library current={createWishlistArtistLink(name)}>{children}</Library>
    </Container>
  );
}
