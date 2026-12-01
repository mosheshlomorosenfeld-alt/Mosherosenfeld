import type { Metadata } from 'next';
import { PageHeader } from '../../components/PageHeader';
import { Placeholder } from '../../components/Placeholder';
import { site } from '../../data/site';

export const metadata: Metadata = { title: 'Merch — Moshe Rosenfeld' };

const products = ['Mind Games tee', 'Logo hoodie', 'Cap', 'Tote bag', 'Poster', 'Sticker pack'];

export default function MerchPage() {
  return (
    <div className="page">
      <PageHeader title="Merch" intro="Wear the music. Every order ships from the official store." />
      <section className="page-block" aria-label="Products">
        <ul className="grid-3 products">
          {products.map((p) => (
            <li key={p}>
              <Placeholder label="Product photo" hint="Square, on a plain background." ratio="1" />
              <h2 className="product-name">{p}</h2>
              <p className="product-price">$00</p>
            </li>
          ))}
        </ul>
        <p className="page-cta">
          {site.merch ? (
            <a className="btn btn-red" href={site.merch} target="_blank" rel="noreferrer">
              Shop the full store
            </a>
          ) : (
            <span className="placeholder-inline">Add your Printify store link in src/data/site.ts to turn on the shop button.</span>
          )}
        </p>
      </section>
    </div>
  );
}
