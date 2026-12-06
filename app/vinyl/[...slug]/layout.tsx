import Container from "@/components/Container";
import Library from "@/components/Library";

export default function FolderLayoutPage({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Container>
      <Library>{children}</Library>
    </Container>
  );
}
