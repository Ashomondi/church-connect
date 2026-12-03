export default function PageHeader({ title, description }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-slate-600">{description}</p>}
    </header>
  )
}
