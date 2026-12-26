import Container from "@/components/Container";
import Library from "@/components/Library";

export default async function FilterLayoutPage({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ filter: string; value: string }>;
}>) {
  const { filter, value } = await params;

  return (
    <Container>
      <Library current={`/collection/${filter}/${value}`}>{children}</Library>
    </Container>
  );
}
