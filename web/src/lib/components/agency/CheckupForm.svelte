<script lang="ts">
  import styles from './CheckupForm.module.css';

  type Status = 'idle' | 'scanning' | 'scanned' | 'submitting' | 'success' | 'error' | 'unavailable';

  interface ScanFinding {
    code: string;
    label: string;
    detail: string;
    quote: string;
  }

  interface ScanResult {
    url: string;
    title: string;
    reachable: boolean;
    health: number;
    summary: string;
    findings: ScanFinding[];
    note: string;
  }

  let status = $state<Status>('idle');
  let message = $state('');
  let consent = $state(false);
  let name = $state('');
  let email = $state('');
  let website = $state('');
  let notes = $state('');
  let company = $state('');
  let scan = $state<ScanResult | null>(null);
  let followUpOpen = $state(false);

  const isBusy = $derived(status === 'submitting' || status === 'scanning');
  const showFollowUp = $derived(followUpOpen || scan !== null || status === 'error' || status === 'unavailable');

  function reset(): void {
    status = 'idle';
    message = '';
    consent = false;
    name = '';
    email = '';
    website = '';
    notes = '';
    scan = null;
    followUpOpen = false;
  }

  async function runScan(): Promise<void> {
    if (!website.trim()) {
      status = 'error';
      message = 'Please enter the website address to check.';
      return;
    }

    status = 'scanning';
    message = '';
    scan = null;

    try {
      const response = await fetch('/api/checkup/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website, company })
      });
      const body = (await response.json().catch(() => null)) as
        | (ScanResult & { error?: string })
        | { error?: string }
        | null;

      if (!response.ok) {
        status = 'error';
        message = body && 'error' in body && body.error ? body.error : 'The instant check could not finish.';
        followUpOpen = true;
        return;
      }

      scan = body as ScanResult;
      status = 'scanned';
      followUpOpen = true;
    } catch (error) {
      console.error('Instant checkup failed', error);
      status = 'error';
      message = 'The instant check could not finish. Please try again.';
      followUpOpen = true;
    }
  }

  function skipToHandReview(): void {
    followUpOpen = true;
  }

  async function handleSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (status === 'submitting') return;

    if (!consent) {
      status = 'error';
      message = 'Please confirm that we may email you the checkup report.';
      return;
    }

    status = 'submitting';
    message = '';

    const params = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search);

    try {
      const response = await fetch('/api/checkup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          website,
          message: notes,
          company,
          consent,
          source: params?.get('utm_source') ?? '',
          page: typeof window === 'undefined' ? '' : window.location.href
        })
      });

      const body = (await response.json().catch(() => null)) as { message?: string; error?: string } | null;

      if (response.status === 503) {
        status = 'unavailable';
        message = body?.error ?? 'The checkup service is temporarily unavailable. Please try again later.';
        return;
      }

      if (!response.ok) {
        status = 'error';
        message = body?.error ?? 'Something went wrong. Please try again.';
        return;
      }

      status = 'success';
      message = body?.message ?? 'Your checkup request is in. We will email the report when it is ready.';
    } catch (error) {
      console.error('Checkup submission failed', error);
      status = 'error';
      message = 'Something went wrong. Please try again.';
    }
  }
</script>

{#if status === 'success'}
  <div class={styles.state} role="status">
    <p class={styles.stateEyebrow}>Request received</p>
    <h3>Follow-up requested for {website || 'your site'}.</h3>
    <p>{message}</p>
    <p>
      Need a reply quickly? Email
      <a href="mailto:hello@webrehabstl.com">hello@webrehabstl.com</a> or call
      <a href="tel:+16364483574">(636) 448-3574</a>.
    </p>
    <button type="button" class={styles.stateButton} onclick={reset}>Request another checkup</button>
  </div>
{:else}
  <form class={styles.form} onsubmit={handleSubmit}>
    <div class={styles.field}>
      <label for="checkup-website">Your website address *</label>
      <input
        id="checkup-website"
        name="website"
        type="text"
        required
        placeholder="yourbusiness.com"
        bind:value={website}
      />
    </div>

    <div class={styles.scanRow}>
      <button class={styles.scan} type="button" onclick={runScan} disabled={isBusy}>
        {status === 'scanning' ? 'Checking the homepage…' : 'Run the instant report'}
      </button>
      <p class={styles.scanNote}>Automated first look. No email required.</p>
      {#if !showFollowUp}
        <button class={styles.skipReview} type="button" onclick={skipToHandReview}>
          Skip to the hand review
        </button>
      {/if}
    </div>

    {#if scan}
      <section class={styles.report} aria-live="polite">
        <p class={styles.stateEyebrow}>Instant report</p>
        <h3>{scan.title || scan.url}</h3>
        <p>{scan.summary}</p>
        {#if scan.findings.length}
          <ol class={styles.findings}>
            {#each scan.findings as finding (finding.code + finding.label)}
              <li>
                <strong>{finding.label}</strong>
                <span>{finding.quote || finding.detail}</span>
              </li>
            {/each}
          </ol>
        {:else}
          <p>No automated homepage findings were recorded.</p>
        {/if}
        <p class={styles.scanNote}>{scan.note}</p>
      </section>
    {/if}

    {#if status === 'error' || status === 'unavailable'}
      <p class={styles.error} role="alert">
        {message}
        {#if status === 'unavailable'}
          <a href="mailto:hello@webrehabstl.com">Email hello@webrehabstl.com</a>
        {/if}
      </p>
    {/if}

    <div class={styles.honeypot} aria-hidden="true">
      <label for="checkup-company">Company</label>
      <input id="checkup-company" name="company" type="text" tabindex="-1" autocomplete="off" bind:value={company} />
    </div>

    {#if showFollowUp}
      <p class={styles.followLead}>Want Jake to review it by hand? Leave a name and email.</p>

      <div class={styles.row}>
        <div class={styles.field}>
          <label for="checkup-name">Your name *</label>
          <input id="checkup-name" name="name" type="text" required autocomplete="name" bind:value={name} />
        </div>
        <div class={styles.field}>
          <label for="checkup-email">Email *</label>
          <input id="checkup-email" name="email" type="email" required autocomplete="email" placeholder="you@yourbusiness.com" bind:value={email} />
        </div>
      </div>

      <div class={styles.field}>
        <label for="checkup-notes">Anything we should know? (optional)</label>
        <textarea
          id="checkup-notes"
          name="message"
          rows="3"
          placeholder="What the site is for, what has gone wrong, deadlines…"
          bind:value={notes}
        ></textarea>
      </div>

      <label class={styles.consent}>
        <input type="checkbox" bind:checked={consent} required />
        <span>Web Rehab STL may email the checkup report to me. No newsletter, no drip campaign.</span>
      </label>

      <div class={styles.actions}>
        <button class={styles.submit} type="submit" disabled={isBusy}>
          {status === 'submitting' ? 'Sending…' : 'Request the follow-up review'}
        </button>
        <p class={styles.privacy}>By submitting, you agree to our <a href="/privacy">privacy notice</a>.</p>
      </div>
    {/if}
  </form>
{/if}
