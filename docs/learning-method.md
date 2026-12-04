# Learn French — learning design

## The learner and the goal

The starting profile is **A2 with uneven A1–B1 skills**, based on the learner's own description: understandable sentences alongside gaps in the basics. This is an initial setting, not a placement certificate. The learner can change it.

The plan targets **400 days**. The first **40 days** revisit A1–A2 usage while keeping meaningful A2 conversation. The routine starts from **60 minutes on weekdays** and an editable **240-minute weekend-day budget**. The weekend budget is configurable because the learner may prefer to distribute that time differently. Longer days should be split into separate blocks with breaks and real conversation; a four-hour uninterrupted flashcard session is not the design goal.

Calendar progress is distinct from language proficiency. A learner reaches a useful milestone by demonstrating what they can understand and do, not by accumulating days, points, or cards. C1 remains an objective; the app does not promise or certify it.

The [Council of Europe's CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/table-3-cefr-3.3-common-reference-levels-qualitative-aspects-of-spoken-language-use) distinguish range, accuracy, fluency, interaction and coherence. These are better checkpoint dimensions than a single app score. For a formal French qualification, [France Éducation international](https://www.france-education-international.fr/hub/diplomes-tests?langue=fr) provides information about DELF, DALF and TCF.

## Four connected activities

1. **Comprendre — comprehensible input.** Listen for the main idea, then read a short coherent passage. Reveal Arabic when needed. Answer two meaning questions and revisit the relevant passage when an answer is wrong. The target is a passage the learner can substantially understand with limited support; difficulty should respond to the learner's experience.
2. **Imiter — shadowing.** Understand a short chunk before imitating it. Listen, repeat slightly behind the voice, record, and compare. Use slower playback for preparation and normal playback for rhythm. Self-check meaning, rhythm and clarity. The app does not turn speech-recognition accuracy into a pronunciation score.
3. **Retenir — sentence mining and recall.** Select a small number of useful expressions from understood material. Attempt retrieval before revealing the answer. Save relevant expressions to spaced review. Five to ten new cards is a starting workload, not a fixed requirement; overdue reviews and repeated failures should reduce the amount of new material.
4. **S'exprimer — retelling and thinking.** Hide the original passage. Retell the meaning in the learner's own words, first with optional sentence starters and then without them. Answer a new question or perform a related role-play. Writing supports planning, but speaking practice is included through local recording and replay.

These exercises draw on a broader balance of meaning-focused input, meaning-focused output, language-focused learning, and fluency development described in [Paul Nation's original Four Strands paper (2007)](https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/paul-nations-publications/publications/documents/2007-Four-strands.pdf). The app's four activity labels are not presented as an exact reproduction of those four strands.

## Repairing the foundations

`FOUNDATION_DRILLS` contains 24 original exercises, covering articles, negation, past tense and pronouns. The daily selection includes one exercise from each group. Feedback explains the contrast in Arabic, and each pattern can be reused in an original spoken sentence. The exercise set is deliberately small and revisited; it is not a CEFR placement test.

The exercises distinguish written standard French from informal spoken French where relevant. For instance, omission of `ne` in ordinary conversation should not be described as evidence that a learner cannot understand French. The written exercises still teach the complete construction.

## Review and assessment

Repeated retrieval can improve delayed retention. This is supported by [Karpicke and Roediger's original vocabulary-learning study (2008)](https://doi.org/10.1126/science.1152408). The implementation uses an explicitly described **SM-2-inspired scheduler**, not Anki's FSRS. Its intervals are product choices; the research does not establish these exact intervals as universally optimal.

The four review buttons mean:

- **À revoir:** the answer was forgotten or incorrect.
- **Difficile:** the answer was recalled correctly, with substantial effort.
- **Bien:** it was recalled correctly with normal effort.
- **Facile:** it was recalled easily.

This distinction is consistent with [Anki's scheduling guidance](https://docs.ankiweb.net/deck-options.html), which warns against using Hard when the answer was forgotten. The 10,000-sentence library is material to explore and select from, not a demand to memorize every sentence within 400 days.

Useful checkpoints every few weeks include an unseen listening passage, an unprepared spoken response, a clarification request in conversation, and a short coherent written response. Compare clarity, independence, connected ideas, and ability to repair misunderstandings. Keep samples so progress can be compared over time. Repeating a familiar speech can train fluency, but also include new topics: [de Jong and Perfetti's original study (2011)](https://doi.org/10.1111/j.1467-9922.2010.00620.x) examined repeated 4/3/2-minute speaking tasks. This evidence comes from English learners and informs an activity choice; it is not a guarantee of a particular French outcome.

The [Foote and McDonough shadowing study (2017)](https://doi.org/10.1075/jslp.3.1.02foo) found improvements in several speaking measures in a small English-learning sample. It supports trying record-and-compare practice, with appropriate limits on claims about accent or general proficiency.

## Content provenance

`lib/lessons.mjs` contains **25 original fictional mini-lessons**, five per editorial level A1–C1. Every lesson has six French passage segments with Arabic translations, two comprehension questions, three useful chunks, and independent production prompts. The levels are teaching estimates, not externally validated CEFR labels. Later lessons use nuanced everyday, workplace and civic situations rather than equating advanced French with rare words alone.

The corpus library has separate attribution and selection documentation. Do not describe it as a statistically verified list of the 10,000 most common sentences unless a suitable frequency study supports that claim. Automatic difficulty labels should remain visibly approximate.

## iPhone audio and the optional AI tutor

- Recording requires HTTPS and explicit microphone permission; [MDN documents `getUserMedia`](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia). Permission can be refused or left unanswered, so text and spoken-without-recording alternatives remain available.
- Use `MediaRecorder.isTypeSupported()` and the browser's resulting MIME type. [WebKit's MediaRecorder documentation](https://webkit.org/blog/11353/mediarecorder-api/) describes MP4 support; [Safari 18.4 added WebM recording support](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/). Do not assume every iPhone accepts the same format.
- Speech synthesis must start from a user gesture. Available voices depend on the device; check the voice list and its updates through [the Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices). Label generated speech as synthetic, not a recording of a French speaker.
- A locally recorded clip remains on the device unless the learner deliberately sends it elsewhere. Downloading it is necessary to keep a copy beyond the recording interface's lifetime.
- OpenAI requests belong behind an authenticated server endpoint. [OpenAI's API-key guidance](https://developers.openai.com/api/docs/guides/api-keys) excludes secret keys from browser code, mobile code, repositories, and logs.
- [Responses structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) can return the lesson schema, but the application must still validate length, fields, choice indexes, refusals, and incomplete responses. Generated explanations are learning assistance, not a formal examiner's assessment.
- Where direct API access is not configured, a prepared prompt can be copied into ChatGPT. That is a manual handoff and must not be represented as a working automatic connection.

The offline lessons, microphone practice and flashcard review remain useful without an API key.
