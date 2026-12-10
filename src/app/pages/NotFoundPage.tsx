import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="page-shell py-20">
      <p className="mb-3 text-[10px] font-semibold uppercase text-berry">Page not found</p>
      <h1 className="display-title text-[48px]">This page isn’t here.</h1>
      <Link className="mt-5 inline-block text-sm underline underline-offset-4" to="/">Return to the collection</Link>
    </section>
  );
}