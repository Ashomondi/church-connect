import PageHeader from './PageHeader'

export default function PlaceholderPage({ title, description }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <PageHeader title={title} description={description} />
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        This section is ready for implementation.
      </div>
    </section>
  )
}
