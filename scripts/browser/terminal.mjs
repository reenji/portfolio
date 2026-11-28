import assert from 'node:assert/strict';

// The terminal's prompt and what it runs.
export default async function terminal({ base, open, site, desktop }) {
  const page = await open(desktop);

  // A labelled prompt closes the terminal area, after the transcript.
  for (const [path, lang] of [['/', 'pt-BR'], ['/en/', 'en']]) {
    await page.goto(base + path);
    const prompt = await page.evaluate(() => {
      const form = document.querySelector('form.prompt[data-prompt]');
      const input = document.querySelector('input#prompt-input');
      const terminal = document.querySelector('#terminal');
      return {
        form: Boolean(form) && terminal.contains(form) && !form.nextElementSibling,
        afterTranscript: Boolean(form) && Boolean(form.compareDocumentPosition(terminal.querySelector('.transcript')) & Node.DOCUMENT_POSITION_PRECEDING),
        input: Boolean(input) && form?.contains(input),
        label: input?.labels?.[0]?.textContent.replace(/\s+/g, ' ').trim() ?? '',
      };
    });
    assert.deepEqual({ ...prompt, label: Boolean(prompt.label) }, { form: true, afterTranscript: true, input: true, label: true }, `${path} ends the terminal with a labelled prompt`);
    // The label says what the field is for, after the visible prompt; the placeholder suggests a
    // first command.
    if (lang === 'en') continue;
    const copy = site.locales[lang].terminal.prompt;
    assert.ok(prompt.label.endsWith(copy.label), `${lang} prompt label says what it is for`);
    assert.equal(await page.getAttribute('#prompt-input', 'placeholder'), copy.placeholder, `${lang} prompt suggests a first command`);
  }
}
