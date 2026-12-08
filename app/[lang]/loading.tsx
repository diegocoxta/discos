import Container from "@/components/Container";
import Library from "@/components/Library";
import { VinylListSkeleton } from "@/components/VinylList";

export default function RootLoading() {
  return (
    <Container>
      <Library>
        <VinylListSkeleton />
      </Library>
    </Container>
  );
}
