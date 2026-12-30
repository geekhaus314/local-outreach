<script lang="ts">
  import AgencyChrome from '$lib/components/agency/AgencyChrome.svelte';
  import styles from '$lib/components/agency/AgencyContent.module.css';
  import aboutStyles from './about.module.css';
  import { AGENCY_CONTACT, agencyJsonLd } from '$lib/data/agency-content';
  import { SERVICE_AREAS } from '$lib/data/estimator';
</script>

<svelte:head>
  <title>About — Web Rehab STL</title>
  <meta
    name="description"
    content="Jake Viefhaus is an independent software developer in Florissant, Missouri. Direct contact for St. Louis website repair and rebuilds."
  />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href={`${AGENCY_CONTACT.url}/about`} />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="About — Web Rehab STL" />
  <meta
    property="og:description"
    content="Jake Viefhaus, independent software developer in Florissant. Direct contact for St. Louis website repair."
  />
  <meta property="og:url" content={`${AGENCY_CONTACT.url}/about`} />
  <meta property="og:image" content={`${AGENCY_CONTACT.url}/brand/og.png`} />
  <script type="application/ld+json">
    {JSON.stringify(agencyJsonLd())}
  </script>
</svelte:head>

<AgencyChrome current="/about">
  <section class={styles.hero}>
    <div class={styles.shell}>
      <div class={aboutStyles.about}>
        <figure class={aboutStyles.portrait}>
          <img
            src="/about/jake-viefhaus.webp"
            alt="Jake Viefhaus in his St. Louis beanie, looking to the side."
            width="576"
            height="720"
          />
          <figcaption>
            <strong>Jake Viefhaus</strong>
            <span>Independent software developer · Florissant, Missouri</span>
          </figcaption>
        </figure>
        <div>
          <p class={styles.eyebrow}>About Jake</p>
          <h1 class={styles.title}>A local developer who respects how busy you are.</h1>
          <p class={styles.lede}>
            I’m Jake, an independent software developer based in Florissant.
            I work directly with small-business owners who need their site and the systems behind it to work — without having spare hours to manage the process.
          </p>
          <p class={aboutStyles.copy}>
            We agree on what matters first. I handle the design and development, keep the technical details in plain English, and bring you in when there’s a decision only you can make.
            No account-manager handoff and no new platform for you to babysit.
          </p>
          <p class={aboutStyles.copy}>
            <a href={`tel:${AGENCY_CONTACT.phone}`}>{AGENCY_CONTACT.phoneDisplay}</a>
            ·
            <a href={`mailto:${AGENCY_CONTACT.email}`}>{AGENCY_CONTACT.email}</a>
          </p>
        </div>
      </div>
    </div>
  </section>

  <section class={styles.section}>
    <div class={styles.shell}>
      <h2 class={styles.sectionTitle}>Based in Florissant. Working both sides of the river.</h2>
      <p class={styles.sectionNote}>
        The counties around St. Louis, out past Warrenton, and over into Illinois.
        If you are local I will come out and sit down and talk it through, in person, before you spend anything.
      </p>
      <div class={aboutStyles.areas}>
        {#each SERVICE_AREAS as area (area.name)}
          <div>
            <h3>{area.name}</h3>
            <p>{area.places.join(' · ')}</p>
          </div>
        {/each}
      </div>
    </div>
  </section>
</AgencyChrome>
