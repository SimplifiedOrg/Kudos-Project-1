export default function PageHeader({ title }: { title: string }) {
  return <h1 className="border-b border-stone-200 px-5 py-6 text-2xl font-bold tracking-tight">{title}</h1>;
}
