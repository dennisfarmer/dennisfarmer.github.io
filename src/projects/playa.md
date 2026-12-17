---
layout: layouts/playa.njk
title: Playa
image: /images/playa/xmb.webp
date: 2026-12-17
featured: true
---

<section id="playa" class="playa-page">

<h2>Playa</h2>

A personal dashboard that runs on one Mac: courses, media, recipes and AI agents behind a single menu. Each app is its own FastAPI service, and services start when they are opened.

The codebase is currently private. A public release is planned once it has been organized and documented.

[View GitHub Repository](https://github.com/dennisfarmer/Playa)

<a href="/images/playa/xmb.webp" target="_blank"><img src="/images/playa/xmb.webp" width="2000" height="1250" alt="The XMB menu" loading="lazy"></a>

| | |
|---|---|
| [**Courseworld**](#courseworld) | Lecture video, slides, notes and transcript in one workspace, with an LLM pane |
| [**Alexandria**](#alexandria) | Media archive: yt-dlp downloads, a leccap downloader for U-M lecture recordings, Whisper transcripts |
| [**Hypatia**](#hypatia) | RAG (retrieval-augmented generation): from a recording to a cited answer |
| [**Agents**](#agents) | Claude Code, Codex and Antigravity in tmux, driven by keystrokes, and local agents on MLX |
| [**Recipes**](#recipes) | A Markdown cookbook with web and YouTube import |
| [**Mouseion**](#mouseion) | Tasks and their dependency graph, shared by people and agents |

<h3 id="architecture">Architecture</h3>

<img class="playa-diagram on-dark" src="/images/playa/architecture-dark.svg" width="501" height="280" alt="The menu talks to NEC, which starts Courseworld, Alexandria, Hypatia and Recipes and types into agents" loading="lazy">
<img class="playa-diagram on-light" src="/images/playa/architecture-light.svg" width="501" height="280" alt="The menu talks to NEC, which starts Courseworld, Alexandria, Hypatia and Recipes and types into agents" loading="lazy">

**Built with** Python, FastAPI, plain JavaScript, WebGL, MLX, Chroma, yt-dlp, FFmpeg and tmux, also Claude. The diagrams are [TikZ](https://github.com/dennisfarmer/Playa/tree/main/diagrams).

<h3>The name</h3>

Named after the Playa Celsius I drank before an interview that went really well.

</section>

<section id="courseworld" class="playa-page">

<h2>Courseworld</h2>

Every course in one place: recordings, slides, notes, textbooks and transcripts. Courses are grouped by semester, with a section for self learning:

<a href="/images/playa/self-learning.webp" target="_blank"><img src="/images/playa/self-learning.webp" width="2000" height="1847" alt="Course tiles in the Self Learning section" loading="lazy"></a>

<h3 id="lectures">Lectures</h3>

The Markov chains lecture of STAT 110: notes, video with its transcript, and a question about where else Markov chains come up.

<a href="/images/playa/markov-chains.webp" target="_blank"><img src="/images/playa/markov-chains.webp" width="3200" height="2447" alt="Notes, lecture video with transcript, and an LLM answer that cites five courses" loading="lazy"></a>

The answer links STAT 110 to PageRank in EECS 485, MCMC in DATASCI 406 and STATS 451, and Markov decision processes in EECS 445. Reference 9 leads to this moment in EECS 485:

<a href="/images/playa/pagerank.webp" target="_blank"><img src="/images/playa/pagerank.webp" width="2200" height="1008" alt="The PageRank lecture of EECS 485, with slides and transcript" loading="lazy"></a>

- **Video:** camera and slides are separate tiles cut from one recording. The transcript follows along, and a click on a line seeks to it.
- **Panes:** Notes, Documents, Video, Textbooks and LLM can be shown, resized and rearranged.
- **Notes:** Markdown with `[[wikilinks]]`, backlinks and KaTeX.

<h3 id="llm-pane">LLM pane</h3>

Questions are answered from one course or any set of them. Each `[n]` opens the slide or plays the moment in the recording it came from ([how retrieval works](#hypatia)).

<a href="/images/playa/llm-models.webp" target="_blank"><img src="/images/playa/llm-models.webp" width="914" height="1114" alt="The model menu" loading="lazy" style="max-width: 420px"></a>

| Provider | Models | Runs as |
|---|---|---|
| On this Mac | Qwen2.5-7B (4-bit) | MLX, fully local |
| Claude | Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 | Claude Code session |
| Codex | GPT-6-Luna, GPT-5.6-Luna | Codex session |
| Antigravity | Gemini 4 Hydrogen, four effort levels | Antigravity session |

Remote models run as hidden [agent sessions](#agents), one per chat. They can search the courses again or read a whole lecture before answering.

<h3 id="course-page">Course page</h3>

<a href="/images/playa/course.webp" target="_blank"><img src="/images/playa/course.webp" width="2000" height="1139" alt="The EECS 485 course page" loading="lazy"></a>

Recordings arrive through the [Lecture Capture pipeline](#lecture-capture-pipeline).

</section>

<section id="alexandria" class="playa-page">

<h2>Alexandria</h2>

The media archive. Everything Playa downloads, records or transcribes is stored here.

<a href="/images/playa/youtube-item.webp" target="_blank"><img src="/images/playa/youtube-item.webp" width="2000" height="1340" alt="A YouTube video in the archive" loading="lazy"></a>

<h3 id="yt-dlp-stack">yt-dlp stack</h3>

| Step | Tool |
|---|---|
| Video and audio from YouTube, TikTok, Instagram, SoundCloud, Bandcamp | [yt-dlp](https://github.com/yt-dlp/yt-dlp), with [Deno](https://deno.com) |
| Photo posts | [gallery-dl](https://github.com/mikf/gallery-dl) |
| Remux, audio copies, smaller renditions | FFmpeg |
| Transcripts | Whisper large-v3-turbo on MLX |

Downloads resume, back off on rate limits and skip what is already archived. The original file is kept as the master, and the site's metadata is kept beside it.

<h4 id="best-quality">Best quality</h4>

YouTube offers different streams to different viewers, so the best one has to be unlocked before it can be chosen:

```sh
yt-dlp --cookies-from-browser chrome \
       --js-runtimes deno \
       --extractor-args "youtube:player_client=default" \
       -f "bestvideo+bestaudio/best" --merge-output-format mp4 URL
```

1. **Chrome cookies** sign yt-dlp in with the account already open in Chrome. With YouTube Premium, that adds the higher-bitrate "1080p Premium" stream.
2. **Deno** runs the JavaScript challenges in YouTube's player. Without a JavaScript runtime, some formats are missing.
3. **Default player clients** are the ones that list the Premium formats.
4. **Separate streams:** YouTube serves its best video and best audio apart, so both are downloaded and FFmpeg merges them without re-encoding.
5. **Check:** the formats are listed again with no cookies. If the downloaded stream is missing from that list, the item is marked as enhanced bitrate.

Signing in is a choice for each download. If Safari can't play the original, a playable copy is made and the original stays untouched.

<h3 id="lecture-capture-pipeline">Lecture Capture pipeline</h3>

<img class="playa-diagram on-dark" src="/images/playa/leccap-dark.svg" width="501" height="209" alt="From a Lecture Capture course page through the download queue and lecture prep to Courseworld" loading="lazy">
<img class="playa-diagram on-light" src="/images/playa/leccap-light.svg" width="501" height="209" alt="From a Lecture Capture course page through the download queue and lecture prep to Courseworld" loading="lazy">

The slide timeline compares each slide thumbnail with every page of the lecture's PDF, so the PDF can turn its pages with the video. A thumbnail that matches no page is left unmatched.

**Credit:** the pipeline is based on [aditya-singhvi/leccap-downloads](https://github.com/aditya-singhvi/leccap-downloads), a script for downloading University of Michigan lecture recordings. Playa follows its route from course page to recording list to MP4, rewritten as a service.

<h3 id="transcription">Transcription</h3>

Recordings without captions can go through a persistent Whisper queue that can be paused and reordered. Every word keeps its start and end time, which is how a [cited answer](#hypatia) can play the exact moment.

<h3>The name</h3>

Named after the Library of Alexandria, the ancient library that set out to collect every book in the world.

</section>

<section id="hypatia" class="playa-page">

<h2>Hypatia</h2>

The RAG (retrieval-augmented generation) system and local models: how a recording becomes a cited answer.

<img class="playa-diagram on-dark" src="/images/playa/rag-dark.svg" width="501" height="266" alt="Recordings are transcribed by Whisper, embedded and stored; a question is searched, fused, reranked and answered with citations" loading="lazy">
<img class="playa-diagram on-light" src="/images/playa/rag-light.svg" width="501" height="266" alt="Recordings are transcribed by Whisper, embedded and stored; a question is searched, fused, reranked and answered with citations" loading="lazy">

1. **Transcribe.** Whisper produces text with word times. Lectures that already have captions use those instead.
2. **Index.** Transcripts, slides, notes and textbook pages are embedded. Each lecture passage is stored with its start and end time. Courses are searched exactly, in memory; the wiki uses Chroma.
3. **Retrieve.** Each source type is searched separately, then the lists are fused by rank, where $r_c(d)$ is the rank of passage $d$ in list $c$ and $w_c$ is the weight of that list (equal for courses):

$$\mathrm{score}(d) = \sum_{c} \frac{w_c}{60 + r_c(d)} \tag{1}$$

4. **Rerank.** A cross-encoder reads the question with each passage and keeps the best few.
5. **Answer.** The chosen LLM gets those passages and cites them.

Every answer lists what was searched and cited. Here the LLM followed up the first search with one per course:

<a href="/images/playa/searched.webp" target="_blank"><img src="/images/playa/searched.webp" width="1215" height="1225" alt="Searches in five courses and the sources cited" loading="lazy" style="max-width: 560px"></a>

Hypatia also runs the [local agents](#local-agents).

<h3>The name</h3>

Named after Hypatia of Alexandria, the mathematician and philosopher who taught in the city of the great library.

</section>

<section id="agents" class="playa-page">

<h2>Agents</h2>

Playa has two kinds of agents: coding agents in terminals, and [local agents](#local-agents) on the Mac itself.

<h3 id="terminal-agents">Terminal agents</h3>

Coding agents run as ordinary terminal programs. Each job is its own tmux session, and messages are typed into it as keystrokes.

<img class="playa-diagram on-dark" src="/images/playa/agents-dark.svg" width="501" height="183" alt="NEC pastes messages into tmux sessions and receives reports over MCP" loading="lazy">
<img class="playa-diagram on-light" src="/images/playa/agents-light.svg" width="501" height="183" alt="NEC pastes messages into tmux sessions and receives reports over MCP" loading="lazy">

```sh
tmux -L playa-agents load-buffer -b msg -              # the message, from stdin
tmux -L playa-agents paste-buffer -p -d -b msg -t job  # bracketed paste
tmux -L playa-agents send-keys -t job Enter
```

- **Any CLI works the same way.** Claude Code, Codex and Antigravity share one layer for input, attach and interrupt.
- **Jobs outlive the browser.** Closing a tab only detaches it, and any session can be reopened and typed into.
- **Keystrokes in, reports out.** Agents answer through an MCP tool, `agent_report`, with progress, questions and one final result. No screen scraping for results.
- **Agents can start agents.** An orchestrator splits work into [tasks](#mouseion), picks a model tier for each one and answers its workers' questions.

<a href="/images/playa/xmb-agents.webp" target="_blank"><img src="/images/playa/xmb-agents.webp" width="2000" height="1184" alt="The Agents menu" loading="lazy"></a>

The [LLM pane](#llm-pane) in Courseworld uses the same sessions for its remote models.

<h3 id="local-agents">Local agents</h3>

[Hypatia](#hypatia) runs its own agents on MLX, with no cloud model involved.

| Agent | Model | Job |
|---|---|---|
| Chat | Qwen2.5-7B (4-bit) | Answers from retrieved passages, with citations |
| Reasoning | Qwen2.5-7B (4-bit) | Edits wiki pages in a tool loop: one action, one observation, repeat |
| Lint | Qwen2.5-7B (4-bit) | Reads related pages together and reports contradictions, overlap and missing links |
| Indexer | Llama-3.2-3B (4-bit) | Summarizes and tags each new source before it is embedded |

Models load on first use, take turns in memory and unload when idle, so everything fits on an 18 GB Mac.

</section>

<section id="recipes" class="playa-page">

<h2>Recipes</h2>

Recipe sites are annoying. The ingredients and steps are buried under a story, banner ads, autoplaying video and a newsletter popup. On this chili page, the ingredients start about 11 screens down.

Paste the link into Playa, and only the recipe is left. [YouTube videos](#youtube-videos) work as a source too.

| The website | Playa |
|---|---|
| <a href="/images/playa/chili-website.webp" target="_blank"><img src="/images/playa/chili-website.webp" width="1800" height="1266" alt="The chili page, covered by a popup and ads" loading="lazy"></a> | <a href="/images/playa/chili-playa.webp" target="_blank"><img src="/images/playa/chili-playa.webp" width="1800" height="1266" alt="The same chili recipe in Playa" loading="lazy"></a> |

Each recipe is a Markdown file that can be edited and searched.

- **Web pages:** the recipe is read from the page's structured data.
- **The story is saved too:** the story, tips and variations are kept as an attachment, along with a snapshot of the page, so all context and nuance is preserved.
- **Photos and PDFs:** attached to the recipe they belong to.

<h3 id="youtube-videos">YouTube videos</h3>

A cooking video can be a source as well. These potato rolls come from a King Arthur Baking video, written out as ingredients and steps, with the video linked beside them:

<a href="/images/playa/recipe.webp" target="_blank"><img src="/images/playa/recipe.webp" width="2000" height="1194" alt="Big-Batch Potato Rolls, from a YouTube video" loading="lazy"></a>

[Alexandria](#alexandria) archives and transcribes the video, then an [agent](#agents) drafts the recipe from the description and transcript.

In a video, the story is what the cook says, so the full transcript is kept with it. The recipe in the video's description calls for a potato ricer or a sieve. In the transcript, the baker admits to not owning a ricer at home and suggests a colander or a couple of forks, and that tip made it into Playa's recipe:

<a href="/images/playa/video-transcript.webp" target="_blank"><img src="/images/playa/video-transcript.webp" width="2000" height="2419" alt="The video in Alexandria with its full transcript" loading="lazy"></a>

<sub>Recipes shown: [The Best Chili Recipe](https://www.spendwithpennies.com/the-best-chili-recipe/) by Holly Nilsson, Spend With Pennies, and [Big-Batch Potato Rolls](https://www.youtube.com/watch?v=smb8NETkwug) by King Arthur Baking Company.</sub>

</section>

<section id="mouseion" class="playa-page">

<h2>Mouseion</h2>

Where Playa is planned and documented. Every change to Playa starts as a task: a Markdown file that people and [agents](#agents) both read and write.

<a href="/images/playa/xmb-mouseion.webp" target="_blank"><img src="/images/playa/xmb-mouseion.webp" width="2000" height="1250" alt="Mouseion in the XMB menu" loading="lazy"></a>

<h3 id="task-types">Task types</h3>

| Type | For | In the graph |
|---|---|---|
| **Standard** | Anything with several steps, services or sessions: goal, context, plan, progress log, verification, outcome | Yes |
| **Simple** | One small change: goal, context, progress log, outcome | No |
| **Curation** | Work done *in* Playa rather than *on* it, such as entering recipes. Kept in its own collection | If standard |

<h3 id="dependency-graph">Dependency graph</h3>

A standard task names the tasks it depends on, which makes the whole set a directed acyclic graph.

<img class="playa-diagram on-dark" src="/images/playa/mouseion-dark.svg" width="501" height="353" alt="Tasks move from backlog to active to done, and wait on the tasks they depend on" loading="lazy">
<img class="playa-diagram on-light" src="/images/playa/mouseion-light.svg" width="501" height="353" alt="Tasks move from backlog to active to done, and wait on the tasks they depend on" loading="lazy">

- **Ready:** a task is ready when everything it depends on is done. Above, speaker labels wait for the transcription queue.
- **In parallel:** two tasks can run at once if neither depends on the other and they change different services. LectureRecap and the transcription queue are independent, but both change Alexandria, so they take turns.
- **Checked:** a validator rejects cycles, missing tasks and files in the wrong folder.

An [orchestrator agent](#agents) reads this graph to decide which tasks its workers can start.

<h3 id="example-task">Example task</h3>

LectureRecap answers a question about a course with clips from its lectures. It needed word-level timestamps first, so it depends on timed transcripts:

```yaml
id: lecture-recap
type: standard
status: done
depends_on: [timed-transcripts, rename-sage-hypatia]
primary: [alexandria]                          # changed and owned by this task
secondary: [hypatia, courseworld, frontend]    # touched lightly
```

The same file in Mouseion:

<a href="/images/playa/task.webp" target="_blank"><img src="/images/playa/task.webp" width="2000" height="663" alt="The LectureRecap task, with its services, dependencies and checklist" loading="lazy"></a>

<h3>The name</h3>

Named after the Mouseion of Alexandria, a research campus and "shrine of the muses" that gave rise to the word museum. The library that gave [Alexandria](#alexandria) its name was part of it.

</section>
