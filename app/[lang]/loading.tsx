import Container from "@/components/Container";
import Library from "@/components/Library";
import { VinylListSkeleton } from "@/components/VinylList";

// The home page, the wishlist and the about page render Library themselves,
// so this fallback brings its own to keep the sidebar and the tab bar on
// screen.
export default function RootLoading() {
  return (
    <Container>
      <Library>
        <VinylListSkeleton />
      </Library>
    </Container>
  );
}
