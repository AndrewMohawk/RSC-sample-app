import { DeepStack, resolveDepth } from "./stack";

export default async function DeepStackPage({
  searchParams,
}: {
  searchParams?: Promise<{ depth?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const depth = resolveDepth(params.depth);
  return (
    <div>
      <DeepStack depth={depth} />
    </div>
  );
}
