<script lang="ts">
  import styles from './ProjectEstimator.module.css';
  import {
    estimateDuration,
    estimatePrice,
    estimatorQuestions,
    estimatorResultCopy,
    primaryEstimateLine,
    scoreEstimate,
    type EstimatorAnswers
  } from '$lib/data/estimator';

  let answers = $state<EstimatorAnswers>({});
  let showResult = $state(false);

  const answered = $derived(Object.keys(answers).length);
  const totals = $derived(scoreEstimate(answers));
  const line = $derived(primaryEstimateLine(totals));
  const result = $derived(estimatorResultCopy[line]);
  const complete = $derived(answered === estimatorQuestions.length);
  const hasSite = $derived(totals.rehab > 0);
  const price = $derived(estimatePrice(line));
  const duration = $derived(estimateDuration(line));

  function onChange(event: Event) {
    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const next: EstimatorAnswers = {};
    for (const question of estimatorQuestions) {
      const answer = data.get(question.id);
      if (typeof answer === 'string' && answer) next[question.id] = answer;
    }
    answers = next;
    showResult = false;
  }

  function onSubmit(event: Event) {
    event.preventDefault();
    if (complete) showResult = true;
  }
</script>

<div class={styles.estimator}>
  <form class={styles.form} onchange={onChange} onsubmit={onSubmit}>
    <p class={styles.tally} aria-live="polite">
      {complete ? 'All four questions answered.' : `${answered} of ${estimatorQuestions.length} answered`}
    </p>
    {#each estimatorQuestions as question, index}
      <fieldset class={styles.question}>
        <legend>
          <span class={styles.num}>{String(index + 1).padStart(2, '0')}</span>
          {question.ask}
        </legend>
        {#if 'help' in question && question.help}
          <p class={styles.help}>{question.help}</p>
        {/if}
        <div class={styles.options}>
          {#each question.options as option}
            <label class={styles.option}>
              <input type="radio" name={question.id} value={option.label} required />
              <span>{option.label}</span>
            </label>
          {/each}
        </div>
      </fieldset>
    {/each}
    <button class={styles.submit} type="submit" disabled={!complete}>Show me</button>
  </form>

  {#if showResult && complete}
    <div class={styles.out} role="region" aria-labelledby="est-scope">
      <p class={styles.eyebrow}>Where you land</p>
      <h3 id="est-scope">{result.eyebrow} — {result.label}</h3>
      <p class={styles.muted}>{result.result}</p>
      <dl class={styles.figures}>
        <div>
          <dt>Cost</dt>
          <dd>
            {price}
            {#if totals.systems > 0 && line !== 'systems'}
              <span class={styles.plus}> + bookings</span>
            {/if}
          </dd>
        </div>
        <div>
          <dt>How long</dt>
          <dd>{duration}</dd>
        </div>
      </dl>
      {#if line !== 'none'}
        <ul class={styles.list}>
          <li>
            <strong>{result.label}</strong>
            <span>{result.result}</span>
          </li>
          <li>
            <strong>Showing up when people search</strong>
            <span>Included with anything I build. The pages and listings that make you come up for your trade nearby.</span>
          </li>
          {#if totals.systems > 0}
            <li>
              <strong>Bookings, quotes and payments</strong>
              <span>Quoted separately, because it depends what you already use. I will not put a number on it until I have seen it.</span>
            </li>
          {/if}
        </ul>
      {/if}
      <p class={styles.caveat}>
        {#if line === 'none'}
          Send the address anyway. I would rather tell you it is fine than take money for it.
        {:else}
          Roughly, from four answers. The real number is after I have looked at your site — and it will not go up.{hasSite
            ? ' Longer if the old site was built somewhere that has since shut.'
            : line === 'launch'
              ? ' Most of that is me waiting on your details, not me working.'
              : ''}
        {/if}
      </p>
      <a class={styles.ghost} href="/#checkup">Get the free checkup</a>
    </div>
  {/if}
</div>
