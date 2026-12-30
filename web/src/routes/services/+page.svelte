<script lang="ts">
  import AgencyChrome from '$lib/components/agency/AgencyChrome.svelte';
  import ProjectEstimator from '$lib/components/agency/ProjectEstimator.svelte';
  import styles from '$lib/components/agency/AgencyContent.module.css';
  import { AGENCY_CONTACT, agencyJsonLd, agencyServices } from '$lib/data/agency-content';
</script>

<svelte:head>
  <title>Services — Web Rehab STL</title>
  <meta
    name="description"
    content="Website audits, repairs, rebuilds, local-search setup, booking and payment flows, and custom web apps for St. Louis small businesses."
  />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href={`${AGENCY_CONTACT.url}/services`} />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Services — Web Rehab STL" />
  <meta
    property="og:description"
    content="Audit, repair, rebuild, local search, booking, and custom apps for St. Louis businesses."
  />
  <meta property="og:url" content={`${AGENCY_CONTACT.url}/services`} />
  <meta property="og:image" content={`${AGENCY_CONTACT.url}/brand/og.png`} />
  <script type="application/ld+json">
    {JSON.stringify(agencyJsonLd())}
  </script>
</svelte:head>

<AgencyChrome current="/services">
  <section class={styles.hero}>
    <div class={styles.shell}>
      <div class={styles.heroInner}>
        <p class={styles.eyebrow}>Services</p>
        <h1 class={styles.title}>Fix the site, or build the one you should have had.</h1>
        <p class={styles.lede}>
          Start with a measured checkup, then choose the smallest job that
          actually solves the problem. Repair before rebuild, rebuild before
          custom software.
        </p>
        <div class={styles.actions}>
          <a class={styles.button} data-button="primary" href="/#checkup">Get the free checkup</a>
          <a class={styles.buttonGhost} data-button="ghost" href={`tel:${AGENCY_CONTACT.phone}`}>
            Call {AGENCY_CONTACT.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  </section>

  <section class={styles.section}>
    <div class={styles.shell}>
      <ol class={styles.serviceRows}>
        {#each agencyServices as service, index (service.slug)}
          <li>
            <span class={styles.serviceNum}>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <p class={styles.cardLabel}>{service.shortName}</p>
              <h2 class={styles.cardTitle}><a href={`/services/${service.slug}`}>{service.name}</a></h2>
              <p class={styles.cardText}>{service.summary}</p>
              <p class={styles.cardText}><strong>Who it is for:</strong> {service.audience}</p>
            </div>
          </li>
        {/each}
      </ol>
    </div>
  </section>

  <section class={`${styles.section} ${styles.sectionAlt}`} id="estimate">
    <div class={styles.shell}>
      <h2 class={styles.sectionTitle}>Four questions and I will tell you roughly where you land.</h2>
      <p class={styles.sectionNote}>
        No email, no phone number, nothing saved. It just tells you roughly what this costs.
        A new site starts at $1,200. Repairing one that already exists is typically $900–$1,600.
        Bookings, accounts, quotes and payments are quoted separately.
      </p>
      <div class={styles.estimatorWrap}>
        <ProjectEstimator />
      </div>
      <p class={styles.sectionNote}>
        The estimate is for the work, not for made-up revenue, traffic or conversions.
        The real number comes after I have looked at your site.
      </p>
    </div>
  </section>

  <section class={styles.section}>
    <div class={styles.shell}>
      <div class={styles.contactBand}>
        <div>
          <h2>Not sure which one you need?</h2>
          <p>The free checkup tells you, without a sales call first.</p>
        </div>
        <div class={styles.actions}>
          <a class={styles.button} data-button="primary" href="/#checkup">Request the free checkup</a>
          <a class={styles.buttonGhost} data-button="ghost" href={`mailto:${AGENCY_CONTACT.email}`}>
            {AGENCY_CONTACT.email}
          </a>
        </div>
      </div>
    </div>
  </section>
</AgencyChrome>
