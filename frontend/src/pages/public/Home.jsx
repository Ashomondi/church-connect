import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <div className="rounded-3xl bg-indigo-700 px-8 py-16 text-white">
        <p className="mb-3 font-semibold text-indigo-200">Welcome to Church Connect</p>
        <h1 className="max-w-2xl text-4xl font-bold md:text-5xl">One church. Every branch. Connected.</h1>
        <p className="mt-5 max-w-xl text-lg text-indigo-100">Discover branches, upcoming events, announcements, and sermons across the church.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="rounded-lg bg-white px-5 py-3 font-semibold text-indigo-700" to="/calendar">View Calendar</Link>
          <Link className="rounded-lg border border-indigo-300 px-5 py-3 font-semibold" to="/sermons">Browse Sermons</Link>
        </div>
      </div>
    </section>
  )
}
