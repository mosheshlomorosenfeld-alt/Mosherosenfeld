import { Hero } from '../components/Hero';
import { Discography } from '../components/Discography';
import { ContactForm } from '../components/ContactForm';
import Link from 'next/link';
import { site, instagramUrl } from '../data/site';
import { Bandsintown } from '../components/Bandsintown';
import { InstagramHandles } from '../components/InstagramHandles';

const services = [
  ['Production', 'Pop and electronic records with live instruments and detailed arrangements.'],
  ['Songwriting', 'Hooks, toplines and lyrics written with you.'],
  ['Vocals', 'Coaching, comping, editing and vocal production.'],
  ['Artist development', 'From the first voice memo to a finished identity.'],
  ['Events', 'Music and sound for concerts, weddings and bar mitzvahs.'],
];

function Ext({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  );
}

export default function Page() {
  return (
    <>
        <div id="top">
          <Hero />
        </div>

        <Discography />

        <section id="merch" className="merch" aria-labelledby="merch-title">
          <div className="merch-inner">
            <h2 id="merch-title" className="title-1">
              Wear the music
            </h2>
            <div className="merch-side">
              <p>Tees, hoodies and more from the official Moshe Rosenfeld merch line.</p>
              {site.merch ? (
                <Ext href={site.merch} className="btn btn-navy">
                  Shop merch
                </Ext>
              ) : (
                <Link href="/merch/" className="btn btn-navy">
                  See the merch
                </Link>
              )}
            </div>
          </div>
        </section>

        <section id="live" className="section" aria-labelledby="live-title">
          <h2 id="live-title" className="title-2">
            Live
          </h2>
          <div className="dates">
            {site.bandsintown ? (
              <>
                <Bandsintown limit={3} />
                <p className="dates-more">
                  <Link href="/live/">All dates</Link>
                </p>
              </>
            ) : (
              <p className="dates-empty">No public dates announced yet. Follow on Instagram to hear first.</p>
            )}
            <div className="dates-book">
              <p>
                <strong>Book Moshe for your event.</strong> Concerts, weddings, bar mitzvahs and community events,
                with full music production from Rosenfeld Productions.
              </p>
              <Link href="/contact/" className="btn btn-red">
                Ask about a date
              </Link>
            </div>
          </div>
        </section>

        <section className="join" aria-labelledby="join-title">
          <div className="join-inner">
            <h2 id="join-title" className="title-1">
              Hear it first
            </h2>
            <p>New songs, studio clips and behind-the-scenes, before anywhere else.</p>
            <div className="join-actions">
              {site.whatsapp && (
                <Ext href={site.whatsapp} className="btn btn-cobalt">
                  Join the WhatsApp channel
                </Ext>
              )}
              {site.instagramAccounts.map((a, i) => (
                <Ext
                  key={a.handle}
                  href={instagramUrl(a.handle)}
                  className={`btn ${i === 0 && !site.whatsapp ? 'btn-cobalt' : 'btn-line'}`}
                >
                  Follow @{a.handle}
                </Ext>
              ))}
              <Ext href={site.tiktok} className="btn btn-line">
                TikTok
              </Ext>
            </div>
          </div>
        </section>

        <section id="studio" className="section studio" aria-labelledby="studio-title">
          <div className="studio-copy">
            <h2 id="studio-title" className="title-2">
              Work with me
            </h2>
            <p className="lede">
              I write, sing and produce modern Jewish pop, EDM and rave records out of TABC Studio 1600 in New
              Jersey. Through Rosenfeld Productions, I help other artists and events sound like that too, in the
              room or remotely.
            </p>
            <div className="studio-actions">
              <Link href="/contact/" className="btn btn-red">
                Start a project
              </Link>
              <Ext href={instagramUrl('rosenfeld_productions')} className="btn btn-line-dark">
                @rosenfeld_productions
              </Ext>
            </div>
          </div>
          <dl className="services">
            {services.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <ContactForm />
    </>
  );
}
